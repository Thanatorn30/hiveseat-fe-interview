"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  GhostButton,
  PrimaryButton,
  GuestTable,
  Th,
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
} from "./GuestListComponent.styles";
import ImportExcelModal from "./ImportExcelModal";
import CreateGroupModal from "./CreateGroupModal";
import BulkGroupAssignModal from "./BulkGroupAssignModal";
import EditIcon from "../common/EditIcon";
import DeleteIcon from "../common/DeleteIcon";
import { allGuestGroup } from "@/services/api/module/guestGroup";
import {
  exportGuestList,
  deleteBulkGuestList,
  updateBulkGuestList,
  updateBulkGuestGroup,
} from "@/services/api/module/guestList";
import EmptyState from "@/components/EmptyState";
import LoadingState from "@/components/LoadingState";
import { usePathname } from "next/navigation";
import { useGuestPool } from "@/hooks/useGuestPool";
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
  const [isExporting, setIsExporting] = useState(false);
  const [selectedGuests, setSelectedGuests] = useState(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [isMoreActionsOpen, setIsMoreActionsOpen] = useState(false);
  const [openBulkGroupAssign, setOpenBulkGroupAssign] = useState(false);
  const [sortColumn, setSortColumn] = useState(null); // "assignedStatus" | "checkInStatus" | null
  const [sortDirection, setSortDirection] = useState("asc"); // "asc" | "desc"
  const { handleFetchSeatById } = useGuestPool(eventId);

  const pathName = usePathname();
  const pageName = pathName.split("/")[1];

  const filteredGuests = useMemo(() => {
    const term = search.trim().toLowerCase();

    return (guestData || []).filter((g) => {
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

      // Search filter
      if (!term) return true;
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
  }, [guestData, search, selectedFilters]);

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

  // Filter options structure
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

    // Add guest groups if available
    if (groups && groups.length > 0) {
      options.push({
        section: "guestGroup",
        title: "ประเภทแขก",
        type: "checkbox", // single selection per group (ใช้ checkbox แต่เลือกได้ทีละ 1)
        items: groups.map((group) => ({
          value: group.id,
          label: group.name || group.groupName || "-",
        })),
      });
    }

    return options;
  }, [groups]);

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

  // Calculate pagination
  const totalPages = Math.ceil(sortedGuests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedGuests = useMemo(() => {
    return sortedGuests.slice(startIndex, endIndex);
  }, [sortedGuests, startIndex, endIndex]);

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
    setGroups((prev) => [...prev, newGroup]);
  };

  const handleEditGroup = (id, newName) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.id === id ? { ...group, name: newName } : group
      )
    );
  };

  const handleDeleteGroup = (id) => {
    setGroups((prev) => prev.filter((group) => group.id !== id));
  };

  // const fetchGuestGroups = async (eventId) => {
  //   const response = await allGuestGroup(eventId);
  //   if (response.message === "success") {
  //     setGroups(response?.data || []);
  //   } else {
  //     alert("Failed to fetch guest groups");
  //   }
  // };

  useEffect(() => {
    if (pageName !== "check-in") {
      handleFetchSeatById(eventId);
      // fetchGuestGroups(eventId);
    }
  }, []);

  const columnCount = useMemo(() => {
    let count = 6; // ลำดับ, ชื่อ, จำนวน, เลขโต๊ะ, หมายเหตุ, สถานะการจัดที่นั่ง
    if (showCheckbox) count += 1;
    if (groups && groups.length > 0) count += 1;
    if (showCheckInColumn) count += 1;
    if (showActionColumn) count += 1;
    return count;
  }, [showCheckbox, groups, showCheckInColumn, showActionColumn]);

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
      alert("ไม่สามารถดาวน์โหลดไฟล์ template ได้");
    }
  };

  // Handle export guest list
  const handleExportGuestList = async () => {
    if (!eventId) {
      alert("กรุณาระบุ Event ID สำหรับการส่งออก Excel");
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
      alert("กรุณาเลือกแขกที่ต้องการจัดกลุ่ม");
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
      } else {
        throw new Error("ไม่สามารถจัดกลุ่มผู้ร่วมงานได้");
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

  const performBulkDelete = async () => {
    setIsDeleting(true);
    try {
      // สร้าง payload เป็น array ของ guest ids
      const payload = Array.from(selectedGuests);

      const response = await deleteBulkGuestList(payload);

      if (response && response.message === "success") {
        const results = response.data || [];
        const successCount = results.filter((r) => r.success === true).length;
        const failCount = results.length - successCount;

        if (successCount > 0) {
          // Clear selected guests
          setSelectedGuests(new Set());

          // Call onBulkDelete callback to refresh data
          if (onBulkDelete) {
            onBulkDelete();
          }

          if (failCount > 0) {
            if (onNotify) {
              onNotify({
                type: "error",
                title: "ลบบางรายการไม่สำเร็จ",
                description: `ลบสำเร็จ ${successCount} รายการ แต่มี ${failCount} รายการที่ลบไม่สำเร็จ`,
              });
            } else {
              onNotify({
                type: "info",
                title: "ลบสำเร็จ",
                description: `ลบสำเร็จ ${successCount} รายการ แต่มี ${failCount} รายการที่ลบไม่สำเร็จ`,
              });
            }
          } else {
            if (onNotify) {
              onNotify({
                type: "info",
                title: "ลบสำเร็จ",
                description: `ลบสำเร็จ ${successCount} รายการ`,
              });
            } else {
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
          } else {
            onNotify({
              type: "error",
              title: "ลบไม่สำเร็จ",
              description: "ไไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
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
        } else {
          onNotify({
            type: "error",
            title: "ลบไม่สำเร็จ",
            description: "ไไม่สามารถลบข้อมูลได้ กรุณาลองใหม่อีกครั้ง",
          });
        }
      }
    } catch (error) {
      console.error("Bulk delete failed:", error);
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
            />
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
                <span>กรอง</span>
                {activeFilterCount > 0 && (
                  <FilterButtonBadge>{activeFilterCount}</FilterButtonBadge>
                )}
              </FilterButton>
              {isFilterMenuOpen && (
                <>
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
                </>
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
                <>
                  <GhostButton
                    type="button"
                    onClick={() => setOpenBulkGroupAssign(true)}
                    disabled={isDeleting}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      border: "1px solid #e5e7eb",
                      background: "#ffffff",
                      color: "#374151",
                      fontSize: "12px",
                      fontWeight: "500",
                      cursor: isDeleting ? "not-allowed" : "pointer",
                    }}
                  >
                    จัดกลุ่มผู้ร่วมงาน ({selectedGuests.size})
                  </GhostButton>
                  <DeleteButton
                    type="button"
                    onClick={handleBulkDelete}
                    disabled={isDeleting}
                    style={{
                      padding: "7px 14px",
                      borderRadius: "999px",
                      border: "none",
                      background: "#dc2626",
                      color: "#ffffff",
                      fontSize: "12px",
                      fontWeight: "500",
                      cursor: isDeleting ? "not-allowed" : "pointer",
                      opacity: isDeleting ? 0.6 : 1,
                    }}
                  >
                    {isDeleting
                      ? `กำลังลบ ${selectedGuests.size} รายการ...`
                      : `ลบทั้งหมด (${selectedGuests.size})`}
                  </DeleteButton>
                </>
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
                      {/* <DropdownHeader>Bulk Actions</DropdownHeader> */}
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
                      <DropdownItem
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
                      </DropdownItem>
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
        onSave={(rows) => {
          if (onImportExcel) {
            onImportExcel(rows);
          }
        }}
      />

      <BulkGroupAssignModal
        open={openBulkGroupAssign}
        onClose={() => setOpenBulkGroupAssign(false)}
        selectedGuestIds={Array.from(selectedGuests)}
        onAssign={handleBulkGroupAssign}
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
          <thead>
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
              <Th>เลขโต๊ะ</Th>
              <Th $align="left">หมายเหตุ</Th>
              {groups && groups.length > 0 && <Th>ประเภทแขก</Th>}
              <Th
                style={{ cursor: "pointer", userSelect: "none" }}
                onClick={() => handleSort("assignedStatus")}
              >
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
              </Th>
              {showCheckInColumn && (
                <Th
                  style={{ cursor: "pointer", userSelect: "none" }}
                  onClick={() => handleSort("checkInStatus")}
                >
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
                </Th>
              )}
              {showActionColumn && <Th>จัดการผู้เข้าร่วม</Th>}
            </tr>
          </thead>
          <tbody>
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
                              Checked In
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
                <Td colSpan={columnCount} $align="center">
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
          </tbody>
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
