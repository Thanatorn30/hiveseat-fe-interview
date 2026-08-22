



"use client";

import { useGuestPool } from "@/hooks/useGuestPool";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useGesture } from "@use-gesture/react";
import { useParams, useRouter } from "next/navigation";
import TableAssignmentModal from "./TableAssignmentModal";
import QRCodeModal from "../modal/QRCodeModal";
import {
  PreviewCard,
  PreviewHeader,
  ButtonGroup,
  PreviewTitle,
  PreviewCaption,
  CaptionContainer,
  CaptionRow,
  PreviewBody,
  StageArea,
  StageTablesWrapper,
  StageButton,
  LayoutScrollArea,
  TablesGrid,
  RowBreak,
  TablesRow,
  TableColumn,
  TableCell,
  LongTablesContainer,
  LongTablesRow,
  LongTable,
  LongTableSeatsGroup,
  LongTableSymbol,
  LongTableSeat,
  CenterStageContainer,
  CenterStageSide,
  CenterStageArea,
  PreviewFooter,
  FooterStat,
  FooterLabel,
  FooterValue,
  NormalButton,
  PrimaryButton,
  LayoutScrollAreaCenterStage,
  TablesRowCenterStage,
  TableColumnLeft,
  TableColumnRight,
  TitleContainer,
  TitleItem,
  TextItem,
  LogoContainer,
  LogoItem,
  PreviewSubHeader,
  TextRight,
  TableGroupText,
  SearchSection,
  SearchForm,
  SearchInputWrapper,
  SearchIcon,
  SearchClearButton,
  SearchInput,
  SearchButton,
  SearchSuggestions,
  SearchSuggestionItem,
  SearchSuggestionMeta,
  ResultContainer,
  TextResultContainer,
  TextBold,
  TextResultSubtitle,
  TextResultGroup,
  TextResultTable,
  TextResultTableName,
  IconResultContainer,
  SearchError,
  ContainerSearchSection,
  FilterSection,
  FilterLabel,
  FilterSelectWrapper,
  FilterSelect,
  FilterClearButton,
  FilterChevronIcon,
  DummySearchError,
  GroupInfoText,
  ColorDotText,
  ColorDot,
  ColorDotTextLabel,
  RowBreakLongTable,
} from "./TableLayout.styles";
import { DownloadControls, ExportPngBtn } from "./TableLayoutCustom.styles";
import html2canvas from "html2canvas";
import RoundTableIcon from "../events/RoundTableIcon";

