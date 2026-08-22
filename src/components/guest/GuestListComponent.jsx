"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import CsvDownloadButton from "../common/CsvDownloadButton";
import {
  Card,
  TitleContainer,
  TitlesStyle,
  SubtitleStyle,
  Toolbar,
  ToolbarRight,
  SearchInputWrapper,
  SearchIcon,
  SearchInput,
  ClearSearchButton,
  GhostButton,
  PrimaryButton,
  GuestTable,
  TableHead,
  TableBody,
  Th,
  SortableTh,
  Td,
  Tr,
  Checkbox,
  ActionButtons,
  EditButton,
  DeleteButton,
  StatusPill,
  PaginationContainer,
  PaginationInfo,
  PaginationControls,
  ItemsPerPageSelect,
  PaginationButtons,
  PaginationButton,
  PaginationEllipsis,
  CheckInStatus,
  CheckInButton,
  CheckInPill,
  MoreActionsContainer,
  MoreActionsButton,
  MoreActionsIcon,
  DropdownOverlay,
  DropdownMenu,
  DropdownHeader,
  DropdownItem,
  DropdownIcon,
  DropdownDivider,
  SelectContainer,
  ClearButton,
  SortableHeader,
  SortIcon,
  SortIconInactive,
  ExportButton,
  ExportIcon,
  FilterButton,
  FilterButtonIcon,
  FilterButtonBadge,
  FilterDropdown,
  FilterDropdownSection,
  FilterDropdownSectionTitle,
  FilterDropdownItem,
  FilterCheckbox,
  FilterDropdownFooter,
  ToolbarLeft,
  GroupFilterContainer,
  ActionButtonContainer,
  InviteButton,
  InviteSpinner,
  ConfirmInvitePill,
  InfoTooltipWrapper,
  InfoIcon,
  InfoTooltip,
} from "./GuestListComponent.styles";
import ImportExcelModal from "./ImportExcelModal";
import CreateGroupModal from "./CreateGroupModal";
import BulkGroupAssignModal from "./BulkGroupAssignModal";
import ProgressModal from "./ProgressModal";
import EditIcon from "../common/EditIcon";
import DeleteIcon from "../common/DeleteIcon";
import { allGuestGroup } from "@/services/api/module/guestGroup";
import {
  exportGuestList,
  deleteBulkGuestList,
  updateBulkGuestList,
  updateBulkGuestGroup,
} from "@/services/api/module/guestList";
import { createInviteGuest } from "@/services/api/module/inviteGuest";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";
import { usePathname } from "next/navigation";
import { useGuestPool } from "@/hooks/useGuestPool";
import { useAdmin } from "@/hooks/useAdmin";

/**
 * @typedef {Object} Guest
 * @property {number|string} id
 * @property {string} name
 * @property {number} pax
 * @property {string} tableNo
 * @property {string} note
 * @property {"assigned"|"unassigned"} status
 */

/**
 * @param {{ guestData: Guest[]; onAddNew?: () => void; showToolbar?: boolean; onImportExcel?: (rows: any[]) => void; onDeleteGuest?: (id: string) => void; onBulkDelete?: () => void; onEditGuest?: (guest: Guest) => void; eventId?: string; showActionColumn?: boolean; showCheckInColumn?: boolean; showCheckbox?: boolean; showGroupFilter?: boolean; title?: string; subtitle?: string; onCheckIn?: (guestId: string) => void; isLoading?: boolean }} props
 */
function GuestListComponent({
  guestData = [],
  onAddNew,
  showToolbar = true,
  onImportExcel,
  onDeleteGuest,
  onBulkDelete,
  onEditGuest,
  eventId,
  eventInviteExp,
  showActionColumn = false,
  showCheckInColumn = false,
  showCheckbox = true,
  showGroupFilter = true,
  showExportButton = false,
  title,
  subtitle,
  onCheckIn,
  onNotify,
  isLoading = false,
  featureAvailable = null,
}) {
  const [search, setSearch] = useState("");
  const [selectedFilters, setSelectedFilters] = useState({
    assignedStatus: null, // "assigned" | "unassigned" | null
    guestGroupId: null, // group id | null
  });
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [openCreateGroup, setOpenCreateGroup] = useState(false);
  const [openImportExcel, setOpenImportExcel] = useState(false);
  const [groups, setGroups] = useState([]);
  const [hasGuestGroups, setHasGuestGroups] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedGuests, setSelectedGuests] = useState(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [progress, setProgress] = useState({
    open: false,
    type: "delete", // "delete" | "import"
    processed: 0,
    total: 0,
    successCount: 0,
    failCount: 0,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isMoreActionsOpen, setIsMoreActionsOpen] = useState(false);
  const [openBulkGroupAssign, setOpenBulkGroupAssign] = useState(false);
  const [sortColumn, setSortColumn] = useState(null); // "assignedStatus" | "checkInStatus" | null
  const [sortDirection, setSortDirection] = useState("asc"); // "asc" | "desc"
  const [inviteLoadingId, setInviteLoadingId] = useState(null);
  const [inviteCopiedId, setInviteCopiedId] = useState(null);
  const [inviteCooldownUntil, setInviteCooldownUntil] = useState({});
  const [cooldownTick, setCooldownTick] = useState(0);
  const [showInviteInfoTooltip, setShowInviteInfoTooltip] = useState(false);
  const [showInviteCopyAlert, setShowInviteCopyAlert] = useState(false);
  const [inviteCopyAlertDescription, setInviteCopyAlertDescription] = useState("");
  const inviteInfoTooltipRef = useRef(null);
  const guestOrderRef = useRef(new Map());
  const { handleFetchSeatById } = useGuestPool(eventId);

  // ปิด tooltip เมื่อคลิกนอก (สำหรับ mobile tap)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        inviteInfoTooltipRef.current &&
        !inviteInfoTooltipRef.current.contains(e.target)
      ) {
        setShowInviteInfoTooltip(false);
      }
    };
    if (showInviteInfoTooltip) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [showInviteInfoTooltip]);

  // อัปเดตทุกวินาทีเพื่อนับถอยหลัง cooldown และล้างที่หมดเวลา
  useEffect(() => {
    const interval = setInterval(() => {
      setCooldownTick((t) => t + 1);
      setInviteCooldownUntil((prev) => {
        const now = Date.now();
        const next = {};
        for (const [id, end] of Object.entries(prev)) {
          if (end > now) next[id] = end;
        }
        return Object.keys(next).length === Object.keys(prev).length
          ? prev
          : next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const pathName = usePathname();
  const pageName = pathName.split("/")[1];

  const { admin, fetchAdmin } = useAdmin();

  // รักษาลำดับรายชื่อเดิมตาม guest.id เพื่อไม่ให้แถวกระโดดตำแหน่งหลัง update
  const orderedGuestData = useMemo(() => {
    const sourceGuests = Array.isArray(guestData) ? guestData : [];
    const previousOrder = guestOrderRef.current;

    // ถ้าโหลดครั้งแรก ยังไม่มีลำดับเดิม ให้ใช้ลำดับจากข้อมูลปัจจุบัน
    if (previousOrder.size === 0) {
      const initialOrder = new Map();
      sourceGuests.forEach((guest, index) => {
        if (guest?.id != null) {
          initialOrder.set(guest.id, index);
        }
      });
      guestOrderRef.current = initialOrder;
      return sourceGuests;
    }

    const nextOrder = new Map(previousOrder);
    let nextIndex = nextOrder.size;

    // guest ใหม่ที่ยังไม่เคยมีใน list จะถูกต่อท้าย
    sourceGuests.forEach((guest) => {
      if (guest?.id != null && !nextOrder.has(guest.id)) {
        nextOrder.set(guest.id, nextIndex);
        nextIndex += 1;
      }
    });

    const sortedGuests = [...sourceGuests].sort((a, b) => {
      const aId = a?.id;
      const bId = b?.id;
      const aHasOrder = aId != null && nextOrder.has(aId);
      const bHasOrder = bId != null && nextOrder.has(bId);

      if (aHasOrder && bHasOrder) {
        return nextOrder.get(aId) - nextOrder.get(bId);
      }
      if (aHasOrder) return -1;
      if (bHasOrder) return 1;
      return 0;
    });

    // ล้าง id ที่หายไป และ re-index ใหม่ตามลำดับล่าสุด
    const normalizedOrder = new Map();
    sortedGuests.forEach((guest, index) => {
      if (guest?.id != null) {
        normalizedOrder.set(guest.id, index);
      }
    });
    guestOrderRef.current = normalizedOrder;

    return sortedGuests;
  }, [guestData]);

  // Step 1: Apply search filter first
  const searchFilteredGuests = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return orderedGuestData;
    }

    return orderedGuestData.filter((g) => {
      return (
        (g.guestName || g.name || "").toLowerCase().includes(term) ||
        (
          g.tableNo ||
          g.seatNumber ||
          g.eventSeats?.[0]?.eventTable?.seatName ||
          ""
        )
          .toString()
          .toLowerCase()
          .includes(term) ||
        (g.dietaryNotes || g.note || "").toLowerCase().includes(term)
      );
    });
  }, [orderedGuestData, search]);

  // Step 2: Apply filter options on search-filtered results
  const filteredGuests = useMemo(() => {
    return searchFilteredGuests.filter((g) => {
      // Check assigned/unassigned filter (single selection per group)
      if (selectedFilters.assignedStatus) {
        const isAssigned = !!(
          g.seatNumber ||
          g.tableNo ||
          g.eventSeats?.[0]?.eventTable?.seatName
        );

        if (selectedFilters.assignedStatus === "assigned" && !isAssigned) {
          return false;
        }
        if (selectedFilters.assignedStatus === "unassigned" && isAssigned) {
          return false;
        }
      }

      // Check guestGroup filter (single selection)
      if (selectedFilters.guestGroupId) {
        // If guest has no group or group doesn't match, exclude
        if (
          !g.guestGroupId ||
          String(g.guestGroupId) !== String(selectedFilters.guestGroupId)
        ) {
          return false;
        }
      }

      return true;
    });
  }, [searchFilteredGuests, selectedFilters]);

  // Reset to page 1 when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedFilters]);

  // Handle filter selection (single selection per group)
  const handleFilterSelect = (filterType, filterValue) => {
    setSelectedFilters((prev) => {
      if (filterType === "assignedStatus") {
        // Toggle: if same value, deselect; otherwise select new value
        return {
          ...prev,
          assignedStatus:
            prev.assignedStatus === filterValue ? null : filterValue,
        };
      } else if (filterType === "guestGroup") {
        // Toggle: if same value, deselect; otherwise select new value
        return {
          ...prev,
          guestGroupId: prev.guestGroupId === filterValue ? null : filterValue,
        };
      }
      return prev;
    });
  };

  // Handle clear all filters
  const handleClearFilters = () => {
    setSelectedFilters({
      assignedStatus: null,
      guestGroupId: null,
    });
  };

  // Filter options structure - show only groups that exist in search-filtered results
  const filterOptions = useMemo(() => {
    const options = [
      {
        section: "assignedStatus",
        title: "สถานะการมีที่นั่ง",
        type: "checkbox", // single selection per group (ใช้ checkbox แต่เลือกได้ทีละ 1)
        items: [
          { value: "assigned", label: "มีที่นั่ง" },
          { value: "unassigned", label: "ไม่มีที่นั่ง" },
        ],
      },
    ];

    // Get unique group IDs from search-filtered guests
    const availableGroupIds = new Set();
    searchFilteredGuests.forEach((g) => {
      if (g.guestGroupId) {
        availableGroupIds.add(String(g.guestGroupId));
      }
    });

    // Add guest groups that exist in search-filtered results
    if (groups && groups.length > 0) {
      const availableGroups = groups.filter((group) =>
        availableGroupIds.has(String(group.id))
      );

      if (availableGroups.length > 0) {
        options.push({
          section: "guestGroup",
          title: "ประเภทแขก",
          type: "checkbox", // single selection per group (ใช้ checkbox แต่เลือกได้ทีละ 1)
          items: availableGroups.map((group) => ({
            value: group.id,
            label: group.name || group.groupName || "-",
          })),
        });
      }
    }

    return options;
  }, [groups, searchFilteredGuests]);

  // Calculate active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedFilters.assignedStatus) count += 1;
    if (selectedFilters.guestGroupId) count += 1;
    return count;
  }, [selectedFilters]);

  // Close filter menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isFilterMenuOpen && !event.target.closest("[data-filter-menu]")) {
        setIsFilterMenuOpen(false);
      }
    };

    if (isFilterMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isFilterMenuOpen]);

  // Handle sort
  const handleSort = (column) => {
    if (sortColumn === column) {
      // Toggle direction if same column
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      // Set new column and default to asc
      setSortColumn(column);
      setSortDirection("asc");
    }
    setCurrentPage(1); // Reset to page 1 when sorting
  };

  // Sort filtered guests
  const sortedGuests = useMemo(() => {
    if (!sortColumn) return filteredGuests;

    const sorted = [...filteredGuests].sort((a, b) => {
      let aValue, bValue;

      if (sortColumn === "assignedStatus") {
        // Sort by assignedStatus: true > false > null/undefined
        aValue =
          a.assignedStatus === true ? 2 : a.assignedStatus === false ? 1 : 0;
        bValue =
          b.assignedStatus === true ? 2 : b.assignedStatus === false ? 1 : 0;
      } else if (sortColumn === "checkInStatus") {
        // Sort by checkInStatus: confirmed/checked_in/checked-in/completed > others > null/undefined
        const checkedInStatuses = [
          "confirmed",
          "checked_in",
          "checked-in",
          "completed",
        ];
        aValue = checkedInStatuses.includes(a.checkInStatus)
          ? 2
          : a.checkInStatus
            ? 1
            : 0;
        bValue = checkedInStatuses.includes(b.checkInStatus)
          ? 2
          : b.checkInStatus
            ? 1
            : 0;
      } else {
        return 0;
      }

      if (sortDirection === "asc") {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });

    return sorted;
  }, [filteredGuests, sortColumn, sortDirection]);

  const checkPackageAdmin = admin?.adminPurchases?.[0]?.package?.stripePriceId;
  const isCloseInviteFeature = checkPackageAdmin === "free" || checkPackageAdmin === "freespacial";

  // Calculate pagination
  const totalPages = Math.ceil(sortedGuests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedGuests = useMemo(() => {
    return sortedGuests.slice(startIndex, endIndex);
  }, [sortedGuests, startIndex, endIndex]);

  // กรณี bulk update (เช่น bulk delete) ทำให้ totalPages ลดลง — clamp currentPage ให้อยู่ภายใน range เพื่อให้ guest อยู่ตำแหน่งเดิมในตาราง
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Handle items per page change
  const handleItemsPerPageChange = (e) => {
    const newItemsPerPage = Number(e.target.value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  // สร้าง map ของ groupId -> groupName เพื่อใช้ในการแสดงผล
  const groupMap = useMemo(() => {
    const map = new Map();
    if (groups && groups.length > 0) {
      groups.forEach((group) => {
        map.set(group.id, group.name || group.groupName);
      });
    }
    return map;
  }, [groups]);

  const handleSaveGroup = (groupName) => {
    const newGroup = {
      id: Date.now().toString(), // ใช้ timestamp เป็น id ชั่วคราว
      name: groupName,
    };
    setGroups((prev) => {
      const updatedGroups = [...prev, newGroup];
      // อัปเดต hasGuestGroups เมื่อสร้าง group ใหม่
      if (updatedGroups.length > 0) {
        setHasGuestGroups(true);
      }
      return updatedGroups;
    });
  };

  const handleEditGroup = (id, newName) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.id === id ? { ...group, name: newName } : group
      )
    );
  };

  const handleDeleteGroup = (id) => {
    setGroups((prev) => {
      const updatedGroups = prev.filter((group) => group.id !== id);
      // อัปเดต hasGuestGroups เมื่อลบ group
      if (updatedGroups.length === 0) {
        setHasGuestGroups(false);
      }
      return updatedGroups;
    });
  };

  // Check if guest groups exist
  const checkGuestGroups = async (eventId) => {
    if (!eventId) {
      setHasGuestGroups(false);
      return;
    }

    try {
      const response = await allGuestGroup(eventId);
      const groupsData = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      const hasGroups = groupsData.length > 0;
      setHasGuestGroups(hasGroups);
      setGroups(groupsData);
    } catch (error) {
      console.error("Error checking guest groups:", error);
      setHasGuestGroups(false);
    }
  };

  useEffect(() => {
    if (pageName !== "check-in") {
      handleFetchSeatById(eventId);
      checkGuestGroups(eventId);
    }
  }, [eventId]);

  // ตรวจสอบ guest groups ใหม่เมื่อปิด CreateGroupModal
  useEffect(() => {
    if (!openCreateGroup && eventId && pageName !== "check-in") {
      checkGuestGroups(eventId);
    }
  }, [openCreateGroup, eventId]);

  const columnCount = useMemo(() => {
    let count = 7; // ลำดับ, ชื่อ, จำนวน, ลิงค์เชิญ, การตอบรับ, เลขโต๊ะ, หมายเหตุ, สถานะการจัดที่นั่ง
    if (showCheckbox) count += 1;
    if (groups && groups.length > 0) count += 1;
    if (showCheckInColumn) count += 1;
    if (showActionColumn) count += 1;
    if (isCloseInviteFeature) count -= 2; // ซ่อนคอลัมน์ ลิงค์เชิญ, การตอบรับ
    return count;
  }, [showCheckbox, groups, showCheckInColumn, showActionColumn, isCloseInviteFeature]);

  // ปิด dropdown เมื่อคลิกข้างนอก
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMoreActionsOpen && !event.target.closest("[data-more-actions]")) {
        setIsMoreActionsOpen(false);
      }
    };

    if (isMoreActionsOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isMoreActionsOpen]);

  const handleDownloadTemplate = async () => {
    try {
      const { downloadFile } = await import(
        "@/services/api/module/downloadFile"
      );
      const blob = await downloadFile("/api/download/guest/template");
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "guest-list-template.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download template error", error);
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่สามารถดาวน์โหลดไฟล์ template ได้",
          description: error?.message || "ไม่สามารถดาวน์โหลดไฟล์ template ได้",
        });
      } else {
        alert("ไม่สามารถดาวน์โหลดไฟล์ template ได้");
      }
    }
  };

  // Handle export guest list
  const handleExportGuestList = async () => {
    if (!eventId) {
      if (onNotify) {
        onNotify({
          type: "error",
          title: "กรุณาระบุ Event ID สำหรับการส่งออก Excel",
          description: "กรุณาระบุ Event ID สำหรับการส่งออก Excel",
        });
      } else {
        alert("กรุณาระบุ Event ID สำหรับการส่งออก Excel");
      }
      return;
    }

    setIsExporting(true);
    try {
      const blob = await exportGuestList(eventId);

      // สร้าง URL สำหรับ blob
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;

      // ดึงชื่อไฟล์จาก Content-Disposition header หรือใช้ชื่อ default
      // เนื่องจาก backend จะส่ง filename มาด้วย
      a.download = `guest-list-${eventId}.xlsx`;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export guest list failed:", error);
      alert(error.message || "ไม่สามารถส่งออกไฟล์ Excel ได้");
    } finally {
      setIsExporting(false);
    }
  };

  const copyTextWithFallback = async (text) => {
    if (!text) {
      throw new Error("ไม่พบลิงก์สำหรับคัดลอก");
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (clipboardError) {
        console.warn("clipboard.writeText failed, fallback to execCommand", clipboardError);
      }
    }

    if (typeof document === "undefined") {
      throw new Error("อุปกรณ์นี้ไม่รองรับการคัดลอกอัตโนมัติ");
    }

    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.top = "-9999px";
    tempInput.style.left = "-9999px";
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();
    tempInput.setSelectionRange(0, tempInput.value.length);
    const copied = document.execCommand("copy");
    document.body.removeChild(tempInput);

    if (!copied) {
      throw new Error("ไม่สามารถคัดลอกอัตโนมัติได้");
    }

    return true;
  };

  const isMobileOrTabletDevice = () => {
    if (typeof navigator === "undefined") {
      return false;
    }

    const ua = navigator.userAgent || "";
    const isIpadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

    return (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
      isIpadOS
    );
  };

  const openInviteCopyAlert = (inviteUrl) => {
    setInviteCopyAlertDescription(
      `กรุณาคัดลอกลิงก์คำเชิญนี้:\n\n${inviteUrl}`
    );
    setShowInviteCopyAlert(true);
  };

  const handleCreateInviteLink = async (guest) => {
    if (!eventId || !guest?.id) {
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่สามารถสร้างลิงก์เชิญได้",
          description: "ไม่พบข้อมูลอีเวนท์หรือผู้เข้าร่วม",
        });
      } else {
        alert("ไม่สามารถสร้างลิงก์เชิญได้ (ข้อมูลไม่ครบ)");
      }
      return;
    }

    const cooldownEnd = inviteCooldownUntil[guest.id];
    if (cooldownEnd && Date.now() < cooldownEnd) {
      return;
    }

    try {
      setInviteLoadingId(guest.id);

      // ใช้ eventInviteExp ที่ fetch ตอนโหลดหน้า (fallback: 30 วันจากวันนี้)
      let linkExpValue;
      if (eventInviteExp) {
        const expDate = new Date(eventInviteExp);
        linkExpValue = isNaN(expDate.getTime())
          ? null
          : expDate.toISOString();
      }
      if (!linkExpValue) {
        const linkExpDate = new Date();
        linkExpDate.setDate(linkExpDate.getDate() + 30);
        linkExpValue = linkExpDate.toISOString();
      }

      const payload = {
        eventId,
        guestId: guest.id,
        linkExp: linkExpValue,
      };

      const res = await createInviteGuest(payload);
      const inviteId = res?.data;

      if (!inviteId) {
        throw new Error("ไม่พบข้อมูลลิงก์เชิญจากเซิร์ฟเวอร์");
      }

      const origin =
        typeof window !== "undefined" && window.location
          ? window.location.origin
          : "";
      const inviteUrl = `${origin}/rsvp/${inviteId}`;
      let isCopied = false;
      let isManualCopyPopupShown = false;
      const shouldForceManualCopyPopup = isMobileOrTabletDevice();

      if (shouldForceManualCopyPopup) {
        openInviteCopyAlert(inviteUrl);
        isManualCopyPopupShown = true;
      } else {
        try {
          await copyTextWithFallback(inviteUrl);
          isCopied = true;
        } catch (copyError) {
          console.error("copy invite link failed", copyError);
        }
      }

      if (isCopied) {
        setInviteCopiedId(guest.id);
      }
      setInviteCooldownUntil((prev) => ({
        ...prev,
        [guest.id]: Date.now() + 120000,
      }));

      if (onNotify) {
        if (isCopied) {
          onNotify({
            type: "success",
            title: "คัดลอกลิงก์คำเชิญแล้ว",
            description: "ลิงก์ถูกคัดลอกไปยังคลิปบอร์ดเรียบร้อย",
          });
        }
      }

      if (
        !isCopied &&
        !isManualCopyPopupShown
      ) {
        openInviteCopyAlert(inviteUrl);
      }

      if (isCopied) {
        // แสดงสถานะ "คัดลอกแล้ว" ชั่วคราว 2 วินาที
        setTimeout(() => {
          setInviteCopiedId((prev) => (prev === guest.id ? null : prev));
        }, 2000);
      }
    } catch (error) {
      console.error("create invite guest error", error);
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่สามารถสร้างลิงก์เชิญได้",
          description: error?.message || "กรุณาลองใหม่อีกครั้ง",
        });
      } else {
        alert(error?.message || "ไม่สามารถสร้างลิงก์เชิญได้");
      }
    } finally {
      setInviteLoadingId(null);
    }
  };

  // Handle select all checkbox - select only guests on current page
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const currentPageIds = new Set(
        paginatedGuests.filter((guest) => guest.id).map((guest) => guest.id)
      );
      setSelectedGuests((prev) => {
        const newSet = new Set(prev);
        currentPageIds.forEach((id) => newSet.add(id));
        return newSet;
      });
    } else {
      // Unselect only guests on current page
      const currentPageIds = new Set(
        paginatedGuests.filter((guest) => guest.id).map((guest) => guest.id)
      );
      setSelectedGuests((prev) => {
        const newSet = new Set(prev);
        currentPageIds.forEach((id) => newSet.delete(id));
        return newSet;
      });
    }
  };

  // Check if all guests on current page are selected
  const isAllSelected =
    paginatedGuests.length > 0 &&
    paginatedGuests
      .filter((guest) => guest.id)
      .every((guest) => selectedGuests.has(guest.id));

  // Handle individual checkbox
  const handleSelectGuest = (guestId) => {
    if (!guestId) {
      console.warn("Cannot select guest: guest ID is missing");
      return;
    }
    setSelectedGuests((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(guestId)) {
        newSet.delete(guestId);
      } else {
        newSet.add(guestId);
      }
      return newSet;
    });
  };

  // Handle bulk group assign
  const handleBulkGroupAssign = async (guestGroupId) => {
    if (selectedGuests.size === 0) {
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่พบรายการที่เลือก",
          description: "กรุณาเลือกแขกที่ต้องการจัดกลุ่ม",
        });
      } else {
        alert("กรุณาเลือกแขกที่ต้องการจัดกลุ่ม");
      }
      return;
    }

    try {
      // สร้าง payload เป็น array ของ objects ที่มี id และ guestGroupId
      const guestIds = Array.from(selectedGuests);
      const payload = guestIds.map((id) => ({
        id: id,
        guestGroupId: guestGroupId || null,
      }));

      const response = await updateBulkGuestGroup(payload);

      if (response && response.message === "success") {
        // Clear selected guests
        setSelectedGuests(new Set());
        // Refresh guest list
        if (onBulkDelete) {
          onBulkDelete();
        }
        // Note: Modal จะปิดเองหลังจากแสดง success message (จัดการใน BulkGroupAssignModal)
      } else {
        throw new Error(response?.message || "ไม่สามารถจัดกลุ่มผู้ร่วมงานได้");
      }
    } catch (error) {
      console.error("Error assigning bulk group:", error);
      throw error;
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedGuests.size === 0) {
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่พบรายการที่เลือก",
          description: "กรุณาเลือกแขกที่ต้องการลบ",
        });
      } else {
        alert("กรุณาเลือกแขกที่ต้องการลบ");
      }
      return;
    }

    if (onNotify) {
      onNotify({
        type: "confirm",
        title: "ยืนยันการลบ",
        description: `คุณต้องการลบ ${selectedGuests.size} รายการหรือไม่?`,
        onConfirm: async () => {
          await performBulkDelete();
        },
      });
    } else {
      const confirmMessage = `คุณต้องการลบ ${selectedGuests.size} รายการหรือไม่?`;
      if (!window.confirm(confirmMessage)) {
        return;
      }
      await performBulkDelete();
    }
  };

  // Handle delete all guests
  const handleDeleteAllGuests = async () => {
    if (!guestData || guestData.length === 0) {
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ไม่พบข้อมูล",
          description: "ไม่มีรายชื่อแขกที่จะลบ",
        });
      } else {
        alert("ไม่มีรายชื่อแขกที่จะลบ");
      }
      return;
    }

    if (onNotify) {
      onNotify({
        type: "confirm",
        title: "ยืนยันการลบทั้งหมด",
        description: `คุณต้องการลบรายชื่อทั้งหมด ${guestData.length} รายชื่อ ?`,
        onConfirm: async () => {
          await performDeleteAll();
        },
      });
    } else {
      const confirmMessage = `คุณต้องการลบรายชื่อทั้งหมด ${guestData.length} รายชื่อ ?`;
      if (!window.confirm(confirmMessage)) {
        return;
      }
      await performDeleteAll();
    }
  };

  const performDeleteAll = async () => {
    setIsDeleting(true);
    try {
      // สร้าง payload เป็น array ของ guest ids ทั้งหมด
      const allGuestIds = guestData
        .map((guest) => guest.id)
        .filter((id) => id != null);

      if (allGuestIds.length === 0) {
        if (onNotify) {
          onNotify({
            type: "error",
            title: "ไม่พบข้อมูล",
            description: "ไม่พบ ID ของแขกที่จะลบ",
          });
        }
        setIsDeleting(false);
        return;
      }

      // เปิด progress modal
      setProgress({
        open: true,
        type: "delete",
        processed: 0,
        total: allGuestIds.length,
        successCount: 0,
        failCount: 0,
      });

      // ใช้ batch processing เพื่อป้องกัน timeout
      const batchSize = 100; // ลบทีละ 100 items
      const delayBetweenBatches = 200; // delay 200ms ระหว่าง batch
      const maxRetries = 3; // retry สูงสุด 3 ครั้ง

      const batches = [];
      for (let i = 0; i < allGuestIds.length; i += batchSize) {
        batches.push(allGuestIds.slice(i, i + batchSize));
      }

      let totalSuccessCount = 0;
      let totalFailCount = 0;
      const failedBatches = [];

      // Process แต่ละ batch
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        let retryCount = 0;
        let batchSuccess = false;

        // Retry mechanism
        while (retryCount < maxRetries && !batchSuccess) {
          try {
            const response = await Promise.race([
              deleteBulkGuestList(batch),
              new Promise(
                (_, reject) =>
                  setTimeout(() => reject(new Error("Request timeout")), 30000) // 30 seconds timeout
              ),
            ]);

            if (response && response.message === "success") {
              const results = response.data || [];
              const successCount = results.filter(
                (r) => r.success === true
              ).length;
              const failCount = results.length - successCount;

              totalSuccessCount += successCount;
              totalFailCount += failCount;
              batchSuccess = true;

              // Update progress - ใช้จำนวนที่ประมวลผลจริงๆ (success + fail)
              const processed = totalSuccessCount + totalFailCount;
              setProgress({
                open: true,
                type: "delete",
                processed,
                total: allGuestIds.length,
                successCount: totalSuccessCount,
                failCount: totalFailCount,
              });
            } else {
              throw new Error("ลบไม่สำเร็จ");
            }
          } catch (error) {
            retryCount++;
            console.warn(
              `Batch ${batchIndex + 1
              } failed (attempt ${retryCount}/${maxRetries}):`,
              error
            );

            if (retryCount >= maxRetries) {
              // ถ้า retry ครบแล้วยังไม่สำเร็จ ให้เก็บ batch นี้ไว้
              failedBatches.push({
                batch,
                batchIndex,
                error: error?.message || "Unknown error",
              });
              totalFailCount += batch.length;

              // Update progress แม้จะ fail - ใช้จำนวนที่ประมวลผลจริงๆ
              const processed = totalSuccessCount + totalFailCount;
              setProgress({
                open: true,
                type: "delete",
                processed,
                total: allGuestIds.length,
                successCount: totalSuccessCount,
                failCount: totalFailCount,
              });
            } else {
              // รอสักครู่ก่อน retry
              await new Promise((resolve) =>
                setTimeout(resolve, 1000 * retryCount)
              );
            }
          }
        }

        // Delay ระหว่าง batches (ยกเว้น batch สุดท้าย)
        if (batchIndex < batches.length - 1 && delayBetweenBatches > 0) {
          await new Promise((resolve) =>
            setTimeout(resolve, delayBetweenBatches)
          );
        }
      }

      // ปิด progress modal
      setProgress((prev) => ({ ...prev, open: false }));

      // Clear selected guests
      setSelectedGuests(new Set());

      // Call onBulkDelete callback to refresh data (await เพื่อให้ fetch เสร็จก่อน)
      if (onBulkDelete) {
        await onBulkDelete();
      }

      // แสดงผลลัพธ์
      if (totalFailCount > 0) {
        if (onNotify) {
          onNotify({
            type: "warning",
            title: "ลบบางรายการไม่สำเร็จ",
            description: `ลบสำเร็จ ${totalSuccessCount} รายการ แต่มี ${totalFailCount} รายการที่ลบไม่สำเร็จ${failedBatches.length > 0
                ? ` (${failedBatches.length} batches ล้มเหลว)`
                : ""
              }`,
          });
        }
      } else {
        if (onNotify) {
          onNotify({
            type: "success",
            title: "ลบสำเร็จ",
            description: `ลบแขกทั้งหมด ${totalSuccessCount} รายการสำเร็จ`,
          });
        }
      }
    } catch (error) {
      console.error("Error deleting all guests", error);
      // ปิด progress modal เมื่อเกิด error
      setProgress((prev) => ({ ...prev, open: false }));
      if (onNotify) {
        onNotify({
          type: "error",
          title: "เกิดข้อผิดพลาด",
          description:
            error?.message || "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
        });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const performBulkDelete = async () => {
    setIsDeleting(true);
    try {
      // สร้าง payload เป็น array ของ guest ids
      const payload = Array.from(selectedGuests);

      // เปิด progress modal
      setProgress({
        open: true,
        type: "delete",
        processed: 0,
        total: payload.length,
        successCount: 0,
        failCount: 0,
      });

      // ใช้ batch processing เพื่อป้องกัน timeout (ถ้ามีมากกว่า 100 items)
      const batchSize = 100;
      const delayBetweenBatches = 200;
      const maxRetries = 3;

      // ประกาศ response นอก block เพื่อให้เข้าถึงได้จากทุกที่
      let response = null;

      if (payload.length <= batchSize) {
        // ถ้าน้อยกว่า batchSize ให้ลบครั้งเดียว
        let retryCount = 0;
        let success = false;

        while (retryCount < maxRetries && !success) {
          try {
            response = await Promise.race([
              deleteBulkGuestList(payload),
              new Promise(
                (_, reject) =>
                  setTimeout(() => reject(new Error("Request timeout")), 30000) // 30 seconds timeout
              ),
            ]);
            success = true;

            // Update progress
            if (response && response.message === "success") {
              const results = response.data || [];
              const successCount = results.filter(
                (r) => r.success === true
              ).length;
              const failCount = results.length - successCount;
              setProgress({
                open: true,
                type: "delete",
                processed: payload.length,
                total: payload.length,
                successCount,
                failCount,
              });
            }
          } catch (error) {
            retryCount++;
            console.warn(
              `Delete failed (attempt ${retryCount}/${maxRetries}):`,
              error
            );
            if (retryCount < maxRetries) {
              await new Promise((resolve) =>
                setTimeout(resolve, 1000 * retryCount)
              );
            } else {
              throw error;
            }
          }
        }

        if (!response) {
          throw new Error("ไม่สามารถลบข้อมูลได้");
        }
      } else {
        // แบ่งเป็น batches
        const batches = [];
        for (let i = 0; i < payload.length; i += batchSize) {
          batches.push(payload.slice(i, i + batchSize));
        }

        let totalSuccessCount = 0;
        let totalFailCount = 0;
        const failedBatches = [];

        for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
          const batch = batches[batchIndex];
          let retryCount = 0;
          let batchSuccess = false;

          while (retryCount < maxRetries && !batchSuccess) {
            try {
              const batchResponse = await Promise.race([
                deleteBulkGuestList(batch),
                new Promise((_, reject) =>
                  setTimeout(() => reject(new Error("Request timeout")), 30000)
                ),
              ]);

              if (batchResponse && batchResponse.message === "success") {
                const results = batchResponse.data || [];
                const successCount = results.filter(
                  (r) => r.success === true
                ).length;
                const failCount = results.length - successCount;

                totalSuccessCount += successCount;
                totalFailCount += failCount;
                batchSuccess = true;

                // Update progress - ใช้จำนวนที่ประมวลผลจริงๆ (success + fail)
                const processed = totalSuccessCount + totalFailCount;
                setProgress({
                  open: true,
                  type: "delete",
                  processed,
                  total: payload.length,
                  successCount: totalSuccessCount,
                  failCount: totalFailCount,
                });
              } else {
                throw new Error("ลบไม่สำเร็จ");
              }
            } catch (error) {
              retryCount++;
              console.warn(
                `Batch ${batchIndex + 1
                } failed (attempt ${retryCount}/${maxRetries}):`,
                error
              );

              if (retryCount >= maxRetries) {
                failedBatches.push({
                  batch,
                  batchIndex,
                  error: error?.message || "Unknown error",
                });
                totalFailCount += batch.length;

                // Update progress แม้จะ fail - ใช้จำนวนที่ประมวลผลจริงๆ
                const processed = totalSuccessCount + totalFailCount;
                setProgress({
                  open: true,
                  type: "delete",
                  processed,
                  total: payload.length,
                  successCount: totalSuccessCount,
                  failCount: totalFailCount,
                });
              } else {
                await new Promise((resolve) =>
                  setTimeout(resolve, 1000 * retryCount)
                );
              }
            }
          }

          if (batchIndex < batches.length - 1 && delayBetweenBatches > 0) {
            await new Promise((resolve) =>
              setTimeout(resolve, delayBetweenBatches)
            );
          }
        }

        // สร้าง response object แบบเดียวกับ API response สำหรับกรณี batch
        response = {
          message: "success",
          data: Array.from({ length: totalSuccessCount }, () => ({
            success: true,
          })).concat(
            Array.from({ length: totalFailCount }, () => ({ success: false }))
          ),
        };

        // ปิด progress modal
        setProgress((prev) => ({ ...prev, open: false }));

        // Process response สำหรับกรณี batch
        if (response && response.message === "success") {
          const results = response.data || [];
          const successCount = results.filter((r) => r.success === true).length;
          const failCount = results.length - successCount;

          if (successCount > 0) {
            // Clear selected guests
            setSelectedGuests(new Set());

            // Call onBulkDelete callback to refresh data (await เพื่อให้ fetch เสร็จก่อน)
            if (onBulkDelete) {
              await onBulkDelete();
            }

            if (failCount > 0) {
              if (onNotify) {
                onNotify({
                  type: "warning",
                  title: "ลบบางรายการไม่สำเร็จ",
                  description: `ลบสำเร็จ ${successCount} รายการ แต่มี ${failCount} รายการที่ลบไม่สำเร็จ${failedBatches.length > 0
                      ? ` (${failedBatches.length} batches ล้มเหลว)`
                      : ""
                    }`,
                });
              }
            } else {
              if (onNotify) {
                onNotify({
                  type: "info",
                  title: "ลบสำเร็จ",
                  description: `ลบสำเร็จ ${successCount} รายการ`,
                });
              }
            }
          } else {
            if (onNotify) {
              onNotify({
                type: "error",
                title: "ลบไม่สำเร็จ",
                description: "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
              });
            }
          }
          return; // Exit early สำหรับกรณี batch
        }
      }

      // ปิด progress modal
      setProgress((prev) => ({ ...prev, open: false }));

      // Process response สำหรับกรณี single request (<= 100 items)
      if (response && response.message === "success") {
        const results = response.data || [];
        const successCount = results.filter((r) => r.success === true).length;
        const failCount = results.length - successCount;

        if (successCount > 0) {
          // Clear selected guests
          setSelectedGuests(new Set());

          // Call onBulkDelete callback to refresh data (await เพื่อให้ fetch เสร็จก่อน)
          if (onBulkDelete) {
            await onBulkDelete();
          }

          if (failCount > 0) {
            if (onNotify) {
              onNotify({
                type: "error",
                title: "ลบบางรายการไม่สำเร็จ",
                description: `ลบสำเร็จ ${successCount} รายการ แต่มี ${failCount} รายการที่ลบไม่สำเร็จ`,
              });
            }
          } else {
            if (onNotify) {
              onNotify({
                type: "success",
                title: "ลบสำเร็จ",
                description: `ลบสำเร็จ ${successCount} รายการ`,
              });
            }
          }
        } else {
          if (onNotify) {
            onNotify({
              type: "error",
              title: "ลบไม่สำเร็จ",
              description: "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
            });
          }
        }
      } else {
        if (onNotify) {
          onNotify({
            type: "error",
            title: "ลบไม่สำเร็จ",
            description: "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
          });
        }
      }
    } catch (error) {
      console.error("Bulk delete failed:", error);
      // ปิด progress modal เมื่อเกิด error
      setProgress((prev) => ({ ...prev, open: false }));
      if (onNotify) {
        onNotify({
          type: "error",
          title: "ลบไม่สำเร็จ",
          description:
            error.message || "ไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
        });
      } else {
        onNotify({
          type: "error",
          title: "ลบไม่สำเร็จ",
          description: "ไไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
        });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    // เช็ค token ก่อนเรียก API
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (token) {
      fetchAdmin();
    } else {
      // ถ้าไม่มี token ให้ตั้งค่า loading เป็น false
      setIsEventLoading(false);
    }
  }, []);

  const adminRole = admin?.adminPurchases?.[0]?.package?.name === "Free Trial" ? true : false;




  
  const isExportFeature = featureAvailable?.isExport;
  const isImportFeature = featureAvailable?.isImport;
  // const isExportFeature = admin?.adminPurchases?.[0]?.package?.isExport;
  // const isImportFeature = admin?.adminPurchases?.[0]?.package?.isImport;




  return (
    <Card>
      {(title || subtitle) && (
        <TitleContainer>
          {title && <TitlesStyle>{title}</TitlesStyle>}
          {subtitle && <SubtitleStyle>{subtitle}</SubtitleStyle>}
        </TitleContainer>
      )}

      <Toolbar>
        <ToolbarLeft>
          <SearchInputWrapper>
            <SearchIcon>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={24}
                height={24}
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14"
                ></path>
              </svg>
            </SearchIcon>
            <SearchInput
              type="text"
              placeholder="ค้นหารายชื่อ..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              $hasValue={search.length > 0}
            />
            {search.length > 0 && (
              <ClearSearchButton
                type="button"
                onClick={() => setSearch("")}
                aria-label="ล้างการค้นหา"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={20}
                  height={20}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </ClearSearchButton>
            )}
          </SearchInputWrapper>
          {showGroupFilter && (
            <SelectContainer data-filter-menu>
              <FilterButton
                type="button"
                onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
                $hasActiveFilters={activeFilterCount > 0}
              >
                <FilterButtonIcon>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={16}
                    height={16}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                  </svg>
                </FilterButtonIcon>
                <span className="text-default-color">กรอง</span>
                {activeFilterCount > 0 && paginatedGuests.length > 0 && (
                  <FilterButtonBadge>
                    {paginatedGuests.length}
                  </FilterButtonBadge>
                )}
              </FilterButton>
              {isFilterMenuOpen && (
                <GroupFilterContainer>
                  <DropdownOverlay onClick={() => setIsFilterMenuOpen(false)} />
                  <FilterDropdown>
                    {filterOptions.map((option) => (
                      <FilterDropdownSection key={option.section}>
                        <FilterDropdownSectionTitle>
                          {option.title}
                        </FilterDropdownSectionTitle>
                        {option.items.map((item) => {
                          // Determine checked state based on section type
                          let isChecked = false;
                          if (option.section === "assignedStatus") {
                            isChecked =
                              selectedFilters.assignedStatus === item.value;
                          } else if (option.section === "guestGroup") {
                            isChecked =
                              String(selectedFilters.guestGroupId) ===
                              String(item.value);
                          }

                          return (
                            <FilterDropdownItem key={item.value}>
                              <FilterCheckbox
                                type="checkbox"
                                checked={isChecked}
                                onChange={() =>
                                  handleFilterSelect(option.section, item.value)
                                }
                              />
                              <span>{item.label}</span>
                            </FilterDropdownItem>
                          );
                        })}
                      </FilterDropdownSection>
                    ))}
                  </FilterDropdown>
                </GroupFilterContainer>
              )}
              {activeFilterCount > 0 && (
                <FilterDropdownFooter>
                  <ClearButton onClick={handleClearFilters}>
                    ล้างการกรอง
                  </ClearButton>
                </FilterDropdownFooter>
              )}
            </SelectContainer>
          )}
        </ToolbarLeft>
        <ToolbarRight>
          {showToolbar && (
            <>
              {selectedGuests.size > 0 && (
                <ActionButtonContainer>
                  {hasGuestGroups && (
                    <GhostButton
                      type="button"
                      onClick={() => setOpenBulkGroupAssign(true)}
                      disabled={isDeleting}
                    >
                      จัดกลุ่มผู้ร่วมงาน ({selectedGuests.size})
                    </GhostButton>
                  )}
                  <DeleteButton
                    type="button"
                    onClick={handleBulkDelete}
                    disabled={isDeleting}
                  >
                    {isDeleting
                      ? `กำลังลบ ${selectedGuests.size} รายการ...`
                      : `ลบทั้งหมด (${selectedGuests.size})`}
                  </DeleteButton>
                </ActionButtonContainer>
              )}
              {/* Add Guest */}
              <PrimaryButton type="button" onClick={onAddNew}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#fff"
                    d="M11 13H6q-.425 0-.712-.288T5 12t.288-.712T6 11h5V6q0-.425.288-.712T12 5t.713.288T13 6v5h5q.425 0 .713.288T19 12t-.288.713T18 13h-5v5q0 .425-.288.713T12 19t-.712-.288T11 18z"
                  ></path>
                </svg>
                <span>เพิ่มรายชื่อ</span>
              </PrimaryButton>

              {/* More Actions Dropdown */}
              <MoreActionsContainer data-more-actions>
                <MoreActionsButton
                  type="button"
                  onClick={() => setIsMoreActionsOpen(!isMoreActionsOpen)}
                >
                  <MoreActionsIcon>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <circle cx="12" cy="12" r="1"></circle>
                      <circle cx="12" cy="5" r="1"></circle>
                      <circle cx="12" cy="19" r="1"></circle>
                    </svg>
                  </MoreActionsIcon>
                  <span>ตัวเลือกเพิ่มเติม</span>
                </MoreActionsButton>

                {isMoreActionsOpen && (
                  <>
                    <DropdownOverlay
                      onClick={() => setIsMoreActionsOpen(false)}
                    />
                    <DropdownMenu>
                      {/* Import Guest List */}
                      {isImportFeature && (
                        <DropdownItem
                          onClick={() => {
                            setOpenImportExcel(true);
                            setIsMoreActionsOpen(false);
                          }}
                        >
                          <DropdownIcon>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={16}
                              height={16}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                              <polyline points="17 8 12 3 7 8"></polyline>
                              <line x1="12" y1="3" x2="12" y2="15"></line>
                            </svg>
                          </DropdownIcon>
                          นำเข้ารายชื่อจาก Excel
                        </DropdownItem>
                      )}

                      {/* Export Guest List */}
                      {isExportFeature && (
                        <DropdownItem
                          onClick={() => {
                            handleExportGuestList();
                            setIsMoreActionsOpen(false);
                          }}
                          disabled={isExporting || !eventId}
                        >
                          <DropdownIcon>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={16}
                              height={16}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                              <polyline points="7 10 12 15 17 10"></polyline>
                              <line x1="12" y1="15" x2="12" y2="3"></line>
                            </svg>
                          </DropdownIcon>
                          {isExporting ? "กำลังส่งออก..." : "ส่งออกรายชื่อ"}
                        </DropdownItem>
                      )}
                      {/* <DropdownItem
                        onClick={() => {
                          handleDownloadTemplate();
                          setIsMoreActionsOpen(false);
                        }}
                      >
                        <DropdownIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="7 10 12 15 17 10"></polyline>
                            <line x1="12" y1="15" x2="12" y2="3"></line>
                          </svg>
                        </DropdownIcon>
                        ดาวน์โหลดไฟล์เพื่อเพิ่มรายชื่อ
                      </DropdownItem> */}
                      {/* Create Group */}
                      <DropdownItem
                        onClick={() => {
                          setOpenCreateGroup(true);
                          setIsMoreActionsOpen(false);
                        }}
                      >
                        <DropdownIcon>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                            <circle cx="9" cy="7" r="4"></circle>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                          </svg>
                        </DropdownIcon>
                        สร้างประเภทของกลุ่ม
                      </DropdownItem>
                      {/* Delete All Guests */}
                      <DropdownDivider />
                      <DropdownItem
                        onClick={() => {
                          handleDeleteAllGuests();
                          setIsMoreActionsOpen(false);
                        }}
                        disabled={
                          isDeleting || !guestData || guestData.length === 0
                        }
                        style={{
                          color:
                            isDeleting || !guestData || guestData.length === 0
                              ? "#9ca3af"
                              : "#dc2626",
                        }}
                      >
                        <DropdownIcon>
                          <DeleteIcon width={24} height={24} />
                        </DropdownIcon>
                        {isDeleting
                          ? `กำลังลบทั้งหมด (${guestData?.length || 0})...`
                          : `ลบผู้ร่วมงานทั้งหมด (${guestData?.length || 0})`}
                      </DropdownItem>
                    </DropdownMenu>
                  </>
                )}
              </MoreActionsContainer>
            </>
          )}
          {showExportButton && (
            <ExportButton
              onClick={() => {
                handleExportGuestList();
                setIsMoreActionsOpen(false);
              }}
              disabled={isExporting || !eventId}
            >
              <ExportIcon>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="7 10 12 15 17 10"></polyline>
                  <line x1="12" y1="15" x2="12" y2="3"></line>
                </svg>
              </ExportIcon>
              {isExporting ? "กำลังส่งออก..." : "ส่งออกรายชื่อ"}
            </ExportButton>
          )}
        </ToolbarRight>

      </Toolbar>

      <CreateGroupModal
        open={openCreateGroup}
        eventId={eventId}
        onClose={() => setOpenCreateGroup(false)}
        groups={groups}
        onSaveGroup={handleSaveGroup}
        onEditGroup={handleEditGroup}
        onDeleteGroup={handleDeleteGroup}
      />

      <ImportExcelModal
        open={openImportExcel}
        eventId={eventId}
        guestData={guestData}
        onClose={() => setOpenImportExcel(false)}
        onDownloadTemplate={handleDownloadTemplate}
        onSave={async (rows) => {
          if (onImportExcel) {
            // เปิด progress modal
            setProgress({
              open: true,
              type: "import",
              processed: 0,
              total: rows.length,
              successCount: 0,
              failCount: 0,
            });

            try {
              // เรียก onImportExcel และส่ง onProgress callback
              const result = await onImportExcel(rows, {
                onProgress: (progressData) => {
                  setProgress({
                    open: true,
                    type: "import",
                    processed: progressData.processed,
                    total: progressData.total,
                    successCount: progressData.successCount || 0,
                    failCount: progressData.failCount || 0,
                  });
                },
              });

              // ปิด progress modal เมื่อเสร็จ
              setProgress((prev) => ({ ...prev, open: false }));

              // แสดงผลลัพธ์
              if (result) {
                if (result.failCount > 0) {
                  if (onNotify) {
                    onNotify({
                      type: "warning",
                      title: "นำเข้าบางรายการไม่สำเร็จ",
                      description: `นำเข้าสำเร็จ ${result.successCount} รายการ แต่มี ${result.failCount} รายการที่นำเข้าไม่สำเร็จ`,
                    });
                  }
                } else {
                  if (onNotify) {
                    onNotify({
                      type: "success",
                      title: "นำเข้าสำเร็จ",
                      description: `นำเข้าข้อมูลสำเร็จ ${result.successCount} รายการ`,
                    });
                  }
                }
              }
            } catch (error) {
              // ปิด progress modal เมื่อเกิด error
              setProgress((prev) => ({ ...prev, open: false }));
              if (onNotify) {
                onNotify({
                  type: "error",
                  title: "เกิดข้อผิดพลาด",
                  description:
                    error?.message ||
                    "ไม่สามารถนำเข้าข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
                });
              }
            }
          }
        }}
      />

      <BulkGroupAssignModal
        open={openBulkGroupAssign}
        onClose={() => setOpenBulkGroupAssign(false)}
        selectedGuestIds={Array.from(selectedGuests)}
        onAssign={handleBulkGroupAssign}
        eventId={eventId}
      />

      <ProgressModal
        open={progress.open}
        type={progress.type}
        processed={progress.processed}
        total={progress.total}
        successCount={progress.successCount}
        failCount={progress.failCount}
      />
      <AlertComponent
        open={showInviteCopyAlert}
        type="success"
        title="สร้างลิงก์คำเชิญแล้ว"
        description={inviteCopyAlertDescription}
        onClose={() => setShowInviteCopyAlert(false)}
      />

      {isLoading ? (
        <LoadingState fullscreen message="กำลังโหลดรายชื่อแขก..." />
      ) : guestData.length === 0 ? (
        <EmptyState
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={640}
              height={640}
              viewBox="0 0 640 640"
            >
              <path
                fill="#a8a8a8"
                d="M136.4 192c0-66.3 53.7-120 120-120s120 53.7 120 120s-53.7 120-120 120s-120-53.7-120-120m-88 354.3c0-98.5 79.8-178.3 178.3-178.3h59.4c98.5 0 178.3 79.8 178.3 178.3c0 16.4-13.3 29.7-29.7 29.7H78.1c-16.4 0-29.7-13.3-29.7-29.7m563.9-358.2c9.4 9.4 9.4 24.6 0 33.9l-33.9 33.9l33.9 33.9c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-33.9-33.9l-33.9 33.9c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l33.9-33.9l-33.9-33.9c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l33.9 33.9l33.9-33.9c9.4-9.4 24.6-9.4 33.9 0"
              ></path>
            </svg>
          }
          title={
            pathName === "/check-in"
              ? "ไม่มีรายชื่อที่ถูกจัดที่นั่ง"
              : "ยังไม่มีรายชื่อผู้ร่วมงาน"
          }
          description={
            pathName === "/check-in"
              ? "กรุณาจัดที่นั่งผู้เข้าร่วมงาน"
              : "กรุณาเพิ่มรายชื่อผู้ร่วมงาน"
          }
          actionLabel={onAddNew ? "เพิ่มรายชื่อแขก" : undefined}
          onAction={onAddNew}
        />
      ) : (
        <GuestTable>
          <TableHead>
            <tr>
              {showCheckbox && (
                <Th>
                  <Checkbox
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                  />
                </Th>
              )}
              <Th $align="left">ลำดับ</Th>
              <Th $align="left">ชื่อ</Th>
              <Th>จำนวน</Th>
              {!isCloseInviteFeature && (
                <>
                  <Th>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "4px",
                      }}
                    >
                      ลิงค์เชิญ
                      <InfoTooltipWrapper
                        ref={inviteInfoTooltipRef}
                        tabIndex={0}
                        onClick={() => setShowInviteInfoTooltip((v) => !v)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setShowInviteInfoTooltip((v) => !v);
                          }
                        }}
                      >
                        <InfoIcon>?</InfoIcon>
                        <InfoTooltip $forceShow={showInviteInfoTooltip}>
                          เมื่อจัดที่นั่งแล้วจะไม่สามารถส่งคำเชิญได้
                        </InfoTooltip>
                      </InfoTooltipWrapper>
                    </span>
                  </Th>
                  <Th>การตอบรับ</Th>
                </>
              )}
              <Th>เลขโต๊ะ</Th>
              <Th $align="left">หมายเหตุ</Th>
              {groups && groups.length > 0 && <Th>ประเภทแขก</Th>}
              <SortableTh onClick={() => handleSort("assignedStatus")}>
                <SortableHeader>
                  <span>สถานะการจัดที่นั่ง</span>
                  {sortColumn === "assignedStatus" ? (
                    <SortIcon $active={true}>
                      {sortDirection === "asc" ? "↑" : "↓"}
                    </SortIcon>
                  ) : (
                    <SortIconInactive>⇅</SortIconInactive>
                  )}
                </SortableHeader>
              </SortableTh>
              {showCheckInColumn && (
                <SortableTh onClick={() => handleSort("checkInStatus")}>
                  <SortableHeader>
                    <span>Check-in</span>
                    {sortColumn === "checkInStatus" ? (
                      <SortIcon $active={true}>
                        {sortDirection === "asc" ? "↑" : "↓"}
                      </SortIcon>
                    ) : (
                      <SortIconInactive>⇅</SortIconInactive>
                    )}
                  </SortableHeader>
                </SortableTh>
              )}
              {showActionColumn && <Th>จัดการผู้เข้าร่วม</Th>}
            </tr>
          </TableHead>
          <TableBody>
            {paginatedGuests.length > 0 ? (
              paginatedGuests.map((guest, idx) => {
                const groupName = guest.guestGroupId
                  ? groupMap.get(guest.guestGroupId) || "-"
                  : "-";
                const displayIndex = startIndex + idx + 1;
                return (
                  <Tr key={guest.id || idx}>
                    {showCheckbox && (
                      <Td>
                        <Checkbox
                          type="checkbox"
                          checked={
                            guest.id ? selectedGuests.has(guest.id) : false
                          }
                          onChange={() => handleSelectGuest(guest.id)}
                          disabled={!guest.id}
                        />
                      </Td>
                    )}
                    <Td $align="left">{displayIndex}</Td>
                    <Td $align="left">
                      {guest.guestName || guest.name || "-"}
                    </Td>
                    <Td>{guest.count || guest.pax || "-"}</Td>

                    {!isCloseInviteFeature && (
                      <>
                        {/* คอลัมน์ลิงก์เชิญ (แสดงเป็นไอคอน) */}
                        <Td>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {guest.isConfirmInvite === "confirmed" ||
                              guest.isConfirmInvite === "cancelled" ? (
                              <span style={{ fontSize: "0.875rem", color: "#4b5563" }}>
                                ตอบรับแล้ว
                              </span>
                            ) : inviteLoadingId === guest.id ? (
                              <InviteButton
                                type="button"
                                disabled
                                style={{ width: "auto", minWidth: 36, padding: "0 8px" }}
                              >
                                <InviteSpinner />
                                <span style={{ marginLeft: 6 }}>กำลังคัดลอก...</span>
                              </InviteButton>
                            ) : inviteCopiedId === guest.id ? (
                              <InviteButton
                                type="button"
                                disabled
                                style={{ width: "auto", minWidth: 36, padding: "0 8px" }}
                              >
                                <span>คัดลอกแล้ว</span>
                              </InviteButton>
                            ) : inviteCooldownUntil[guest.id] &&
                              Date.now() < inviteCooldownUntil[guest.id] ? (
                              (() => {
                                const remaining = Math.max(
                                  0,
                                  Math.ceil(
                                    (inviteCooldownUntil[guest.id] - Date.now()) /
                                    1000
                                  )
                                );
                                const m = Math.floor(remaining / 60);
                                const s = remaining % 60;
                                return (
                                  <InviteButton
                                    type="button"
                                    disabled
                                    style={{ width: "auto", minWidth: 36, padding: "0 8px" }}
                                  >
                                    <span>
                                      กดได้อีกใน {m}:
                                      {String(s).padStart(2, "0")}
                                    </span>
                                  </InviteButton>
                                );
                              })()
                            ) : guest.eventSeats?.[0]?.eventTable?.seatName ||
                              guest.tableNo ||
                              guest.seatNumber ? (
                              <span style={{ fontSize: "0.875rem", color: "#9ca3af" }}>
                                จัดที่นั่งแล้ว
                              </span>
                            ) : !eventInviteExp || String(eventInviteExp).trim() === "" ? (
                              <span style={{ fontSize: "0.875rem", color: "#9ca3af" }}>
                                ยังไม่ตั้งวันหมดอายุ
                              </span>
                            ) : (() => {
                              const expDate = new Date(eventInviteExp);
                              expDate.setHours(0, 0, 0, 0);
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              const isExpired = expDate < today;
                              return isExpired ? (
                                <span style={{ fontSize: "0.875rem", color: "#dc2626" }}>
                                  หมดเวลาส่งคำเชิญ
                                </span>
                              ) : (
                                <InviteButton
                                  type="button"
                                  onClick={() => handleCreateInviteLink(guest)}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={24}
                                    height={24}
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      fill="none"
                                      stroke="#1a2b5b"
                                      strokeDasharray={28}
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M13 6l2 -2c1 -1 3 -1 4 0l1 1c1 1 1 3 0 4l-5 5c-1 1 -3 1 -4 0M11 18l-2 2c-1 1 -3 1 -4 0l-1 -1c-1 -1 -1 -3 0 -4l5 -5c1 -1 3 -1 4 0"
                                    >
                                      <animate
                                        fill="freeze"
                                        attributeName="stroke-dashoffset"
                                        dur="0.6s"
                                        values="28;0"
                                      />
                                    </path>
                                  </svg>
                                </InviteButton>
                              );
                            })()}
                          </div>
                        </Td>

                        {/* Confirm Invite */}
                        <Td>
                          <ConfirmInvitePill
                            data-status={
                              guest.isConfirmInvite === "confirmed" ||
                                guest.isConfirmInvite === "cancelled"
                                ? guest.isConfirmInvite
                                : "pending"
                            }
                          >
                            {guest.isConfirmInvite === "confirmed"
                              ? "ตอบรับ"
                              : guest.isConfirmInvite === "cancelled"
                                ? "ไม่มา"
                                : "ยังไม่เชิญ"}
                          </ConfirmInvitePill>
                        </Td>
                      </>
                    )}
                    <Td>
                      {guest.eventSeats?.[0]?.eventTable?.seatName ||
                        guest.tableNo ||
                        guest.seatNumber ||
                        "-"}
                    </Td>
                    <Td $align="left">
                      {guest.dietaryNotes || guest.note || "-"}
                    </Td>
                    {groups && groups.length > 0 && <Td>{groupName}</Td>}
                    <Td>
                      <StatusPill
                        data-status={
                          guest.eventSeats?.[0]?.eventTable?.seatName ||
                          guest.tableNo ||
                          guest.seatNumber
                        }
                      >
                        {guest.eventSeats?.[0]?.eventTable?.seatName ||
                          guest.tableNo ||
                          guest.seatNumber
                          ? "มีที่นั่ง"
                          : "ไม่มีที่นั่ง"}
                      </StatusPill>
                    </Td>
                    {showCheckInColumn && (
                      <Td>
                        <CheckInStatus>
                          {guest.checkInStatus === "confirmed" ||
                            guest.checkInStatus === "checked_in" ||
                            guest.checkInStatus === "checked-in" ||
                            guest.checkInStatus === "completed" ? (
                            <CheckInPill $checked={true}>
                              Success
                            </CheckInPill>
                          ) : (
                            <CheckInButton
                              type="button"
                              onClick={() => {
                                if (guest.id && onCheckIn) {
                                  onCheckIn(guest.id);
                                }
                              }}
                              disabled={!guest.id || !onCheckIn}
                            >
                              Check In
                            </CheckInButton>
                          )}
                        </CheckInStatus>
                      </Td>
                    )}
                    {showActionColumn && (
                      <Td>
                        <ActionButtons>
                          <EditButton
                            type="button"
                            onClick={() => {
                              if (onEditGuest) {
                                onEditGuest(guest);
                              } else {
                                console.warn(
                                  "onEditGuest callback not provided"
                                );
                              }
                            }}
                            title="Edit"
                          >
                            <EditIcon width="24px" height="24px" />
                          </EditButton>
                          <DeleteButton
                            type="button"
                            onClick={() => {
                              if (guest.id && onDeleteGuest) {
                                onDeleteGuest(guest.id);
                              } else {
                                console.warn(
                                  "Guest ID not found or onDeleteGuest callback not provided"
                                );
                              }
                            }}
                            title="Delete"
                          >
                            <DeleteIcon width={24} height={24} />
                          </DeleteButton>
                        </ActionButtons>
                      </Td>
                    )}
                  </Tr>
                );
              })
            ) : (
              <Tr>
                <Td colSpan={12} $align="center">
                  <EmptyState
                    icon={
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={640}
                        height={640}
                        viewBox="0 0 640 640"
                      >
                        <path
                          fill="#a8a8a8"
                          d="M136.4 192c0-66.3 53.7-120 120-120s120 53.7 120 120s-53.7 120-120 120s-120-53.7-120-120m-88 354.3c0-98.5 79.8-178.3 178.3-178.3h59.4c98.5 0 178.3 79.8 178.3 178.3c0 16.4-13.3 29.7-29.7 29.7H78.1c-16.4 0-29.7-13.3-29.7-29.7m563.9-358.2c9.4 9.4 9.4 24.6 0 33.9l-33.9 33.9l33.9 33.9c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-33.9-33.9l-33.9 33.9c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l33.9-33.9l-33.9-33.9c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l33.9 33.9l33.9-33.9c9.4-9.4 24.6-9.4 33.9 0"
                        ></path>
                      </svg>
                    }
                    title={"ไม่มีรายชื่อผู้ร่วมงาน"}
                    // description={"กรุณาเพิ่มรายชื่อผู้ร่วมงาน"}
                    actionLabel={onAddNew ? "เพิ่มรายชื่อแขก" : undefined}
                    onAction={onAddNew}
                  />
                </Td>
              </Tr>
            )}
          </TableBody>
        </GuestTable>
      )}

      {/* Pagination */}
      {filteredGuests.length > 0 && (
        <PaginationContainer>
          <PaginationInfo>
            แสดง {startIndex + 1} - {Math.min(endIndex, filteredGuests.length)}{" "}
            จาก {filteredGuests.length} รายการ
          </PaginationInfo>
          <PaginationControls>
            <ItemsPerPageSelect
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
            >
              <option value={5}>5 รายการ/หน้า</option>
              <option value={10}>10 รายการ/หน้า</option>
              <option value={20}>20 รายการ/หน้า</option>
              <option value={50}>50 รายการ/หน้า</option>
            </ItemsPerPageSelect>
            <PaginationButtons>
              <PaginationButton
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                ก่อนหน้า
              </PaginationButton>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => {
                  // Show first page, last page, current page, and pages around current
                  if (
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                  ) {
                    return (
                      <PaginationButton
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        $active={currentPage === pageNum}
                      >
                        {pageNum}
                      </PaginationButton>
                    );
                  } else if (
                    pageNum === currentPage - 2 ||
                    pageNum === currentPage + 2
                  ) {
                    return (
                      <PaginationEllipsis key={pageNum}>...</PaginationEllipsis>
                    );
                  }
                  return null;
                }
              )}
              <PaginationButton
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                ถัดไป
              </PaginationButton>
            </PaginationButtons>
          </PaginationControls>
        </PaginationContainer>
      )}
    </Card>
  );
}


export default GuestListComponent;