// Helper สำหรับแปลงวันที่ให้เป็นรูปแบบ dd.mm.yyyy
const formatDateForDisplay = (dateString) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
      return typeof dateString === "string" ? dateString : "";
    }
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day} / ${month} / ${year}`;
  } catch (error) {
    return typeof dateString === "string" ? dateString : "";
  }
};

// Component สำหรับแสดงจุดสีและข้อความ
const ColorDotTextComponent = ({ text, color }) => {
  if (!text) return null;
  
  return (
    <ColorDotText>
      <ColorDot $color={color} />
      <ColorDotTextLabel>{text}</ColorDotTextLabel>
    </ColorDotText>
  );
};

/**
 * @typedef {Object} SeatDetailData
 * @property {number} totalGuest
 * @property {number} capacityPerSeat
 * @property {number} columns
 * @property {number} [totalTables] - ถ้าไม่ส่งมาจะคำนวณจาก capacityPerSeat
 */

/**
 * @param {{ seatDetailData: SeatDetailData, eventLayoutId?: string, layoutEvent?: Array }} props
 */

function TableLayout({
  seatDetailData,
  eventLayoutId,
  layoutEvent = [],
  imageData = null,
  isFormDirty = false,
  isCheckInFeature = true,
  isPreviewFeature = true,
  isExportFeature = true,
  isImportFeature = true,
  checkIsExpirationDate = null,
  isLongTableCheck = false,
  onInfoModal = null,
}) {
  const router = useRouter();
  const {
    totalGuest = 0,
    capacityPerSeat = 1,
    columns: columnsProp = 5,
    totalTables: totalTablesProp,
    rowBreak: rowBreakEveryProp,
  } = seatDetailData || {};

  const params = useParams();
  const eventId = params.eventId;
  const [isExportingPng, setIsExportingPng] = useState(false);

  // ตรวจสอบว่า package หมดอายุหรือไม่
  const isPackageExpired = useMemo(() => {
    if (!checkIsExpirationDate) return false;
    try {
      const expirationDate = new Date(checkIsExpirationDate);
      const currentDate = new Date();
      // ตั้งเวลาเป็น 00:00:00 เพื่อเปรียบเทียบเฉพาะวันที่
      currentDate.setHours(0, 0, 0, 0);
      expirationDate.setHours(0, 0, 0, 0);
      // ถ้าวันหมดอายุ <= วันปัจจุบัน แสดงว่าหมดอายุแล้ว
      return expirationDate <= currentDate;
    } catch (error) {
      console.error("Error parsing expiration date:", error);
      return false;
    }
  }, [checkIsExpirationDate]);

  // หา layout object จาก eventLayoutId (ซึ่งเป็น id)
  const layout = layoutEvent.find((item) => item.id === eventLayoutId);
  const layoutName = layout?.name || "";
  const layoutValue = layout?.value || eventLayoutId; // fallback ไปที่ eventLayoutId ถ้าไม่เจอ

  const isFrontCenterStage = layoutValue === "front-center-stage";
  const isLongTables = layoutValue === "long-tables";
  const isCenterStage = layoutValue === "center-stage";
  const shouldMatchStageWidth = isFrontCenterStage || isLongTables;

  const safeGuestsPerTable = capacityPerSeat > 0 ? capacityPerSeat : 1;
  const columns = Math.max(Number(columnsProp || 1), 1);

  const totalTables = Math.ceil(totalGuest / safeGuestsPerTable);
  const formattedEventDate = formatDateForDisplay(seatDetailData?.eventDate);

  // const [eventId, setEventId] = useState(null);

  // const fetchEvent = async () => {
  //   try {
  //     const response = await getEventById(eventId);
  //     if (response) {
  //       const eventData = Array.isArray(response.data)
  //         ? response.data[0] || {}
  //         : response.data || response;
  //       if (eventData.id) {
  //         setEventId(eventData.id);
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error fetching event", error);
  //   }
  // };

  const {
    guests,
    guestGroups,
    eventTables,
    handleFetchGuestListById,
    handleFetchGuestGroup,
    handleFetchEventTables,
  } = useGuestPool(eventId);

  useEffect(() => {
    if (eventId) {
      handleFetchGuestListById(eventId);
      handleFetchGuestGroup(eventId);
      handleFetchEventTables(eventId);
    }
  }, [
    eventId,
    handleFetchGuestListById,
    handleFetchGuestGroup,
    handleFetchEventTables,
  ]);

  // ใช้ค่าจาก seatDetailData เป็นหลัก เพื่อให้ TableLayout อัปเดตทันทีเมื่อมีการเปลี่ยนแปลง
  // เมื่อ seatDetailData มีการเปลี่ยนแปลง (totalGuest หรือ capacityPerSeat เปลี่ยน)
  // ให้คำนวณจาก seatDetailData แทนการใช้ eventTables จาก API
  const tables = useMemo(() => {
    // คำนวณจำนวนโต๊ะจาก seatDetailData
    const calculatedTotalTables = Math.ceil(totalGuest / safeGuestsPerTable);

    // ตรวจสอบว่า seatDetailData มีการเปลี่ยนแปลงหรือไม่
    // โดยเปรียบเทียบ calculatedTotalTables กับ eventTables.length
    // หรือถ้า eventTables ยังไม่มีข้อมูล
    const seatDetailDataChanged =
      calculatedTotalTables > 0 &&
      (!eventTables ||
        eventTables.length === 0 ||
        calculatedTotalTables !== eventTables.length);

    if (seatDetailDataChanged) {
      // ใช้ค่าจาก seatDetailData (คำนวณจาก totalGuest และ capacityPerSeat)
      // สร้าง tables array ใหม่ตามจำนวนที่คำนวณได้
      return Array.from({ length: calculatedTotalTables }, (_, i) => ({
        seatName: String(i + 1),
        id: null,
      }));
    }

    // ถ้า seatDetailData ไม่มีการเปลี่ยนแปลง ให้ใช้ eventTables จาก API
    if (eventTables && eventTables.length > 0) {
      // เรียงลำดับตาม seatName และแปลงเป็นตัวเลข
      const sortedTables = [...eventTables].sort((a, b) => {
        const numA = Number(a.seatName) || 0;
        const numB = Number(b.seatName) || 0;
        return numA - numB;
      });
      // คืนค่าเป็น array ของ table objects พร้อม id และ seatName
      return sortedTables;
    }

    // Fallback: ถ้าไม่มี eventTables ให้ใช้ logic เดิม (array ของตัวเลข)
    return Array.from({ length: totalTables }, (_, i) => ({
      seatName: String(i + 1),
      id: null,
    }));
  }, [
    eventTables,
    totalTables,
    totalGuest,
    safeGuestsPerTable,
    seatDetailData,
  ]);

  // จำนวนโต๊ะทั้งหมด (ใช้สำหรับแสดงใน caption)
  // ใช้ค่าจาก seatDetailData เป็นหลัก
  const actualTotalTables = useMemo(() => {
    // คำนวณจำนวนโต๊ะจาก seatDetailData
    const calculatedTotalTables = Math.ceil(totalGuest / safeGuestsPerTable);

    // ตรวจสอบว่า seatDetailData มีการเปลี่ยนแปลงหรือไม่
    const seatDetailDataChanged =
      calculatedTotalTables > 0 &&
      (!eventTables ||
        eventTables.length === 0 ||
        calculatedTotalTables !== eventTables.length);

    if (seatDetailDataChanged) {
      // ใช้ค่าจาก seatDetailData
      return calculatedTotalTables;
    }

    // ถ้า seatDetailData ไม่มีการเปลี่ยนแปลง ให้ใช้ eventTables จาก API
    if (eventTables && eventTables.length > 0) {
      return eventTables.length;
    }

    return totalTables;
  }, [
    eventTables,
    totalTables,
    totalGuest,
    safeGuestsPerTable,
    seatDetailData,
  ]);

  const seatsPerColumnRaw =
    seatDetailData?.seatPerColumn ??
    seatDetailData?.seatPerColumn ??
    seatDetailData?.seatsEachColumn ??
    safeGuestsPerTable;
  const seatPerColumn = Math.max(Number(seatsPerColumnRaw) || 1, 1);
  const rowBreakEveryRaw =
    rowBreakEveryProp ??
    seatDetailData?.rowDividerEvery ??
    seatDetailData?.rowGroupSize ??
    seatDetailData?.rowSplitEvery ??
    seatDetailData?.rowGapEvery;
  const rowBreak = Math.max(Math.floor(Number(rowBreakEveryRaw)) || 0, 0) || 0;

  const [activeTable, setActiveTable] = useState(null);
  const [activeTableId, setActiveTableId] = useState(null);
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);
  const previewBodyRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [highlightedTableIds, setHighlightedTableIds] = useState([]);
  const [highlightedTableNames, setHighlightedTableNames] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("");
  const [isFilterSelectOpen, setIsFilterSelectOpen] = useState(false);
  const [showSearchSection, setShowSearchSection] = useState(false);
  const [filterError, setFilterError] = useState("");
  const suggestionContainerRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);
  const suppressNextSuggestionRef = useRef(false);

  const scrollRef = useRef(null);
  const [scrollPos, setScrollPos] = useState(0);

  // Helper functions for search
  const normalizeSearchValue = (value = "") => {
    if (value === null || typeof value === "undefined") return "";
    return String(value).toLowerCase().replace(/\s+/g, "");
  };

  const normalizeLabelValue = (value = "") => {
    if (value === null || typeof value === "undefined") return "";
    return String(value).trim().toLowerCase();
  };

  const buildGuestSearchKey = (guest = {}) => {
    const candidateTexts = [
      guest.name,
      guest.fullName,
      guest.displayName,
      guest.guestName,
      guest.nickname,
      guest.nickName,
      guest.firstName,
      guest.lastName,
    ];

    return normalizeSearchValue(
      candidateTexts
        .filter((text) => typeof text === "string" && text.trim() !== "")
        .join("")
    );
  };

  const guestHasTableAssignment = (guest) => {
    if (!guest) return false;
    const tableName = guest._tableName || "";
    return typeof tableName === "string" && tableName.trim().length > 0;
  };

  // Map guests with table info
  const guestsWithTableInfo = useMemo(() => {
    if (!Array.isArray(guests) || guests.length === 0) return [];

    return guests.map((guest) => {
      const seat = guest.eventSeats?.[0] || null;
      const rawTableId =
        seat?.eventTableId ?? guest.tableNo ?? guest.seatNumber ?? null;
      const tableId =
        rawTableId !== null && typeof rawTableId !== "undefined"
          ? String(rawTableId)
          : null;
      const seatDerivedName =
        seat?.eventTable?.seatName ?? seat?.tableName ?? seat?.seatName ?? "";
      const tableName =
        seatDerivedName || guest.tableNo || guest.seatNumber || "";
      const nameParts = [guest.firstName, guest.lastName]
        .filter(Boolean)
        .join(" ")
        .trim();
      const displayName =
        guest.displayName ??
        guest.name ??
        guest.fullName ??
        guest.guestName ??
        guest.nickname ??
        guest.nickName ??
        nameParts;
      const groupName =
        guest.group ??
        guest.groupName ??
        guest.groupLabel ??
        guest.groupText ??
        guest.category ??
        "";
      const specialNote =
        guest.specialRequest ??
        guest.specialNeeds ??
        guest.specialNote ??
        guest.specialNotes ??
        guest.specialRequirement ??
        guest.special ??
        guest.dietaryNotes ??
        guest.note ??
        "";
      const searchKey = buildGuestSearchKey(guest);

      return {
        ...guest,
        _displayName: displayName || "",
        _groupName: groupName || "",
        _specialRequest: specialNote || "",
        _tableId: tableId,
        _tableName: tableName || "",
        _searchKey: searchKey,
      };
    });
  }, [guests]);

  // Table name mapping
  const tableNameById = useMemo(() => {
    const map = new Map();
    (eventTables || []).forEach((table, index) => {
      if (!table) return;
      const displayName =
        table?.seatName ?? table?.name ?? table?.tableName ?? String(index + 1);
      if (table?.id !== null && typeof table?.id !== "undefined") {
        map.set(String(table.id), displayName);
      }
    });
    return map;
  }, [eventTables]);

  // Update guests with table names from mapping
  const guestsWithTableInfoUpdated = useMemo(() => {
    return guestsWithTableInfo.map((guest) => {
      const tableId = guest._tableId;
      const mapTableName = tableId ? tableNameById.get(tableId) : "";
      const tableName = mapTableName || guest._tableName || "";
      return {
        ...guest,
        _tableName: tableName,
      };
    });
  }, [guestsWithTableInfo, tableNameById]);

  // Highlight logic
  const highlightedTableIdsSet = useMemo(() => {
    return new Set(
      (highlightedTableIds || []).map((id) =>
        id === null || typeof id === "undefined" ? "" : String(id)
      )
    );
  }, [highlightedTableIds]);

  const highlightedTableNamesSet = useMemo(() => {
    return new Set(
      (highlightedTableNames || []).map((name) => normalizeLabelValue(name))
    );
  }, [highlightedTableNames]);

  // Filter highlight logic - highlight tables by guestGroup
  const filteredTableIdsSet = useMemo(() => {
    if (!selectedGroupFilter) return new Set();

    const tableIds = new Set();
    const normalizedFilter = normalizeLabelValue(selectedGroupFilter);

    guestsWithTableInfoUpdated.forEach((guest) => {
      const guestGroupId = guest.guestGroupId || guest.groupId || "";
      const guestGroupName =
        guest.guestGroup?.name ||
        guest.guestGroup?.id ||
        guest.group ||
        guest.groupName ||
        guest._groupName ||
        "";

      // Match by ID or name
      const matchesFilter =
        (guestGroupId &&
          normalizeLabelValue(String(guestGroupId)) === normalizedFilter) ||
        (guestGroupName &&
          normalizeLabelValue(guestGroupName) === normalizedFilter) ||
        String(guestGroupId) === selectedGroupFilter ||
        guestGroupName === selectedGroupFilter;

      if (matchesFilter) {
        if (guest._tableId) {
          tableIds.add(String(guest._tableId));
        }
        if (guest._tableName) {
          tableIds.add(guest._tableName);
        }
      }
    });
    return tableIds;
  }, [selectedGroupFilter, guestsWithTableInfoUpdated]);

  const filteredTableNamesSet = useMemo(() => {
    if (!selectedGroupFilter) return new Set();

    const tableNames = new Set();
    const normalizedFilter = normalizeLabelValue(selectedGroupFilter);

    guestsWithTableInfoUpdated.forEach((guest) => {
      const guestGroupId = guest.guestGroupId || guest.groupId || "";
      const guestGroupName =
        guest.guestGroup?.name ||
        guest.guestGroup?.id ||
        guest.group ||
        guest.groupName ||
        guest._groupName ||
        "";

      // Match by ID or name
      const matchesFilter =
        (guestGroupId &&
          normalizeLabelValue(String(guestGroupId)) === normalizedFilter) ||
        (guestGroupName &&
          normalizeLabelValue(guestGroupName) === normalizedFilter) ||
        String(guestGroupId) === selectedGroupFilter ||
        guestGroupName === selectedGroupFilter;

      if (matchesFilter && guest._tableName) {
        tableNames.add(normalizeLabelValue(guest._tableName));
      }
    });
    return tableNames;
  }, [selectedGroupFilter, guestsWithTableInfoUpdated]);

  const isTableHighlighted = (tableId, tableName) => {
    // Check search highlight only
    const normalizedId =
      tableId === null || typeof tableId === "undefined" ? "" : String(tableId);
    if (normalizedId && highlightedTableIdsSet.has(normalizedId)) {
      return true;
    }
    const normalizedLabel = normalizeLabelValue(tableName);
    if (normalizedLabel && highlightedTableNamesSet.has(normalizedLabel)) {
      return true;
    }

    return false;
  };

  const isTableFilterHighlighted = (tableId, tableName) => {
    if (!selectedGroupFilter) return false;

    const normalizedId =
      tableId === null || typeof tableId === "undefined" ? "" : String(tableId);
    const normalizedLabel = normalizeLabelValue(tableName);

    if (normalizedId && filteredTableIdsSet.has(normalizedId)) {
      return true;
    }
    if (normalizedLabel && filteredTableNamesSet.has(normalizedLabel)) {
      return true;
    }

    return false;
  };

  // คำนวณ available สำหรับแต่ละ table
  const tableAvailableMap = useMemo(() => {
    const map = new Map();

    // สร้าง map ของ table capacity
    const tableCapacityMap = new Map();
    (eventTables || []).forEach((table) => {
      if (!table) return;
      const tableId = table.id !== null && typeof table.id !== "undefined" ? String(table.id) : null;
      const tableName = table.seatName ?? table.name ?? table.tableName ?? "";
      const capacity = table.capacity ?? safeGuestsPerTable;

      if (tableId) {
        map.set(`id:${tableId}`, { capacity, occupied: 0 });
      }
      if (tableName) {
        map.set(`name:${normalizeLabelValue(tableName)}`, { capacity, occupied: 0 });
      }
    });

    // คำนวณ occupied จาก guests
    if (Array.isArray(guests) && guests.length > 0) {
      guests.forEach((guest) => {
        if (!Array.isArray(guest.eventSeats) || guest.eventSeats.length === 0) return;

        const guestCount = Number(guest.count) || 0;

        guest.eventSeats.forEach((seat) => {
          const seatTableId = seat.eventTableId;
          const seatTableName = seat.eventTable?.seatName ?? seat.tableName ?? seat.seatName ?? "";

          if (seatTableId !== null && typeof seatTableId !== "undefined") {
            const key = `id:${String(seatTableId)}`;
            const existing = map.get(key);
            if (existing) {
              map.set(key, { ...existing, occupied: existing.occupied + guestCount });
            } else {
              // ถ้ายังไม่มีใน map ให้สร้างใหม่
              const capacity = seat.eventTable?.capacity ?? safeGuestsPerTable;
              map.set(key, { capacity, occupied: guestCount });
            }
          }

          if (seatTableName) {
            const normalizedName = normalizeLabelValue(seatTableName);
            const key = `name:${normalizedName}`;
            const existing = map.get(key);
            if (existing) {
              map.set(key, { ...existing, occupied: existing.occupied + guestCount });
            } else {
              // ถ้ายังไม่มีใน map ให้สร้างใหม่
              const capacity = seat.eventTable?.capacity ?? safeGuestsPerTable;
              map.set(key, { capacity, occupied: guestCount });
            }
          }
        });
      });
    }

    // คำนวณ available สำหรับแต่ละ table
    const availableMap = new Map();
    map.forEach((value, key) => {
      const available = Math.max(value.capacity - value.occupied, 0);
      availableMap.set(key, available);
    });

    return availableMap;
  }, [guests, eventTables, safeGuestsPerTable]);

  // Helper function เพื่อหา available ของ table
  const getTableAvailable = (tableId, tableName) => {
    if (tableId !== null && typeof tableId !== "undefined") {
      const key = `id:${String(tableId)}`;
      const available = tableAvailableMap.get(key);
      if (available !== undefined) return available;
    }

    if (tableName) {
      const normalizedName = normalizeLabelValue(tableName);
      const key = `name:${normalizedName}`;
      const available = tableAvailableMap.get(key);
      if (available !== undefined) return available;
    }

    // ถ้าไม่เจอ ให้ใช้ capacity เป็น default
    return safeGuestsPerTable;
  };

  // Search suggestions effect
  useEffect(() => {
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }

    const trimmedTerm = searchTerm.trim();

    if (trimmedTerm === "") {
      return;
    }

    if (suppressNextSuggestionRef.current) {
      suppressNextSuggestionRef.current = false;
      return;
    }

    setShowSuggestions(false);

    suggestionTimeoutRef.current = setTimeout(() => {
      const normalizedTerm = normalizeSearchValue(trimmedTerm);

      if (!normalizedTerm) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      const matches = guestsWithTableInfoUpdated
        .filter((guest) => {
          if (!guestHasTableAssignment(guest)) return false;
          const guestSearchKey =
            typeof guest._searchKey === "string" && guest._searchKey.length > 0
              ? guest._searchKey
              : normalizeSearchValue(guest._displayName || guest.name || "");
          return guestSearchKey.includes(normalizedTerm);
        })
        .slice(0, 8);

      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    }, 500);

    return () => {
      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
      }
    };
  }, [searchTerm, guestsWithTableInfoUpdated]);

  // Clear search when term is empty
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      setSuggestions([]);
      setShowSuggestions(false);
      setSearchError("");
    }
  }, [searchTerm]);

  // Click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionContainerRef.current &&
        !suggestionContainerRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search handlers
  const handleSearchSubmit = (event) => {
    event?.preventDefault?.();
    setShowSuggestions(false);
    setSearchError("");
    const normalizedTerm = normalizeSearchValue(searchTerm);

    if (!normalizedTerm) {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      return;
    }

    const matches = guestsWithTableInfoUpdated.filter((guest) => {
      if (!guestHasTableAssignment(guest)) return false;

      const guestSearchKey = normalizeSearchValue(
        guest?._displayName || guest?.guestName || guest?.name || ""
      );
      if (!guestSearchKey) return false;

      return guestSearchKey === normalizedTerm;
    });

    if (matches.length === 0) {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      setSearchError("ไม่พบรายชื่อที่ค้นหาถูกจัดลงโต๊ะ/ที่นั่ง");
      return;
    }

    setSearchResults(matches);
    setSearchError("");

    const tableIds = matches
      .map((guest) => {
        if (guest._tableId === null || typeof guest._tableId === "undefined") {
          return null;
        }
        return String(guest._tableId);
      })
      .filter((id) => Boolean(id));

    const tableNames = matches
      .map((guest) => guest._tableName)
      .filter((name) => typeof name === "string" && name.trim() !== "");

    setHighlightedTableIds(Array.from(new Set(tableIds)));
    setHighlightedTableNames(Array.from(new Set(tableNames)));
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setSuggestions([]);
    setShowSuggestions(false);
    setSearchResults([]);
    setHighlightedTableIds([]);
    setHighlightedTableNames([]);
    setSearchError("");
  };

  const handleSuggestionSelect = (guest) => {
    if (!guest) return;
    suppressNextSuggestionRef.current = true;
    const displayName = guest._displayName || guest.name || "";
    setSearchTerm(displayName);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  // Get unique guest groups from guests
  const uniqueGuestGroups = useMemo(() => {
    const groupMap = new Map();

    guestsWithTableInfoUpdated.forEach((guest) => {
      const groupId = guest.guestGroupId || guest.groupId || "";
      const groupName =
        guest.guestGroup?.name ||
        guest.guestGroup?.id ||
        guest.group ||
        guest.groupName ||
        guest._groupName ||
        "";

      if (groupId || groupName) {
        const key = groupId || groupName;
        if (!groupMap.has(key)) {
          groupMap.set(key, {
            id: groupId,
            name: groupName || groupId,
          });
        }
      }
    });

    // Also include groups from guestGroups prop
    if (Array.isArray(guestGroups) && guestGroups.length > 0) {
      guestGroups.forEach((group) => {
        const groupId = group.id || "";
        const groupName = group.name || group.id || "";
        if (groupId || groupName) {
          const key = groupId || groupName;
          if (!groupMap.has(key)) {
            groupMap.set(key, {
              id: groupId,
              name: groupName || groupId,
            });
          }
        }
      });
    }

    return Array.from(groupMap.values()).sort((a, b) => {
      const nameA = (a.name || "").toLowerCase();
      const nameB = (b.name || "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [guestsWithTableInfoUpdated, guestGroups]);

  const handleGroupFilterChange = (event) => {
    const value = event.target.value;
    setSelectedGroupFilter(value);
    setIsFilterSelectOpen(false);
  };

  const handleClearGroupFilter = (event) => {
    event?.stopPropagation?.();
    setSelectedGroupFilter("");
    setIsFilterSelectOpen(false);
  };

  const handleFilterSelectFocus = () => {
    setIsFilterSelectOpen(true);
  };

  const handleFilterSelectBlur = () => {
    // Delay to allow click on clear button to work
    setTimeout(() => {
      setIsFilterSelectOpen(false);
    }, 200);
  };

  // Check if filter has results
  useEffect(() => {
    if (!selectedGroupFilter) {
      setFilterError("");
      return;
    }

    // Check if there are any tables highlighted by filter
    const hasFilteredTables =
      filteredTableIdsSet.size > 0 || filteredTableNamesSet.size > 0;

    if (!hasFilteredTables) {
      setFilterError("ไม่มีกลุ่มนี้ถูกจัดลงโต๊ะ/ที่นั่ง");
    } else {
      setFilterError("");
    }
  }, [selectedGroupFilter, filteredTableIdsSet, filteredTableNamesSet]);

  useEffect(() => {
    const element = scrollRef.current;

    if (!element) return;

    const handleScroll = (e) => {
      if (e.currentTarget.scrollLeft) {
        setScrollPos(e.currentTarget.scrollLeft);
      } else {
        setScrollPos(e.currentTarget.scrollRight);
      }
    };

    element.addEventListener("scroll", handleScroll);

    return () => {
      element.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ตรวจสอบว่าเป็น touch device หรือไม่
  const isTouchDevice =
    typeof window !== "undefined" &&
    (window.matchMedia?.("(pointer: coarse)").matches ||
      "ontouchstart" in window);

  useGesture(
    {
      onDrag: ({ delta: [dx, dy], event }) => {
        // ไม่ใช้ drag gesture บน touch devices เพื่อให้ native scroll ทำงานได้
        if (isTouchDevice) return;

        const container = previewBodyRef.current;
        if (!container) return;
        event.preventDefault();
        container.scrollLeft -= dx;
        container.scrollTop -= dy;
      },
    },
    {
      target: previewBodyRef,
      eventOptions: { passive: false },
      enabled: !isTouchDevice, // ปิดการใช้งานบน touch devices
    }
  );

  const shouldAutoCenterLayout = shouldMatchStageWidth || isCenterStage;

  useLayoutEffect(() => {
    if (!shouldAutoCenterLayout) return;

    const element = scrollRef.current;

    if (!element) return;

    const rafId = requestAnimationFrame(() => {
      const maxScrollable = element.scrollWidth - element.clientWidth;

      if (maxScrollable <= 0) return;

      element.scrollLeft = maxScrollable / 2;
    });

    return () => cancelAnimationFrame(rafId);
  }, [
    shouldAutoCenterLayout,
    tables.length,
    columns,
    seatPerColumn,
    isCenterStage,
  ]);

  const capacity = safeGuestsPerTable;

  const tablesByRow = useMemo(() => {
    if (columns <= 0 || seatPerColumn <= 0) {
      return [];
    }

    const perRow = columns * seatPerColumn;
    if (perRow <= 0) return [];

    const rows = [];
    for (let i = 0; i < tables.length; i += perRow) {
      const rowSlice = tables.slice(i, i + perRow);
      const columnChunks = [];
      for (let col = 0; col < columns; col++) {
        const start = col * seatPerColumn;
        columnChunks.push(rowSlice.slice(start, start + seatPerColumn));
      }
      rows.push(columnChunks);
    }

    return rows;
  }, [tables, columns, seatPerColumn]);

  // Calculate long-tables layout
  const longTablesData = useMemo(() => {
    if (!isLongTables || columns <= 0 || seatPerColumn <= 0) {
      return [];
    }

    // แต่ละ long-table จะมี seats ตาม seatPerColumn
    // จำนวน long-tables ต่อแถว = columns
    // สร้างหลายแถวถ้าจำเป็น
    const longTables = [];
    let tableIndex = 0;
    const seatsPerRow = columns * seatPerColumn;

    while (tableIndex < tables.length) {
      for (
        let colIndex = 0;
        colIndex < columns && tableIndex < tables.length;
        colIndex++
      ) {
        const seats = [];
        for (
          let seatIndex = 0;
          seatIndex < seatPerColumn && tableIndex < tables.length;
          seatIndex++
        ) {
          seats.push(tables[tableIndex]);
          tableIndex++;
        }
        if (seats.length > 0) {
          longTables.push(seats);
        }
      }
    }

    return longTables;
  }, [isLongTables, columns, seatPerColumn, tables]);

  // Calculate center-stage layout: แบ่งโต๊ะเป็น 2 ฝั่ง (ซ้ายและขวา)
  const centerStageData = useMemo(() => {
    if (!isCenterStage || seatPerColumn <= 0) {
      return { leftSide: [], rightSide: [] };
    }

    const chunkSideIntoRows = (sideTables = []) => {
      const rows = [];
      for (let i = 0; i < sideTables.length; i += seatPerColumn) {
        const rowSlice = sideTables.slice(i, i + seatPerColumn);
        if (rowSlice.length > 0) {
          // เก็บไว้เป็น single column ภายในแถว เพื่อให้ renderer ปัจจุบันยังใช้งานได้
          rows.push([rowSlice]);
        }
      }
      return rows;
    };

    const midPoint = Math.ceil(tables.length / 2);
    const leftTables = tables.slice(0, midPoint);
    const rightTables = tables.slice(midPoint);

    return {
      leftSide: chunkSideIntoRows(leftTables),
      rightSide: chunkSideIntoRows(rightTables),
    };
  }, [isCenterStage, tables, seatPerColumn]);

  const handleOpenTable = (tableNo, tableId = null) => {
    // ป้องกันการเปิด modal เมื่อ formik.dirty = true
    if (isFormDirty || !eventId) {
      return;
    }
    setActiveTable(tableNo);
    setActiveTableId(tableId);
  };

  const handleCloseModal = () => {
    setActiveTable(null);
    setActiveTableId(null);
  };

  const handleExportToPng = useCallback(async () => {
    const el = scrollRef.current;
    if (!el) return;
    setIsExportingPng(true);
    try {
      // รอให้ React render สถานะ isExportingPng ก่อน เพื่อปิด highlight / isFull ใน DOM
      await new Promise((resolve) => setTimeout(resolve, 50));
      const exportWidth = Math.ceil(el.scrollWidth || el.offsetWidth || el.getBoundingClientRect().width || 0);
      const exportHeight = Math.ceil(el.scrollHeight || el.offsetHeight || el.getBoundingClientRect().height || 0);
      if (!exportWidth || !exportHeight) {
        throw new Error("ไม่พบขนาด layout สำหรับ export");
      }
      const MAX_EXPORT_DIMENSION = 12000;
      const MAX_EXPORT_PIXELS = 60_000_000;
      const dimensionScaleLimit = Math.min(MAX_EXPORT_DIMENSION / exportWidth, MAX_EXPORT_DIMENSION / exportHeight);
      const areaScaleLimit = Math.sqrt(MAX_EXPORT_PIXELS / (exportWidth * exportHeight));
      const safeScale = Math.max(1, Math.min(2, dimensionScaleLimit, areaScaleLimit));
      const canvas = await html2canvas(el, {
        backgroundColor: null,
        scale: safeScale,
        width: exportWidth,
        height: exportHeight,
        windowWidth: Math.max(document.documentElement.clientWidth, exportWidth),
        windowHeight: Math.max(document.documentElement.clientHeight, exportHeight),
        useCORS: true,
        allowTaint: true,
        logging: false,
        ignoreElements: (node) => node?.getAttribute?.("data-export-ignore") === "true",
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `seating-layout-${eventId || "export"}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      if (typeof onInfoModal === "function") {
        onInfoModal({ title: "บันทึก PNG สำเร็จ", description: "นำไฟล์ไปใส่ใน Canva ได้เลย", type: "success" });
      }
    } catch (err) {
      console.error("TableLayout export to PNG", err);
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: "บันทึก PNG ไม่สำเร็จ",
          description: err?.message || "ไม่สามารถ export ได้",
          type: "error",
        });
      }
    } finally {
      setIsExportingPng(false);
    }
  }, [eventId, onInfoModal]);

  const stageAreaNode = (
    <StageArea
      $isFrontCenterStage={isFrontCenterStage || isLongTables}
      $matchTablesWidth={shouldMatchStageWidth}
    >
      <StageButton
        type="button"
        $isFrontCenterStage={isFrontCenterStage || isLongTables}
      >
        STAGE
      </StageButton>
    </StageArea>
  );

  const tablesLayout = isLongTables ? (
    <LongTablesContainer>
      {Array.from(
        { length: Math.ceil(longTablesData.length / columns) },
        (_, rowIndex) => {
          const startIndex = rowIndex * columns;
          const rowTables = longTablesData.slice(
            startIndex,
            startIndex + columns
          );

          const totalRows = Math.ceil(longTablesData.length / columns);
          const shouldInsertBreak =
            rowBreak > 0 &&
            (rowIndex + 1) % rowBreak === 0 &&
            rowIndex < totalRows - 1;

          return (
            <React.Fragment key={`long-row-group-${rowIndex}`}>
              <LongTablesRow
                key={`long-tables-row-${rowIndex}`}
                $columns={columns}
              >
                {rowTables.map((tableSeats, tableIndex) => {
                  const midPoint = Math.ceil(tableSeats.length / 2);
                  const leftSeats = tableSeats.slice(0, midPoint);
                  const rightSeats = tableSeats.slice(midPoint);

                  return (
                    <LongTable key={`long-table-${startIndex + tableIndex}`}>
                      <LongTableSeatsGroup>
                        {leftSeats.map((table, seatIndex) => {
                          const tableNum =
                            typeof table === "object" ? table.seatName : table;
                          const tableId =
                            typeof table === "object" ? table.id : null;
                          return (
                              <LongTableSeat
                              key={
                                tableId ||
                                `long-left-${startIndex + tableIndex
                                }-${seatIndex}-${tableNum}`
                              }
                              type="button"
                              onClick={() => handleOpenTable(tableNum, tableId)}
                              $isHighlighted={
                                !isExportingPng &&
                                isTableHighlighted(tableId, tableNum)
                              }
                              $isFilterHighlighted={
                                !isExportingPng &&
                                isTableFilterHighlighted(tableId, tableNum)
                              }
                              $isFull={ !isExportingPng && getTableAvailable(tableId, tableNum) === 0}
                            >
                              {tableNum}
                            </LongTableSeat>
                          );
                        })}
                      </LongTableSeatsGroup>
                      <LongTableSymbol />
                      <LongTableSeatsGroup>
                        {rightSeats.map((table, seatIndex) => {
                          const tableNum =
                            typeof table === "object" ? table.seatName : table;
                          const tableId =
                            typeof table === "object" ? table.id : null;
                          return (
                            <LongTableSeat
                              key={
                                tableId ||
                                `long-right-${startIndex + tableIndex
                                }-${seatIndex}-${tableNum}`
                              }
                              type="button"
                              onClick={() => handleOpenTable(tableNum, tableId)}
                              $isHighlighted={
                                !isExportingPng &&
                                isTableHighlighted(tableId, tableNum)
                              }
                              $isFilterHighlighted={
                                !isExportingPng &&
                                isTableFilterHighlighted(tableId, tableNum)
                              }
                              $isFull={ !isExportingPng && getTableAvailable(tableId, tableNum) === 0}
                            >
                              {tableNum}
                            </LongTableSeat>
                          );
                        })}
                      </LongTableSeatsGroup>
                    </LongTable>
                  );
                })}
              </LongTablesRow>
              {shouldInsertBreak ? <RowBreakLongTable aria-hidden="true" /> : null}
            </React.Fragment>
          );
        }
      )}
    </LongTablesContainer>
  ) : (
    <TablesGrid $isFrontCenterStage={isFrontCenterStage}>
      {tablesByRow.map((rowColumns, rowIndex) => {
        const shouldInsertBreak =
          rowBreak > 0 &&
          (rowIndex + 1) % rowBreak === 0 &&
          rowIndex < tablesByRow.length - 1;

        return (
          <React.Fragment key={`row-group-${rowIndex}`}>
            <TablesRow
              $columns={columns}
              $isFrontCenterStage={isFrontCenterStage}
            >
              {rowColumns.map((columnSeats, columnIndex) => (
                <TableColumn key={`col-${rowIndex}-${columnIndex}`}>
                  {columnSeats.map((table, seatIndex) => {
                    const tableNum =
                      typeof table === "object" ? table.seatName : table;
                    const tableId = typeof table === "object" ? table.id : null;
                    return (
                      <RoundTableIcon
                        width={60}
                        height={60}
                        textSize={50}
                        key={
                          tableId ||
                          `table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                        }
                        centerText={tableNum}
                        onClick={() => handleOpenTable(tableNum, tableId)}
                        $isHighlighted={
                          !isExportingPng &&
                          isTableHighlighted(tableId, tableNum)
                        }
                        $isFilterHighlighted={
                          !isExportingPng &&
                          isTableFilterHighlighted(tableId, tableNum)
                        }
                        $isFull={ !isExportingPng && getTableAvailable(tableId, tableNum) === 0}
                      />
                    );
                  })}
                </TableColumn>
              ))}
            </TablesRow>
            {shouldInsertBreak ? <RowBreak aria-hidden="true" /> : null}
          </React.Fragment>
        );
      })}
    </TablesGrid>
  );

  return (
    <PreviewCard>
      <PreviewHeader>
        <ButtonGroup>
          {/* add guest */}

          <PrimaryButton
            disabled={!eventId || isPackageExpired}
            onClick={() => router.push(`/guest-pool/${eventId}`)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={32}
              height={32}
              viewBox="0 0 24 24"
            >
              <g fill="none">
                <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                <path
                  fill="#007fff"
                  d="M16 14a5 5 0 0 1 5 5v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1a5 5 0 0 1 5-5zm4-6a1 1 0 0 1 1 1v1h1a1 1 0 1 1 0 2h-1v1a1 1 0 1 1-2 0v-1h-1a1 1 0 1 1 0-2h1V9a1 1 0 0 1 1-1m-8-6a5 5 0 1 1 0 10a5 5 0 0 1 0-10"
                ></path>
              </g>
            </svg>
            เพิ่มรายชื่อ
          </PrimaryButton>

          {/* check in */}
          {isCheckInFeature && (
            <PrimaryButton
              disabled={!eventId || isPackageExpired}
              onClick={() => router.push(`/check-in/${eventId}`)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={32}
                height={32}
                viewBox="0 0 16 16"
              >
                <path
                  fill="#007fff"
                  fillRule="evenodd"
                  d="M5.28 2.22a.75.75 0 0 1 0 1.06l-2 2a.75.75 0 0 1-1.06 0l-1-1a.75.75 0 0 1 1.06-1.06l.47.47l1.47-1.47a.75.75 0 0 1 1.06 0M6.5 3.75c0 .414.336.75.75.75h7a.75.75 0 0 0 0-1.5h-7a.75.75 0 0 0-.75.75m.75 3.5a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5zm-1.97.03a.75.75 0 0 0-1.06-1.06L2.75 7.69l-.47-.47a.75.75 0 0 0-1.06 1.06l1 1a.75.75 0 0 0 1.06 0zm0 3.19a.75.75 0 0 1 0 1.06l-2 2a.75.75 0 0 1-1.06 0l-1-1a.75.75 0 1 1 1.06-1.06l.47.47l1.47-1.47a.75.75 0 0 1 1.06 0m1.97 1.03a.75.75 0 0 0 0 1.5h7a.75.75 0 0 0 0-1.5z"
                  clipRule="evenodd"
                ></path>
              </svg>
              เช็คชื่อ
            </PrimaryButton>
          )}

          {/* search */}
          <PrimaryButton
            type="button"
            disabled={!eventId || isPackageExpired}
            $isActive={showSearchSection}
            onClick={() => {
              if (showSearchSection) {
                // เมื่อปิด ให้ clear state ทั้งหมด
                setSearchTerm("");
                setSearchResults([]);
                setHighlightedTableIds([]);
                setHighlightedTableNames([]);
                setSearchError("");
                setSelectedGroupFilter("");
                setSuggestions([]);
                setShowSuggestions(false);
                setIsFilterSelectOpen(false);
                setFilterError("");
              }
              setShowSearchSection(!showSearchSection);
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={32}
              height={32}
              viewBox="0 0 24 24"
            >
              <path
                fill="none"
                stroke="#007fff"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="m21 21l-4.343-4.343m0 0A8 8 0 1 0 5.343 5.343a8 8 0 0 0 11.314 11.314"
              ></path>
            </svg>
            ค้นหา
          </PrimaryButton>

          {/* generate qr code */}
          {isPreviewFeature && (
            <PrimaryButton
              type="button"
              disabled={!eventId || isPackageExpired}
              onClick={() => setIsQRCodeModalOpen(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={32}
                height={32}
                viewBox="0 0 24 24"
              >
                <path
                  fill="none"
                  stroke="#007fff"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm3 12v.01M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1zM7 7v.01M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm13-8v.01M14 14h3m3 0v.01M14 14v3m0 3h3m0-3h3m0 0v3"
                ></path>
              </svg>
              ดูผังงาน
            </PrimaryButton>
          )}
        </ButtonGroup>
      </PreviewHeader>

      {/* Title Detail */}
      <TitleContainer>
        {imageData && (
          <LogoContainer>
            <LogoItem src={imageData} alt="Logo" />
          </LogoContainer>
        )}
        {seatDetailData?.eventName && (
          <TitleItem>{seatDetailData?.eventName ?? "ชื่องาน"}</TitleItem>
        )}
        {formattedEventDate && (
          <TextItem>{`วันที่  ${formattedEventDate || "Day / Month / Year"
            }`}</TextItem>
        )}
        {seatDetailData?.location && (
          <TextItem>{`${seatDetailData?.location
            ? "สถานที่: " + seatDetailData?.location
            : "สถานที่"
            }`}</TextItem>
        )}
        <PreviewSubHeader>
          <CaptionContainer>
            <CaptionRow>
              <PreviewCaption>
                {isLongTables ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={32}
                    height={32}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#007fff"
                      d="M5 21q-.425 0-.712-.288T4 20v-3q0-.825.588-1.412T6 15h12q.825 0 1.413.588T20 17v3q0 .425-.288.713T19 21t-.712-.288T18 20v-3H6v3q0 .425-.288.713T5 21m-.5-7q-.625 0-1.062-.437T3 12.5t.438-1.062T4.5 11t1.063.438T6 12.5t-.437 1.063T4.5 14M7 14V5q0-.825.588-1.412T9 3h6q.825 0 1.413.588T17 5v9zm12.5 0q-.625 0-1.062-.437T18 12.5t.438-1.062T19.5 11t1.063.438T21 12.5t-.437 1.063T19.5 14"
                    ></path>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={32}
                    height={32}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#007fff"
                      d="m21.96 9.73l-1.43-5a.996.996 0 0 0-.96-.73H4.43c-.45 0-.84.3-.96.73l-1.43 5c-.18.63.3 1.27.96 1.27h2.2l-1.05 7.88a.989.989 0 1 0 1.96.26L6.67 15h10.67l.55 4.14a1 1 0 0 0 .98.86c.6 0 1.06-.53.98-1.12L18.8 11H21c.66 0 1.14-.64.96-1.27M6.93 13l.27-2h9.6l.27 2z"
                    ></path>
                  </svg>
                )}
                {`${actualTotalTables ? actualTotalTables : "จำนวน"} ${isLongTables ? "ทีนั่ง" : "โต๊ะ"
                  }`}
              </PreviewCaption>
              <PreviewCaption>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={32}
                  height={32}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#007fff"
                    d="M1 18q-.425 0-.712-.288T0 17v-.575q0-1.075 1.1-1.75T4 14q.325 0 .625.013t.575.062q-.35.525-.525 1.1t-.175 1.2V18zm6 0q-.425 0-.712-.288T6 17v-.625q0-.8.438-1.463t1.237-1.162T9.588 13T12 12.75q1.325 0 2.438.25t1.912.75t1.225 1.163t.425 1.462V17q0 .425-.287.713T17 18zm12.5 0v-1.625q0-.65-.162-1.225t-.488-1.075q.275-.05.563-.062T20 14q1.8 0 2.9.663t1.1 1.762V17q0 .425-.288.713T23 18zM4 13q-.825 0-1.412-.587T2 11q0-.85.588-1.425T4 9q.85 0 1.425.575T6 11q0 .825-.575 1.413T4 13m16 0q-.825 0-1.412-.587T18 11q0-.85.588-1.425T20 9q.85 0 1.425.575T22 11q0 .825-.575 1.413T20 13m-8-1q-1.25 0-2.125-.875T9 9q0-1.275.875-2.137T12 6q1.275 0 2.138.863T15 9q0 1.25-.862 2.125T12 12"
                  ></path>
                </svg>

                {`${totalGuest || 0} คน`}
              </PreviewCaption>
              <PreviewCaption>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={26}
                  height={26}
                  viewBox="0 0 24 24"
                >
                  <g fill="none">
                    <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                    <path
                      fill="#007fff"
                      d="M16 14a5 5 0 0 1 4.995 4.783L21 19v1a2 2 0 0 1-1.85 1.995L19 22H5a2 2 0 0 1-1.995-1.85L3 20v-1a5 5 0 0 1 4.783-4.995L8 14zM12 2a5 5 0 1 1 0 10a5 5 0 0 1 0-10"
                    ></path>
                  </g>
                </svg>
                {`${safeGuestsPerTable} คน / ${isLongTables ? "ทีนั่ง" : "โต๊ะ"
                  }`}
              </PreviewCaption>
              <PreviewCaption>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#007fff"
                    fillRule="evenodd"
                    d="M14.748 0a1.75 1.75 0 0 0-1.75 1.75v4.5c0 .966.784 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-4.5A1.75 1.75 0 0 0 22.248 0zm0 10a1.75 1.75 0 0 0-1.75 1.75v10.5c0 .967.784 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-10.5a1.75 1.75 0 0 0-1.75-1.75zM.002 1.75C.002.784.785 0 1.752 0h7.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 9.252 14h-7.5a1.75 1.75 0 0 1-1.75-1.75zM1.752 16a1.75 1.75 0 0 0-1.75 1.75v4.5c0 .966.783 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-4.5A1.75 1.75 0 0 0 9.252 16z"
                    clipRule="evenodd"
                  ></path>
                </svg>
                {`${layoutName ? layoutName : "รูปแบบ"}`}
              </PreviewCaption>
            </CaptionRow>
          </CaptionContainer>
        </PreviewSubHeader>
      </TitleContainer>

      {/* Search Section */}
      {showSearchSection && (
        <ContainerSearchSection>
          {/* Search */}
          <SearchSection>
            <SearchForm onSubmit={handleSearchSubmit}>
              <SearchInputWrapper ref={suggestionContainerRef}>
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
                  placeholder="ค้นหาชื่อ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm.trim() ? (
                  <SearchClearButton
                    type="button"
                    aria-label="ล้างคำค้นหา"
                    onClick={handleClearSearch}
                  >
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
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </SearchClearButton>
                ) : null}

                {/* Suggestions section */}
                {showSuggestions && suggestions.length > 0 ? (
                  <SearchSuggestions>
                    {suggestions.map((guest) => (
                      <SearchSuggestionItem
                        key={guest.id ?? guest._searchKey ?? guest._displayName}
                        onClick={() => handleSuggestionSelect(guest)}
                      >
                        {guest._displayName || guest.name || "-"}
                        {guest._tableName ? (
                          <SearchSuggestionMeta>
                            โต๊ะ {guest._tableName}
                          </SearchSuggestionMeta>
                        ) : null}
                      </SearchSuggestionItem>
                    ))}
                  </SearchSuggestions>
                ) : null}
              </SearchInputWrapper>
              <SearchButton type="submit" disabled={!searchTerm.trim()}>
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
              </SearchButton>
            </SearchForm>
            {searchError && <SearchError>{searchError}</SearchError>}
          </SearchSection>

          {/* Filter Section */}
          {uniqueGuestGroups.length > 0 && (
            <FilterSection>
              {/* <FilterLabel htmlFor="group-filter">กรองตามกลุ่ม</FilterLabel> */}
              <FilterSelectWrapper>
                <FilterSelect
                  id="group-filter"
                  value={selectedGroupFilter}
                  onChange={handleGroupFilterChange}
                  onFocus={handleFilterSelectFocus}
                  onBlur={handleFilterSelectBlur}
                  $hasClearButton={!!selectedGroupFilter}
                >
                  <option value="">กรองตามกลุ่ม</option>
                  {uniqueGuestGroups.map((group, index) => {
                    const groupId = group.id || "";
                    const groupName = group.name || groupId || "";
                    const value = groupId || groupName;
                    return (
                      <option key={value || index} value={value}>
                        {groupName}
                      </option>
                    );
                  })}
                </FilterSelect>
                {selectedGroupFilter ? (
                  <FilterClearButton
                    type="button"
                    aria-label="ล้างตัวกรอง"
                    onClick={handleClearGroupFilter}
                  >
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
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </FilterClearButton>
                ) : (
                  <FilterChevronIcon $isOpen={isFilterSelectOpen}>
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
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </FilterChevronIcon>
                )}
              </FilterSelectWrapper>
              {filterError && <SearchError>{filterError}</SearchError>}
            </FilterSection>
          )}
        </ContainerSearchSection>
      )}

      {/* Search Result */}
      <ContainerSearchSection>
        {searchResults && searchResults.length > 0 && (
          <ResultContainer>
            <IconResultContainer>
              <TextResultTableName>{`เลขที่นั่ง`}</TextResultTableName>
              <TextResultTable>{`${highlightedTableNames[0] || ""
                }`}</TextResultTable>
            </IconResultContainer>

            <TextResultContainer>
              <TextResultGroup>
                <TextResultSubtitle>
                  <TextBold>{`ชื่อ : `}</TextBold>
                  {searchResults[0]._displayName}
                </TextResultSubtitle>
                <TextResultSubtitle>
                  <TextBold>{`กลุ่ม : `}</TextBold>
                  {searchResults[0].guestGroup
                    ? typeof searchResults[0].guestGroup === "object"
                      ? searchResults[0].guestGroup.name ||
                      searchResults[0].guestGroup.id ||
                      "-"
                      : searchResults[0].guestGroup
                    : searchResults[0]._groupName || "-"}
                </TextResultSubtitle>
              </TextResultGroup>
              <TextResultSubtitle>
                <TextBold>{`หมายเหตุ : `}</TextBold>
                {searchResults[0].dietaryNotes
                  ? searchResults[0].dietaryNotes
                  : searchResults[0]._specialRequest || "-"}
              </TextResultSubtitle>
            </TextResultContainer>
          </ResultContainer>
        )}
      </ContainerSearchSection>

      {/* Group info text */}
      <TableGroupText>
        <GroupInfoText>
          <ColorDotTextComponent text="ผลลัพธ์จากการค้นหาชื่อ" color="rgb(0, 127, 255)" />
          <ColorDotTextComponent text="ผลลัพธ์จากการกรองกลุ่ม" color="rgb(254, 178, 34)" />
          <ColorDotTextComponent text="ที่นั่ง/โต๊ะ เต็ม" color="rgb(255, 180, 180)" />
        </GroupInfoText>
        <div>
          {eventId && (
            <TextRight>
              <span style={{ color: "#bb0101" }}>*</span>{" "}
              กดที่เลขเพื่อจัดการที่นั่ง
            </TextRight>
          )}
          {isLongTableCheck && (
            <TextRight>
              <span style={{ color: "#bb0101" }}>**</span>{" "}
              {`โต๊ะยาว(Long table) จะเป็น 1 หมายเลข/ 1 คน`}
            </TextRight>
          )}
        </div>

      </TableGroupText>
      {/* Preview Body */}

      <PreviewBody
        $isFrontCenterStage={isFrontCenterStage || isLongTables}
        $isLongTables={isLongTables}
        $isCenterStage={isCenterStage}
        style={{ position: "relative" }}
      >
        {isExportFeature && (
          <DownloadControls>
            <ExportPngBtn
              type="button"
              onClick={handleExportToPng}
              disabled={!eventId || isPackageExpired || isExportingPng}
              title="บันทึกเป็น PNG (พื้นหลังโปร่งใส สำหรับนำไปใส่ Canva)"
            >
              {isExportingPng ? (
                "กำลังบันทึก..."
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                 {` บันทึกผังงาน (.png)`}
                </>
              )}
            </ExportPngBtn>
          </DownloadControls>
        )}
        {isCenterStage ? (
          <LayoutScrollAreaCenterStage $isCenterStage ref={scrollRef}>
            <CenterStageContainer>
              <CenterStageSide>
                {centerStageData.leftSide.map((rowColumns, rowIndex) => {
                  const shouldInsertBreak =
                    rowBreak > 0 &&
                    (rowIndex + 1) % rowBreak === 0 &&
                    rowIndex < centerStageData.leftSide.length - 1;

                  return (
                    <React.Fragment key={`left-row-${rowIndex}`}>
                      <TablesRowCenterStage
                        $columns={rowColumns.length}
                        $isCenterStage={true}
                      >
                        {rowColumns.map((columnSeats, columnIndex) => (
                          <TableColumnLeft
                            key={`left-col-${rowIndex}-${columnIndex}`}
                          >
                            {columnSeats.map((table, seatIndex) => {
                              const tableNum =
                                typeof table === "object"
                                  ? table.seatName
                                  : table;
                              const tableId =
                                typeof table === "object" ? table.id : null;
                              return (
                                // <TableCell
                                //   key={
                                //     tableId ||
                                //     `left-table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                                //   }
                                //   type="button"
                                //   onClick={() =>
                                //     handleOpenTable(tableNum, tableId)
                                //   }
                                // >
                                //   {tableNum}
                                // </TableCell>
                                <RoundTableIcon
                                  width={60}
                                  height={60}
                                  textSize={50}
                                  key={
                                    tableId ||
                                    `table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                                  }
                                  centerText={tableNum}
                                  onClick={() =>
                                    handleOpenTable(tableNum, tableId)
                                  }
                                  $isHighlighted={
                                    !isExportingPng &&
                                    isTableHighlighted(tableId, tableNum)
                                  }
                                  $isFilterHighlighted={
                                    !isExportingPng &&
                                    isTableFilterHighlighted(
                                      tableId,
                                      tableNum
                                    )
                                  }
                                  $isFull={ !isExportingPng && getTableAvailable(tableId, tableNum) === 0}
                                />
                              );
                            })}
                          </TableColumnLeft>
                        ))}
                      </TablesRowCenterStage>
                      {shouldInsertBreak ? (
                        <RowBreak aria-hidden="true" />
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </CenterStageSide>

              <CenterStageArea>
                <StageButton $isCenterStage={true}>STAGE</StageButton>
              </CenterStageArea>

              <CenterStageSide>
                {centerStageData.rightSide.map((rowColumns, rowIndex) => {
                  const shouldInsertBreak =
                    rowBreak > 0 &&
                    (rowIndex + 1) % rowBreak === 0 &&
                    rowIndex < centerStageData.rightSide.length - 1;

                  return (
                    <React.Fragment key={`right-row-${rowIndex}`}>
                      <TablesRowCenterStage
                        $columns={rowColumns.length}
                        $isCenterStage={true}
                      >
                        {rowColumns.map((columnSeats, columnIndex) => (
                          <TableColumnRight
                            key={`right-col-${rowIndex}-${columnIndex}`}
                          >
                            {columnSeats.map((table, seatIndex) => {
                              const tableNum =
                                typeof table === "object"
                                  ? table.seatName
                                  : table;
                              const tableId =
                                typeof table === "object" ? table.id : null;
                              return (
                                <RoundTableIcon
                                  width={60}
                                  height={60}
                                  textSize={50}
                                  key={
                                    tableId ||
                                    `table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                                  }
                                  centerText={tableNum}
                                  onClick={() =>
                                    handleOpenTable(tableNum, tableId)
                                  }
                                  $isHighlighted={
                                    !isExportingPng &&
                                    isTableHighlighted(tableId, tableNum)
                                  }
                                  $isFilterHighlighted={
                                    !isExportingPng &&
                                    isTableFilterHighlighted(
                                      tableId,
                                      tableNum
                                    )
                                  }
                                  $isFull={ !isExportingPng && getTableAvailable(tableId, tableNum) === 0}
                                />
                              );
                            })}
                          </TableColumnRight>
                        ))}
                      </TablesRowCenterStage>
                      {shouldInsertBreak ? (
                        <RowBreak aria-hidden="true" />
                      ) : null}
                    </React.Fragment>
                  );
                })}
              </CenterStageSide>
            </CenterStageContainer>
          </LayoutScrollAreaCenterStage>
        ) : (
          <LayoutScrollArea ref={scrollRef}>
            {shouldMatchStageWidth ? (
              <StageTablesWrapper>
                {stageAreaNode}
                {tablesLayout}
              </StageTablesWrapper>
            ) : (
              <>
                {stageAreaNode}
                {tablesLayout}
              </>
            )}
          </LayoutScrollArea>
        )}
      </PreviewBody>

      <TableAssignmentModal
        eventId={eventId}
        activeTable={activeTable}
        activeTableId={activeTableId}
        capacity={capacity}
        guests={guests}
        guestGroups={guestGroups}
        onRefreshGuestList={handleFetchGuestListById}
        onClose={handleCloseModal}
        isLongTables={isLongTables}
      />
      <QRCodeModal
        open={isQRCodeModalOpen}
        eventId={eventId}
        onClose={() => setIsQRCodeModalOpen(false)}
      />
    </PreviewCard>
  );
}

export default TableLayout;
