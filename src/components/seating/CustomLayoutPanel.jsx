"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useRef,
} from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import AppInput from "@/components/formComponent/AppInput";
import {
  getEventTableGroupsAll,
  createEventTableGroup,
  updateBulkTableGroup,
  deleteEventTableGroup,
} from "@/services/api/module/event-table-groups";
import { updateEvent } from "@/services/api/module/event";
import {
  getEventStages,
  createEventStage,
  updateEventStage,
} from "@/services/api/module/event-stage";
import { allSeatBooking, deleteSeatBooking } from "@/services/api/module/seat-booking";
import { updateBulkGuestList } from "@/services/api/module/guestList";
import { logger } from "@/utils/logger";
import AlertComponent from "@/components/AlertComponent";
import {
  PreviewCard,
  PreviewHeader,
  ButtonGroup,
  PrimaryButton,
  PreviewBody,
  LayoutScrollArea,
  StageArea,
  StageButton,
  LongTablesContainer,
  LongTablesRow,
  LongTable,
  LongTableSeatsGroup,
  LongTableSymbol,
  LongTableSymbolHead,
  LongTableSeat,
  LongTableHorizontal,
  LongTableSeatsGroupHorizontal,
  LongTableSymbolHorizontal,
  TablesGrid,
  TablesRow,
  RowBreak,
  TableColumn,
  TitleContainer,
  LogoContainer,
  LogoItem,
  TitleItem,
  TextItem,
  PreviewSubHeader,
  CaptionContainer,
  CaptionRow,
  PreviewCaption,
  ContainerSearchSection,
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
  FilterSection,
  FilterSelectWrapper,
  FilterSelect,
  FilterClearButton,
  FilterChevronIcon,
  TableGroupText,
  GroupInfoText,
  ColorDotText,
  ColorDot,
  ColorDotTextLabel,
  TextRight,
  SectionTitle,
  TwoColumnLayout,
  FormColumn,
  FormColumnOverlay,
  SectionTitleForm,
  GroupFormCard,
  FormGrid,
  FormField,
  CreateGroupButton,
  AddGroupFormButton,
  PreviewColumn,
  SavePositionsBar,
  SavePositionsHint,
  SavePositionsButton,
  StageWrapper,
  StageSaveIcon,
  StageEditRow,
  StageTitleInput,
  StageIconButton,
  StageDisplayRow,
  StageEditIcon,
  LoadingText,
  CanvasGridOverlay,
  CanvasInner,
  CanvasPlacement,
  GroupBlockWrapper,
  GroupListContainer,
  GroupListEmptyState,
  ListContainer,
  GroupList,
  GroupItem,
  GroupItemInfo,
  GroupItemType,
  GroupTableType,
  GroupItemStat,
  DeleteBtn,
  CANVAS_SIZE,
  STAGE_BUTTON_WIDTH,
  STAGE_INITIAL_X,
  resolveStagePositionX,
  ButtonContainer,
  LongTablesWithHeadContainer,
  LongWithHeadGroup,
  LongTableWithHead,
  ZoomControls,
  ZoomBtn,
  ExportPngBtn,
  DownloadControls,
  FormColumnContainer,
  SavePositionButton,
  StageToggleButton,
  StageToggleText,
  StageToggleHint,
  StageToggleTrack,
  StageToggleThumb,
} from "./TableLayoutCustom.styles";
import RoundTableIcon from "../events/RoundTableIcon";
import QRCodeModal from "../modal/QRCodeModal";
import TableAssignmentModal from "./TableAssignmentModal";
import { useGuestPool } from "@/hooks/useGuestPool";
import { isTokenExpired } from "@/utils/token";
import html2canvas from "html2canvas";

const sortTablesBySeatName = (tables) => {
  return [...(tables || [])].sort((a, b) => {
    const na = Number(a?.seatName);
    const nb = Number(b?.seatName);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
    if (!Number.isNaN(na)) return -1;
    if (!Number.isNaN(nb)) return 1;
    return String(a?.seatName ?? "").localeCompare(String(b?.seatName ?? ""));
  });
};

/** ดึง tables แบบ flat จาก group (ใช้ tablesGrouped หรือ fallback eventTables) เรียง seatName ต่อกัน */
/** tablesGrouped 구조 [rows][columnChunks][tables] ต้อง flat(2) เพื่อดึง tables */
const getGroupTablesFlat = (g) => {
  const grouped = g?.tablesGrouped ?? g?.tables_grouped;
  if (Array.isArray(grouped) && grouped.length > 0) {
    const flat = grouped.flat(2);
    const hasObjects = flat.length > 0 && typeof flat[0] === "object" && flat[0] !== null;
    return sortTablesBySeatName(hasObjects ? flat : grouped.flat());
  }
  const tables = g?.eventTables ?? g?.event_tables ?? [];
  return sortTablesBySeatName(Array.isArray(tables) ? tables : []);
};

const getTableTypeValue = (g) => g?.tableType ?? g?.table_type ?? "";

const getTableTypeLabel = (tableType) => {
  if (tableType === "round") return "โต๊ะกลม";
  if (tableType === "long-horizontal") return "โต๊ะยาวแนวนอน";
  if (tableType === "long-one-side") return "โต๊ะยาวแนวนอนฝั่งเดียว";
  if (tableType === "long-with-head") return "โต๊ะยาวแนวตั้งมีหัวโต๊ะ";
  return "โต๊ะยาวแนวตั้ง";
};

/**
 * ดึง tables แบบ grouped (แถว) จาก group
 * - round: คำนวณจาก eventTables + seatPerColumn + columns (ไม่ใช้ tablesGrouped จาก API)
 *   - perRow = columns * seatPerColumn, แบ่งแถวแล้วแบ่งแต่ละแถวเป็น column chunks
 *   - rowBreak ใช้ใน render สำหรับแทรก RowBreak
 * - long: row = [t1,t2,...] flat array ของ seats ใน long table นั้น
 */
const getGroupTablesGrouped = (g, opts = {}) => {
  const tables = g?.eventTables ?? g?.event_tables ?? g?.data?.eventTables ?? [];
  const flat = sortTablesBySeatName(Array.isArray(tables) ? tables : []);
  const tableType = getTableTypeValue(g);
  const isRound = tableType === "round";
  const isLong = tableType === "long";
  const isLongHorizontal = tableType === "long-horizontal";
  const isLongOneSide = tableType === "long-one-side";
  const isLongWithHead = tableType === "long-with-head";
  const grouped = g?.tablesGrouped ?? g?.tables_grouped;

  if (flat.length === 0) return [];

  const seatPerColumnRaw =
    g?.seatPerColumn ??
    g?.seat_per_column ??
    g?.seatsEachColumn ??
    g?.data?.seatPerColumn ??
    opts?.seatDetailData?.seatPerColumn;
  const seatPerColumn = Math.max(Number(seatPerColumnRaw) || 0, 0);
  const columns = Math.max(Number(g?.columns) || 1, 1);
  const capacity = Math.max(Number(g?.capacity) || 1, 1);

  if (isRound) {
    if (seatPerColumn > 0 && columns > 0) {
      const perRow = columns * seatPerColumn;
      const rows = [];
      for (let i = 0; i < flat.length; i += perRow) {
        const rowSlice = flat.slice(i, i + perRow);
        const columnChunks = [];
        for (let col = 0; col < columns; col++) {
          const start = col * seatPerColumn;
          const chunk = rowSlice.slice(start, start + seatPerColumn);
          if (chunk.length > 0) columnChunks.push(chunk);
        }
        if (columnChunks.length > 0) rows.push(columnChunks);
      }
      return rows.length > 0 ? rows : [[flat]];
    }
    return [[flat]];
  }

  // สำหรับโต๊ะยาวทุกประเภท (long, long-horizontal, long-one-side, long-with-head) ใช้ capacity ในการแบ่งแถว
  if (isLong || isLongHorizontal || isLongOneSide || isLongWithHead) {
    const perRow = capacity;
    const rows = [];
    for (let i = 0; i < flat.length; i += perRow) {
      rows.push(flat.slice(i, i + perRow));
    }
    return rows.length > 0 ? rows : [flat];
  }

  // ถ้ามี seatPerColumn สำหรับโต๊ะประเภทอื่นๆ
  if (seatPerColumn > 0 && !isRound) {
    const perRow = seatPerColumn;
    const rows = [];
    for (let i = 0; i < flat.length; i += perRow) {
      rows.push(flat.slice(i, i + perRow));
    }
    return rows.length > 0 ? rows : [flat];
  }

  if (Array.isArray(grouped) && grouped.length > 0 && !isRound) {
    const sorted = sortTablesBySeatName(grouped.flat(2));
    const rowSizes = grouped.map((row) => (Array.isArray(row) ? row.flat().length : 1));
    const result = [];
    let idx = 0;
    for (const size of rowSizes) {
      const rowSlice = sorted.slice(idx, idx + size);
      if (rowSlice.length > 0) result.push(rowSlice);
      idx += size;
    }
    return result.length > 0 ? result : [flat];
  }

  return [flat];
};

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

const ColorDotTextComponent = ({ text, color }) => {
  if (!text) return null;
  return (
    <ColorDotText>
      <ColorDot $color={color} />
      <ColorDotTextLabel>{text}</ColorDotTextLabel>
    </ColorDotText>
  );
};

const GROUP_FORM_VALIDATE = (values) => {
  const errors = {};
  const groupName = values.groupName ? String(values.groupName).trim() : "";
  if (!groupName) {
    errors.groupName = "กรุณากรอกชื่อกลุ่มโต๊ะ";
  } else if (groupName.length > 100) {
    errors.groupName = "ชื่อกลุ่มต้องไม่เกิน 100 ตัวอักษร";
  }
  return errors;
};

const DEFAULT_GROUP_FORM = () => ({
  formId: `form-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  groupName: "",
  tableType: "",
  guestTotal: "",
  capacity: "",
  seatPerColumn: "",
  columns: "",
  rowBreak: "",
  enableRowBreak: false,
});

/**
 * CustomLayoutPanel — จัดผังแบบกำหนดเอง
 * - แสดงฟอร์มกลุ่มเมื่อติ๊ก custom layout โดยไม่ต้องบันทึก event
 * - หลายฟอร์มกลุ่ม + ปุ่มสร้างต่อกลุ่ม + ปุ่มเพิ่มกลุ่ม
 * - พื้นที่จัดผังใช้ style เดียวกับ TableLayout + react-moveable
 */
function CustomLayoutPanel({
  eventId,
  layoutCanvasWidth,
  layoutCanvasHeight,
  onInfoModal,
  isCheckInFeature = true,
  isPreviewFeature = true,
  checkIsExpirationDate = null,
  seatDetailData = null,
  imageData = null,
  onTokenExpired,
  maxGuest = null,
  totalGuest,
  eventBackgroundImage
}) {
  const router = useRouter();
  const {
    guests,
    guestGroups,
    eventTables,
    handleFetchGuestList,
    handleFetchEventTables,
    handleFetchGuestGroup,
  } = useGuestPool(eventId);

  const [groupForms, setGroupForms] = useState([DEFAULT_GROUP_FORM()]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [showSearchSection, setShowSearchSection] = useState(false);
  const [isQRCodeModalOpen, setIsQRCodeModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [highlightedTableIds, setHighlightedTableIds] = useState([]);
  const [highlightedTableNames, setHighlightedTableNames] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("");
  const [isFilterSelectOpen, setIsFilterSelectOpen] = useState(false);
  const [filterError, setFilterError] = useState("");
  const suggestionContainerRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);
  const suppressNextSuggestionRef = useRef(false);
  const [activeTable, setActiveTable] = useState(null);
  const [activeTableId, setActiveTableId] = useState(null);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [availableSeatNumbers, setAvailableSeatNumbers] = useState([]);
  const [stagePositionX, setStagePositionX] = useState(STAGE_INITIAL_X);
  const [stageDragging, setStageDragging] = useState(false);
  const [currentStageId, setCurrentStageId] = useState(null);
  const [stagePositionDirty, setStagePositionDirty] = useState(false);
  const [savingStagePosition, setSavingStagePosition] = useState(false);
  const [stageTitle, setStageTitle] = useState("STAGE");
  const [stageShowIcon, setStageShowIcon] = useState(false);
  const [isStageDisabled, setIsStageDisabled] = useState(false);
  const [isEditingStage, setIsEditingStage] = useState(false);
  const [savingStageTitle, setSavingStageTitle] = useState(false);
  const [savingStageDisabled, setSavingStageDisabled] = useState(false);
  const [isLayoutPanning, setIsLayoutPanning] = useState(false);
  const [totalGuestInGroup, setTotalGuestInGroup] = useState(null);
  const [deleteConfirmGroupId, setDeleteConfirmGroupId] = useState(null);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isExportingPng, setIsExportingPng] = useState(false);

  const containerRef = useRef(null);
  const exportContentRef = useRef(null);
  const layoutScrollRef = useRef(null);
  const dragStartRef = useRef({ clientX: 0, clientY: 0, left: 0, top: 0 });
  const dragCurrentRef = useRef({ groupId: null, x: 0, y: 0 });
  const dragGroupSizeRef = useRef({ width: 0, height: 0 });
  const stageDragStartRef = useRef({ clientX: 0, left: 0 });
  const stageDragSizeRef = useRef(0);
  const layoutPanStartRef = useRef({ clientX: 0, clientY: 0, scrollLeft: 0, scrollTop: 0 });
  const layoutPanTargetsRef = useRef({ x: null, y: null });
  const stagePositionXRef = useRef(STAGE_INITIAL_X);
  const lastMouseDownSeatRef = useRef(null);
  const onInfoModalRef = useRef(onInfoModal);
  onInfoModalRef.current = onInfoModal;

  const isPackageExpired = useMemo(() => {
    if (!checkIsExpirationDate) return false;
    try {
      const expirationDate = new Date(checkIsExpirationDate);
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      expirationDate.setHours(0, 0, 0, 0);
      return expirationDate <= currentDate;
    } catch (error) {
      console.error("Error parsing expiration date:", error);
      return false;
    }
  }, [checkIsExpirationDate]);

  const checkTokenBeforeApi = useCallback(() => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
    if (!token || isTokenExpired(token)) {
      typeof onTokenExpired === "function" && onTokenExpired();
      return false;
    }
    return true;
  }, [onTokenExpired]);

  useEffect(() => {
    if (!eventId) return;
    if (!checkTokenBeforeApi()) return;
    handleFetchGuestList(eventId);
    handleFetchEventTables(eventId);
    handleFetchGuestGroup(eventId);
  }, [eventId, handleFetchGuestList, handleFetchEventTables, handleFetchGuestGroup, checkTokenBeforeApi]);

  const formattedEventDate = formatDateForDisplay(seatDetailData?.eventDate);

  const groupsWithTables = useMemo(() => {
    if (!groups || groups.length === 0) return [];
    const allTables = eventTables || [];
    return groups.map((g) => {
      const hasTables = Array.isArray(g?.eventTables) && g.eventTables.length > 0;
      const hasTablesSnake = Array.isArray(g?.event_tables) && g.event_tables.length > 0;
      if (hasTables || hasTablesSnake) return g;
      const groupId = g?.id;
      if (!groupId || allTables.length === 0) return g;
      const filtered = allTables.filter(
        (t) => String(t?.eventTableGroupId ?? t?.event_table_group_id ?? "") === String(groupId)
      );
      return filtered.length > 0 ? { ...g, eventTables: filtered } : g;
    });
  }, [groups, eventTables]);

  const customTotalGuest = useMemo(() => {
    return (groupsWithTables || []).reduce((sum, g) => sum + (Number(g.guestTotal) || 0), 0);
  }, [groupsWithTables]);
  const customTotalSeats = useMemo(() => {
    return (groupsWithTables || []).reduce((sum, g) => {
      const tableCount = getGroupTablesFlat(g).length || Math.floor((g.guestTotal || 0) / (g.capacity || 1)) || 0;
      const seats = g.tableType === "round" ? tableCount : g.tableType === "long-with-head" ? (Number(g.guestTotal) || tableCount * (g.capacity || 1)) : tableCount * (g.capacity || 1);
      return sum + seats;
    }, 0);
  }, [groupsWithTables]);

  const normalizeSearchValue = (value = "") => {
    if (value == null) return "";
    return String(value).toLowerCase().replace(/\s+/g, "");
  };
  const normalizeLabelValue = (value = "") => {
    if (value == null) return "";
    return String(value).trim().toLowerCase();
  };
  const buildGuestSearchKey = (guest = {}) => {
    const texts = [guest.name, guest.fullName, guest.displayName, guest.guestName, guest.nickname, guest.nickName, guest.firstName, guest.lastName];
    return normalizeSearchValue(texts.filter((t) => typeof t === "string" && t.trim()).join(""));
  };
  const guestHasTableAssignment = (guest) => {
    const tableName = guest._tableName || "";
    return typeof tableName === "string" && tableName.trim().length > 0;
  };

  const tableNameById = useMemo(() => {
    const map = new Map();
    const allTables = (groupsWithTables || []).flatMap((g) => getGroupTablesFlat(g));
    allTables.forEach((table, i) => {
      if (!table) return;
      const displayName = table?.seatName ?? table?.name ?? String(i + 1);
      if (table?.id != null) map.set(String(table.id), displayName);
    });
    (eventTables || []).forEach((table, i) => {
      if (!table) return;
      const displayName = table?.seatName ?? table?.name ?? String(i + 1);
      if (table?.id != null) map.set(String(table.id), displayName);
    });
    return map;
  }, [groupsWithTables, eventTables]);

  const guestsWithTableInfo = useMemo(() => {
    if (!Array.isArray(guests) || guests.length === 0) return [];
    return guests.map((guest) => {
      const seat = guest.eventSeats?.[0] || null;
      const rawTableId = seat?.eventTableId ?? guest.tableNo ?? guest.seatNumber ?? null;
      const tableId = rawTableId != null ? String(rawTableId) : null;
      const seatDerivedName = seat?.eventTable?.seatName ?? seat?.tableName ?? seat?.seatName ?? "";
      const tableName = seatDerivedName || guest.tableNo || guest.seatNumber || "";
      const nameParts = [guest.firstName, guest.lastName].filter(Boolean).join(" ").trim();
      const displayName = guest.displayName ?? guest.name ?? guest.fullName ?? guest.guestName ?? guest.nickname ?? guest.nickName ?? nameParts;
      const groupName = guest.group ?? guest.groupName ?? guest.groupLabel ?? guest.groupText ?? guest.category ?? "";
      const specialNote = guest.specialRequest ?? guest.specialNeeds ?? guest.dietaryNotes ?? guest.note ?? "";
      return {
        ...guest,
        _displayName: displayName || "",
        _groupName: groupName || "",
        _specialRequest: specialNote || "",
        _tableId: tableId,
        _tableName: tableName || "",
        _searchKey: buildGuestSearchKey(guest),
      };
    });
  }, [guests]);

  const guestsWithTableInfoUpdated = useMemo(() => {
    return guestsWithTableInfo.map((guest) => {
      const tableId = guest._tableId;
      const mapTableName = tableId ? tableNameById.get(tableId) : "";
      return { ...guest, _tableName: mapTableName || guest._tableName || "" };
    });
  }, [guestsWithTableInfo, tableNameById]);

  const uniqueGuestGroups = useMemo(() => {
    const groupMap = new Map();
    guestsWithTableInfoUpdated.forEach((guest) => {
      const groupId = guest.guestGroupId || guest.groupId || "";
      const groupName = guest.guestGroup?.name ?? guest.guestGroup?.id ?? guest.group ?? guest.groupName ?? guest._groupName ?? "";
      if (groupId || groupName) {
        const key = groupId || groupName;
        if (!groupMap.has(key)) groupMap.set(key, { id: groupId, name: groupName || groupId });
      }
    });
    (guestGroups || []).forEach((group) => {
      const groupId = group.id || "";
      const groupName = group.name || group.id || "";
      if (groupId || groupName) {
        const key = groupId || groupName;
        if (!groupMap.has(key)) groupMap.set(key, { id: groupId, name: groupName || groupId });
      }
    });
    return Array.from(groupMap.values()).sort((a, b) => (a.name || "").toLowerCase().localeCompare((b.name || "").toLowerCase()));
  }, [guestsWithTableInfoUpdated, guestGroups]);

  useEffect(() => {
    if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current);
    const trimmedTerm = searchTerm.trim();
    if (!trimmedTerm || suppressNextSuggestionRef.current) {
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
        .filter((g) => {
          if (!guestHasTableAssignment(g)) return false;
          const key = g._searchKey || normalizeSearchValue(g._displayName || g.name || "");
          return key && key.includes(normalizedTerm);
        })
        .slice(0, 8);
      setSuggestions(matches);
      setShowSuggestions(matches.length > 0);
    }, 500);
    return () => { if (suggestionTimeoutRef.current) clearTimeout(suggestionTimeoutRef.current); };
  }, [searchTerm, guestsWithTableInfoUpdated]);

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

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (suggestionContainerRef.current && !suggestionContainerRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e?.preventDefault?.();
    setShowSuggestions(false);
    setSearchError("");
    const normalizedTerm = normalizeSearchValue(searchTerm);
    if (!normalizedTerm) {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      return;
    }
    const matches = guestsWithTableInfoUpdated.filter((g) => {
      if (!guestHasTableAssignment(g)) return false;
      const key = normalizeSearchValue(g?._displayName || g?.guestName || g?.name || "");
      return key && key === normalizedTerm;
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
    setHighlightedTableIds(Array.from(new Set(matches.map((g) => g._tableId).filter(Boolean).map(String))));
    setHighlightedTableNames(Array.from(new Set(matches.map((g) => g._tableName).filter((n) => typeof n === "string" && n.trim()))));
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
    setSearchTerm(guest._displayName || guest.name || "");
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleGroupFilterChange = (e) => {
    setSelectedGroupFilter(e.target.value);
    setIsFilterSelectOpen(false);
  };

  const handleClearGroupFilter = () => {
    setSelectedGroupFilter("");
    setIsFilterSelectOpen(false);
  };

  const handleFilterSelectFocus = () => setIsFilterSelectOpen(true);
  const handleFilterSelectBlur = () => setTimeout(() => setIsFilterSelectOpen(false), 200);

  const filteredTableIdsSet = useMemo(() => {
    if (!selectedGroupFilter) return new Set();
    const set = new Set();
    const normalizedFilter = normalizeLabelValue(selectedGroupFilter);
    guestsWithTableInfoUpdated.forEach((guest) => {
      const gid = guest.guestGroupId || guest.groupId || "";
      const gname = guest.guestGroup?.name ?? guest.guestGroup?.id ?? guest.group ?? guest.groupName ?? guest._groupName ?? "";
      const match = (gid && normalizeLabelValue(String(gid)) === normalizedFilter) || (gname && normalizeLabelValue(gname) === normalizedFilter) || String(gid) === selectedGroupFilter || gname === selectedGroupFilter;
      if (match && guest._tableId) set.add(String(guest._tableId));
      if (match && guest._tableName) set.add(guest._tableName);
    });
    return set;
  }, [selectedGroupFilter, guestsWithTableInfoUpdated]);

  const filteredTableNamesSet = useMemo(() => {
    if (!selectedGroupFilter) return new Set();
    const set = new Set();
    const normalizedFilter = normalizeLabelValue(selectedGroupFilter);
    guestsWithTableInfoUpdated.forEach((guest) => {
      const gid = guest.guestGroupId || guest.groupId || "";
      const gname = guest.guestGroup?.name ?? guest.guestGroup?.id ?? guest.group ?? guest.groupName ?? guest._groupName ?? "";
      const match = (gid && normalizeLabelValue(String(gid)) === normalizedFilter) || (gname && normalizeLabelValue(gname) === normalizedFilter) || String(gid) === selectedGroupFilter || gname === selectedGroupFilter;
      if (match && guest._tableName) set.add(normalizeLabelValue(guest._tableName));
    });
    return set;
  }, [selectedGroupFilter, guestsWithTableInfoUpdated]);

  const highlightedTableIdsSet = useMemo(() => new Set((highlightedTableIds || []).map((id) => (id == null ? "" : String(id)))), [highlightedTableIds]);
  const highlightedTableNamesSet = useMemo(() => new Set((highlightedTableNames || []).map((n) => normalizeLabelValue(n))), [highlightedTableNames]);

  const isTableHighlighted = useCallback((tableId, tableName) => {
    const normalizedId = tableId == null ? "" : String(tableId);
    if (normalizedId && highlightedTableIdsSet.has(normalizedId)) return true;
    if (normalizeLabelValue(tableName) && highlightedTableNamesSet.has(normalizeLabelValue(tableName))) return true;
    return false;
  }, [highlightedTableIdsSet, highlightedTableNamesSet]);

  const isTableFilterHighlighted = useCallback((tableId, tableName) => {
    if (!selectedGroupFilter) return false;
    const normalizedId = tableId == null ? "" : String(tableId);
    const normalizedLabel = normalizeLabelValue(tableName);
    if (normalizedId && filteredTableIdsSet.has(normalizedId)) return true;
    if (normalizedLabel && filteredTableNamesSet.has(normalizedLabel)) return true;
    return false;
  }, [selectedGroupFilter, filteredTableIdsSet, filteredTableNamesSet]);

  const tableAvailableMap = useMemo(() => {
    const map = new Map();
    const allTables = (groups || []).flatMap((g) =>
      getGroupTablesFlat(g).map((t) => ({ ...t, _groupCapacity: g.capacity }))
    );
    allTables.forEach((table) => {
      if (!table) return;
      const tableId = table.id != null ? String(table.id) : null;
      const tableName = table.seatName ?? table.name ?? "";
      const capacity = table.capacity ?? table._groupCapacity ?? 1;
      if (tableId) map.set(`id:${tableId}`, { capacity, occupied: 0 });
      if (tableName) map.set(`name:${normalizeLabelValue(tableName)}`, { capacity, occupied: 0 });
    });
    (guests || []).forEach((guest) => {
      if (!Array.isArray(guest.eventSeats) || guest.eventSeats.length === 0) return;
      const guestCount = Number(guest.count) || 1;
      guest.eventSeats.forEach((seat) => {
        const seatTableId = seat.eventTableId;
        const seatTableName = seat.eventTable?.seatName ?? seat.tableName ?? seat.seatName ?? "";
        if (seatTableId != null) {
          const key = `id:${String(seatTableId)}`;
          const existing = map.get(key);
          if (existing) map.set(key, { ...existing, occupied: existing.occupied + guestCount });
          else map.set(key, { capacity: seat.eventTable?.capacity ?? 1, occupied: guestCount });
        }
        if (seatTableName) {
          const key = `name:${normalizeLabelValue(seatTableName)}`;
          const existing = map.get(key);
          if (existing) map.set(key, { ...existing, occupied: existing.occupied + guestCount });
          else map.set(key, { capacity: seat.eventTable?.capacity ?? 1, occupied: guestCount });
        }
      });
    });
    const availableMap = new Map();
    map.forEach((v, k) => availableMap.set(k, Math.max((v.capacity ?? 1) - (v.occupied ?? 0), 0)));
    return availableMap;
  }, [groups, guests]);

  const getTableAvailable = useCallback((tableId, tableName) => {
    if (tableId != null) {
      const v = tableAvailableMap.get(`id:${String(tableId)}`);
      if (v !== undefined) return v;
    }
    if (tableName) {
      const v = tableAvailableMap.get(`name:${normalizeLabelValue(tableName)}`);
      if (v !== undefined) return v;
    }
    return 1;
  }, [tableAvailableMap]);

  useEffect(() => {
    if (!selectedGroupFilter) {
      setFilterError("");
      return;
    }
    const hasFiltered = filteredTableIdsSet.size > 0 || filteredTableNamesSet.size > 0;
    setFilterError(hasFiltered ? "" : "ไม่มีกลุ่มนี้ถูกจัดลงโต๊ะ/ที่นั่ง");
  }, [selectedGroupFilter, filteredTableIdsSet, filteredTableNamesSet]);

  const fetchGroups = useCallback(async () => {
    if (!eventId) {
      setGroups([]);
      return;
    }
    if (!checkTokenBeforeApi()) return;
    setLoading(true);
    try {
      const res = await getEventTableGroupsAll(eventId);
      let list =
        Array.isArray(res?.data) ? res.data
          : Array.isArray(res?.data?.data) ? res.data.data
            : Array.isArray(res) ? res : [];
      if (list.length === 0 && res?.data && typeof res.data === "object" && !Array.isArray(res.data) && res.data?.id) {
        list = [res.data];
      }
      const totalGuest = res?.totalGuestAllGroup
      setTotalGuestInGroup(totalGuest);
      setGroups(list);
    } catch (err) {
      logger.error(err, "CustomLayoutPanel fetch groups");
      setGroups([]);
      if (typeof onInfoModalRef.current === "function") {
        onInfoModalRef.current({
          title: "โหลดกลุ่มโต๊ะไม่สำเร็จ",
          description: err?.message || "ไม่สามารถดึงข้อมูลกลุ่มได้",
          type: "error",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [eventId, checkTokenBeforeApi]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  const fetchStages = useCallback(async () => {
    if (!eventId) {
      setCurrentStageId(null);
      stagePositionXRef.current = STAGE_INITIAL_X;
      setStagePositionX(STAGE_INITIAL_X);
      setStagePositionDirty(false);
      setStageTitle("STAGE");
      setIsStageDisabled(false);
      return;
    }
    if (!checkTokenBeforeApi()) return;
    try {
      const res = await getEventStages(eventId);
      const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
      const sorted = [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      const first = sorted[0];
      if (first) {
        const posX = resolveStagePositionX(first.positionX);
        stagePositionXRef.current = posX;
        setStagePositionX(posX);
        setCurrentStageId(first.id);
        setStagePositionDirty(false);
        setStageTitle(first.stageTitle && String(first.stageTitle).trim() ? String(first.stageTitle).trim() : "STAGE");
        setStageShowIcon(first.isDisable);
        setIsStageDisabled(Boolean(first.isDisable));
      } else {
        const created = await createEventStage({
          eventId,
          positionX: STAGE_INITIAL_X,
          positionY: 0,
          width: STAGE_BUTTON_WIDTH,
          height: 50,
          sortOrder: 0,
          isDisable: false,
        });
        const stage = created?.data ?? created;
        if (stage) {
          const posX = resolveStagePositionX(stage.positionX);
          stagePositionXRef.current = posX;
          setStagePositionX(posX);
          setCurrentStageId(stage.id);
          setStagePositionDirty(false);
          setStageTitle(stage.stageTitle && String(stage.stageTitle).trim() ? String(stage.stageTitle).trim() : "STAGE");
          setIsStageDisabled(Boolean(stage.isDisable));
        }
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel fetch stages");
      setCurrentStageId(null);
      setStagePositionX(STAGE_INITIAL_X);
      setStagePositionDirty(false);
      setStageTitle("STAGE");
      setIsStageDisabled(false);
    }
  }, [eventId, checkTokenBeforeApi]);

  useEffect(() => {
    fetchStages();
  }, [fetchStages]);

  useLayoutEffect(() => {
    if (loading || !layoutScrollRef.current) return;
    const el = layoutScrollRef.current;
    const rafId = requestAnimationFrame(() => {
      const centerX = CANVAS_SIZE / 2;
      const maxScrollLeft = Math.max(0, el.scrollWidth - el.clientWidth);
      const maxScrollTop = Math.max(0, el.scrollHeight - el.clientHeight);
      const scrollLeft = Math.max(0, Math.min(maxScrollLeft, centerX - el.clientWidth / 2));
      const scrollTop = Math.max(0, Math.min(maxScrollTop, el.scrollHeight / 2 - el.clientHeight / 2));
      el.scrollLeft = scrollLeft;
      el.scrollTop = scrollTop;
    });
    return () => cancelAnimationFrame(rafId);
  }, [loading]);

  const getMaxSeatNumber = useCallback((groupsList) => {
    let max = 0;
    (groupsList || []).forEach((g) => {
      getGroupTablesFlat(g).forEach((t) => {
        const n = Number(t.seatName);
        if (!Number.isNaN(n) && n > max) max = n;
      });
    });
    return max;
  }, []);

  const getNextStartSeatNumber = useCallback(
    (groupsList, tableCount, avail) => {
      const availableSet = new Set((avail || []).map(Number).filter((n) => !Number.isNaN(n) && n >= 1));
      if (tableCount <= 0) return 1;
      if (availableSet.size === 0) return getMaxSeatNumber(groupsList) + 1;
      const maxAvail = Math.max(...availableSet);
      for (let start = 1; start <= maxAvail; start++) {
        let ok = true;
        for (let i = 0; i < tableCount; i++) {
          if (!availableSet.has(start + i)) {
            ok = false;
            break;
          }
        }
        if (ok) return start;
      }
      return getMaxSeatNumber(groupsList) + 1;
    },
    [getMaxSeatNumber]
  );

  const handleCreateGroup = useCallback(
    async (formValues) => {
      if (!eventId) {
        if (typeof onInfoModal === "function") {
          onInfoModal({
            title: "บันทึกอีเวนท์ก่อน",
            description: "กรุณาบันทึกอีเวนท์ก่อนเพื่อเพิ่มกลุ่มโต๊ะ",
            type: "info",
          });
        }
        return;
      }
      const gt = Number(formValues.guestTotal);
      const cap = Number(formValues.capacity);
      if (!gt || gt < 1 || !cap || cap < 1 || gt < cap) return;
      if (!checkTokenBeforeApi()) return;
      const isLongWithHead = formValues.tableType === "long-with-head";
      const tableCount = isLongWithHead ? gt : Math.ceil(gt / cap) || 1;
      const startSeatNumber = getNextStartSeatNumber(groups, tableCount, availableSeatNumbers);
      try {
        const res = await createEventTableGroup({
          eventId,
          groupName: formValues.groupName ? String(formValues.groupName).trim() : null,
          tableType: formValues.tableType || "long",
          guestTotal: gt,
          capacity: cap,
          seatPerColumn: formValues.seatPerColumn != null && formValues.seatPerColumn !== "" ? Number(formValues.seatPerColumn) : null,
          columns: formValues.columns != null && formValues.columns !== "" ? Number(formValues.columns) : null,
          rowBreak: formValues.enableRowBreak && formValues.rowBreak ? Number(formValues.rowBreak) : null,
          positionX: 50 + groups.length * 20,
          positionY: 50 + groups.length * 20,
          sortOrder: groups.length,
          startSeatNumber,
        });
        const created = res?.data ?? res;
        if (created) {
          setGroups((prev) => [...prev, created].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)));
          const usedSet = new Set(
            Array.from({ length: tableCount }, (_, i) => startSeatNumber + i)
          );
          setAvailableSeatNumbers((prev) =>
            prev.filter((n) => !usedSet.has(n)).sort((a, b) => a - b)
          );
          const newGuestTotal = (Number(totalGuestInGroup) || 0) + (Number(created.guestTotal) ?? gt);
          try {
            await updateEvent({ id: eventId, totalGuest: newGuestTotal });
            setTotalGuestInGroup(newGuestTotal);
          } catch (updateErr) {
            logger.error(updateErr, "CustomLayoutPanel update event totalGuest");
          }
          if (typeof onInfoModal === "function") {
            onInfoModal({ title: "สร้างกลุ่มสำเร็จ", type: "success" });
          }
          return true;
        }
      } catch (err) {
        logger.error(err, "CustomLayoutPanel create group");
        if (typeof onInfoModal === "function") {
          onInfoModal({
            title: "สร้างกลุ่มไม่สำเร็จ",
            description: err?.message || "ไม่สามารถสร้างกลุ่มได้",
            type: "error",
          });
        }
      }
    },
    [eventId, groups, groups.length, totalGuestInGroup, onInfoModal, getNextStartSeatNumber, checkTokenBeforeApi, availableSeatNumbers]
  );

  const handleDeleteGroup = useCallback(
    async (id) => {
      if (!id || !eventId) return;
      if (!checkTokenBeforeApi()) return;
      try {
        const group = groups.find((g) => g.id === id);
        const tableIds = new Set(
          getGroupTablesFlat(group || {}).map((t) => String(t?.id)).filter(Boolean)
        );
        if (tableIds.size > 0) {
          const seatBookingsRes = await allSeatBooking(eventId);
          const seatBookings = Array.isArray(seatBookingsRes?.data)
            ? seatBookingsRes.data
            : Array.isArray(seatBookingsRes)
              ? seatBookingsRes
              : [];
          const toUnassign = seatBookings.filter((b) =>
            tableIds.has(String(b?.eventTableId))
          );
          if (toUnassign.length > 0) {
            const guestById = new Map(
              (Array.isArray(guests) ? guests : [])
                .filter((g) => g?.id != null)
                .map((g) => [String(g.id), g])
            );
            const bulkPayload = toUnassign
              .map((seat) => {
                const guest = guestById.get(String(seat?.guestListId));
                const eventTableId = seat?.eventTableId;
                if (!guest?.id || !guest?.eventId || !eventTableId) return null;
                return {
                  guestId: guest.id,
                  eventTableId,
                  guest: {
                    id: guest.id,
                    guestName: guest.guestName || guest.name || "",
                    count: Number(guest.count || guest.pax || 1),
                    checkInStatus: "pending",
                    assignedStatus: false,
                    dietaryNotes: guest.dietaryNotes || guest.specialRequest || "",
                    importedFromExcel: guest.importedFromExcel || false,
                    guestGroupId: guest.guestGroupId || null,
                    eventId: guest.eventId,
                  },
                };
              })
              .filter(Boolean);
            if (bulkPayload.length > 0) {
              await updateBulkGuestList(bulkPayload);
            }
          }
        }
        await deleteEventTableGroup(id);
        const remainingGroups = groups.filter((g) => g.id !== id);
        setGroups(remainingGroups);
        setAvailableSeatNumbers([]);
        if (dragging?.groupId === id) setDragging(null);
        setSelectedGroupId((prev) => (prev === String(id) ? null : prev));
        await fetchGroups();
        await handleFetchGuestList(eventId);
        await handleFetchEventTables(eventId);
        if (typeof onInfoModal === "function") {
          onInfoModal({ title: "ลบกลุ่มสำเร็จ", type: "success" });
        }
      } catch (err) {
        logger.error(err, "CustomLayoutPanel delete group");
        if (typeof onInfoModal === "function") {
          onInfoModal({
            title: "ลบกลุ่มไม่สำเร็จ",
            description: err?.message || "ไม่สามารถลบกลุ่มได้",
            type: "error",
          });
        }
      }
    },
    [eventId, groups, guests, onInfoModal, dragging, checkTokenBeforeApi, fetchGroups, handleFetchGuestList, handleFetchEventTables]
  );

  const addGroupForm = useCallback(() => {
    setGroupForms((prev) => [...prev, DEFAULT_GROUP_FORM()]);
  }, []);

  const safePosition = useCallback((v, def = 50) => {
    const n = Number(v);
    return v != null && !Number.isNaN(n) ? n : def;
  }, []);

  const handleDragStart = useCallback((e, group) => {
    e.preventDefault();
    e.stopPropagation();
    const left = safePosition(group.positionX);
    const top = safePosition(group.positionY);
    const el = e.currentTarget;
    const w = el?.offsetWidth ?? 0;
    const h = el?.offsetHeight ?? 0;
    dragGroupSizeRef.current = { width: w, height: h };
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      left,
      top,
    };
    dragCurrentRef.current = { groupId: group.id, x: left, y: top };
    setDragging({ groupId: group.id, x: left, y: top });
  }, [safePosition]);

  const handleDragMove = useCallback((e) => {
    const start = dragStartRef.current;
    const { width: gw, height: gh } = dragGroupSizeRef.current;
    const maxX = Math.max(0, CANVAS_SIZE - gw);
    const maxY = Math.max(0, CANVAS_SIZE - gh);
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    const x = Math.max(0, Math.min(maxX, start.left + dx));
    const y = Math.max(0, Math.min(maxY, start.top + dy));
    dragCurrentRef.current = { ...dragCurrentRef.current, x, y };
    setDragging((prev) => (prev ? { ...prev, x, y } : null));
  }, []);

  const handleOpenTable = useCallback((tableNo, tableId = null) => {
    if (!eventId || !tableId) return;
    setActiveTable(tableNo);
    setActiveTableId(tableId);
  }, [eventId]);

  const handleDragEnd = useCallback(() => {
    const { groupId, x, y } = dragCurrentRef.current;
    if (!groupId) return;

    const start = dragStartRef.current;
    const dx = x - start.left;
    const dy = y - start.top;
    const moved = Math.abs(dx) > 5 || Math.abs(dy) > 5;

    if (!moved && lastMouseDownSeatRef.current && eventId) {
      const { tableNo, tableId } = lastMouseDownSeatRef.current;
      handleOpenTable(tableNo, tableId);
    }
    lastMouseDownSeatRef.current = null;

    setDragging(null);
    dragCurrentRef.current = { groupId: null, x: 0, y: 0 };
    const { width: gw, height: gh } = dragGroupSizeRef.current;
    const maxX = Math.max(0, CANVAS_SIZE - gw);
    const maxY = Math.max(0, CANVAS_SIZE - gh);
    const clampedX = Math.max(0, Math.min(maxX, x));
    const clampedY = Math.max(0, Math.min(maxY, y));
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, positionX: clampedX, positionY: clampedY } : g))
    );
  }, [eventId, handleOpenTable]);

  const [savingPositions, setSavingPositions] = useState(false);
  const handleSavePositions = useCallback(async () => {
    if (!eventId || groups.length === 0) return;
    if (!checkTokenBeforeApi()) return;
    setSavingPositions(true);
    try {
      const safePos = (v) => (v != null && !Number.isNaN(Number(v)) ? Number(v) : 0);
      const payload = groups.map((g) => ({
        id: g?.id ?? null,
        positionX: safePos(g?.positionX),
        positionY: safePos(g?.positionY),
      }));
      const bulkResult = await updateBulkTableGroup(payload);
      const results = Array.isArray(bulkResult?.data)
        ? bulkResult.data
        : Array.isArray(bulkResult)
          ? bulkResult
          : [];
      const failedItems = results.filter((item) => !item?.success);

      if (typeof onInfoModal === "function") {
        if (results.length > 0 && failedItems.length > 0) {
          const failedSummary = failedItems
            .slice(0, 3)
            .map((item) => `#${item?.id ?? "?"} ${item?.error ?? "อัปเดตไม่สำเร็จ"}`)
            .join(", ");
          const moreText = failedItems.length > 3 ? ` และอีก ${failedItems.length - 3} รายการ` : "";
          onInfoModal({
            title: failedItems.length === results.length ? "บันทึกตำแหน่งไม่สำเร็จ" : "บันทึกตำแหน่งบางรายการไม่สำเร็จ",
            description: `${failedSummary}${moreText}`,
            type: "error",
          });
        } else {
          onInfoModal({ title: "บันทึกตำแหน่งสำเร็จ", type: "success" });
        }
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel save positions");
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: "บันทึกตำแหน่งไม่สำเร็จ",
          description: err?.message || "ไม่สามารถบันทึกตำแหน่งได้",
          type: "error",
        });
      }
    } finally {
      setSavingPositions(false);
    }
  }, [eventId, groups, onInfoModal, checkTokenBeforeApi]);

  const handleCloseModal = useCallback(() => {
    setActiveTable(null);
    setActiveTableId(null);
  }, []);

  const handleFetchGuestListById = useCallback((id) => {
    if (!checkTokenBeforeApi()) return;
    return handleFetchGuestList(id || eventId);
  }, [handleFetchGuestList, eventId, checkTokenBeforeApi]);

  const { activeTableCapacity, activeIsLongTables } = useMemo(() => {
    if (!activeTableId) return { activeTableCapacity: 1, activeIsLongTables: false };
    for (const g of groups || []) {
      const table = getGroupTablesFlat(g).find((t) => t?.id != null && String(t.id) === String(activeTableId));
      if (table) {
        return {
          activeTableCapacity: Number(table.capacity) || Number(g.capacity) || 1,
          activeIsLongTables: ["long", "long-horizontal", "long-one-side", "long-with-head"].includes(getTableTypeValue(g)),
        };
      }
    }
    return { activeTableCapacity: 1, activeIsLongTables: false };
  }, [activeTableId, groups]);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => handleDragMove(e);
    const onUp = () => handleDragEnd();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, handleDragMove, handleDragEnd]);

  const handleStageDragStart = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = e.currentTarget;
    const w = el?.offsetWidth ?? 0;
    stageDragSizeRef.current = w;
    stageDragStartRef.current = { clientX: e.clientX, left: stagePositionX };
    setStageDragging(true);
  }, [stagePositionX]);

  const handleStageDragMove = useCallback((e) => {
    const start = stageDragStartRef.current;
    const w = stageDragSizeRef.current;
    const maxX = Math.max(0, CANVAS_SIZE - w);
    const dx = e.clientX - start.clientX;
    const x = Math.max(0, Math.min(maxX, start.left + dx));
    stagePositionXRef.current = x;
    setStagePositionX(x);
  }, []);

  const handleStageDragEnd = useCallback(() => {
    setStageDragging(false);
    if (currentStageId) {
      setStagePositionDirty(true);
    }
  }, [currentStageId]);

  const handleSaveStagePosition = useCallback(async () => {
    if (!currentStageId || !eventId || !checkTokenBeforeApi()) return;
    setSavingStagePosition(true);
    try {
      const posX = stagePositionXRef.current;
      await updateEventStage(currentStageId, {
        positionX: posX,
        positionY: 0,
        width: STAGE_BUTTON_WIDTH,
        height: 50,
      });
      setStagePositionDirty(false);
      if (typeof onInfoModal === "function") {
        onInfoModal({ title: "บันทึกตำแหน่ง Stage สำเร็จ", type: "success" });
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel update stage position");
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: "อัปเดตตำแหน่ง Stage ไม่สำเร็จ",
          description: err?.message || "ไม่สามารถบันทึกตำแหน่ง Stage ได้",
          type: "error",
        });
      }
    } finally {
      setSavingStagePosition(false);
    }
  }, [currentStageId, eventId, checkTokenBeforeApi, onInfoModal]);

  const handleEditStageTitle = useCallback(() => {
    setIsEditingStage(true);
  }, []);

  const handleSaveStageTitle = useCallback(async (valueFromForm) => {
    if (!currentStageId || !eventId || !checkTokenBeforeApi()) return;
    const titleToSave = (valueFromForm && String(valueFromForm).trim()) || "STAGE";
    setSavingStageTitle(true);
    try {
      await updateEventStage(currentStageId, { stageTitle: titleToSave });
      setStageTitle(titleToSave);
      setIsEditingStage(false);
      if (typeof onInfoModal === "function") {
        onInfoModal({ title: "บันทึกชื่อ Stage สำเร็จ", type: "success" });
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel update stage title");
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: "บันทึกชื่อ Stage ไม่สำเร็จ",
          description: err?.message || "ไม่สามารถบันทึกชื่อ Stage ได้",
          type: "error",
        });
      }
    } finally {
      setSavingStageTitle(false);
    }
  }, [currentStageId, eventId, checkTokenBeforeApi, onInfoModal]);

  const handleCancelStageEdit = useCallback(() => {
    // ปิดโหมดแก้ไขชื่อ Stage กลับไปใช้ค่า stageTitle เดิม
    setIsEditingStage(false);
  }, []);

  const handleToggleStageDisabled = useCallback(async () => {
    if (!currentStageId || !eventId || !checkTokenBeforeApi()) return;
    const nextIsDisable = !isStageDisabled;
    setSavingStageDisabled(true);
    try {
      await updateEventStage(currentStageId, { isDisable: nextIsDisable });
      setIsStageDisabled(nextIsDisable);
      await fetchStages();
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: nextIsDisable ? "ปิดการใช้งาน Stage สำเร็จ" : "เปิดการใช้งาน Stage สำเร็จ",
          type: "success",
        });
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel update stage isDisable");
      if (typeof onInfoModal === "function") {
        onInfoModal({
          title: "เปลี่ยนสถานะ Stage ไม่สำเร็จ",
          description: err?.message || "ไม่สามารถอัปเดตสถานะ Stage ได้",
          type: "error",
        });
      }
    } finally {
      setSavingStageDisabled(false);
    }
  }, [currentStageId, eventId, checkTokenBeforeApi, isStageDisabled, onInfoModal, fetchStages]);

  const handleExportToPng = useCallback(async () => {
    const el = exportContentRef.current;
    if (!el || loading) return;
    setIsExportingPng(true);
    try {
      // รอให้ React render สถานะ isExportingPng เพื่อปิด highlight / isFull บนไอคอนก่อน export
      await new Promise((resolve) => setTimeout(resolve, 120));
      const exportWidth = Math.ceil(el.scrollWidth || el.offsetWidth || el.getBoundingClientRect().width || 0);
      const exportHeight = Math.ceil(el.scrollHeight || el.offsetHeight || el.getBoundingClientRect().height || 0);
      if (!exportWidth || !exportHeight) {
        throw new Error("ไม่พบขนาด layout สำหรับ export");
      }
      // จำกัดขนาด output เพื่อเลี่ยง canvas ใหญ่เกินบน Windows (มักได้รูปว่าง)
      const MAX_EXPORT_DIMENSION = 12000;
      const MAX_EXPORT_PIXELS = 80_000_000;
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
        onclone: (clonedDoc) => {
          const clonedRoot = clonedDoc.querySelector("[data-export-root='true']");
          if (clonedRoot instanceof HTMLElement) {
            clonedRoot.style.transform = "none";
            clonedRoot.style.transformOrigin = "0 0";
          }
        },
        ignoreElements: (node) => node?.getAttribute?.("data-export-ignore") === "true",
      });
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `seating-layout-${eventId || "export"}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      if (typeof onInfoModal === "function") {
        onInfoModal({ title: "บันทึก PNG สำเร็จ", type: "success" });
      }
    } catch (err) {
      logger.error(err, "CustomLayoutPanel export to PNG");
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
  }, [loading, eventId, onInfoModal]);

  useEffect(() => {
    if (!stageDragging) return;
    const onMove = (e) => handleStageDragMove(e);
    const onUp = () => handleStageDragEnd();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [stageDragging, handleStageDragMove, handleStageDragEnd]);

  const getScrollableTargetByAxis = useCallback((startEl, axis = "x") => {
    if (!startEl) return null;
    let el = startEl;
    while (el) {
      if (axis === "x" && el.scrollWidth > el.clientWidth + 1) return el;
      if (axis === "y" && el.scrollHeight > el.clientHeight + 1) return el;
      el = el.parentElement;
    }
    return startEl;
  }, []);

  const handleLayoutPanStart = useCallback((e) => {
    if (e.button !== 0) return;
    if (dragging || stageDragging || isEditingStage) return;

    const target = e.target;
    if (!(target instanceof Element)) return;
    if (target.closest("button, input, textarea, select, option, a, label, [contenteditable='true'], [data-export-ignore='true']")) return;
    if (target.closest("[data-layout-drag='group'], [data-layout-drag='stage']")) return;

    const el = layoutScrollRef.current;
    if (!el) return;
    const xTarget = getScrollableTargetByAxis(el, "x");
    const yTarget = getScrollableTargetByAxis(el, "y");
    layoutPanTargetsRef.current = { x: xTarget, y: yTarget };

    layoutPanStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      scrollLeft: xTarget?.scrollLeft ?? 0,
      scrollTop: yTarget?.scrollTop ?? 0,
    };
    setIsLayoutPanning(true);
    e.preventDefault();
  }, [dragging, stageDragging, isEditingStage, getScrollableTargetByAxis]);

  const handleLayoutPanMove = useCallback((e) => {
    const { x: xTarget, y: yTarget } = layoutPanTargetsRef.current;
    if (!xTarget && !yTarget) return;
    const start = layoutPanStartRef.current;
    const dx = e.clientX - start.clientX;
    const dy = e.clientY - start.clientY;
    if (xTarget) xTarget.scrollLeft = start.scrollLeft - dx;
    if (yTarget) yTarget.scrollTop = start.scrollTop - dy;
    e.preventDefault();
  }, []);

  const handleLayoutPanEnd = useCallback(() => {
    layoutPanTargetsRef.current = { x: null, y: null };
    setIsLayoutPanning(false);
  }, []);

  useEffect(() => {
    if (!isLayoutPanning) return;
    const onMove = (e) => handleLayoutPanMove(e);
    const onUp = () => handleLayoutPanEnd();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [isLayoutPanning, handleLayoutPanMove, handleLayoutPanEnd]);

  const handleContainerClick = useCallback((e) => {
    const groupItem = e.target.closest("[data-group-item]");
    if (groupItem) {
      const groupId = groupItem.getAttribute("data-group-id");
      setSelectedGroupId(groupId);
    } else {
      setSelectedGroupId(null);
    }
  }, []);



  return (
    <PreviewCard style={{ minHeight: "80vh", display: "flex", flexDirection: "column", gap: 16 }} onClick={handleContainerClick}>
      <PreviewHeader>
        <ButtonGroup>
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

          <PrimaryButton
            type="button"
            disabled={!eventId || isPackageExpired}
            $isActive={showSearchSection}
            onClick={() => {
              if (showSearchSection) {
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
              setShowSearchSection((prev) => !prev);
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

      <TwoColumnLayout>
        <FormColumnContainer>
          <SectionTitle>จัดผังแบบกำหนดเอง (Custom Layout)</SectionTitle>
          <FormColumn>
            {!eventId && (
              <FormColumnOverlay>
                กรุณา "บันทึก" รายละเอียดอีเวนท์ก่อนจัดการส่วนนี้
              </FormColumnOverlay>
            )}
            {groupForms.map((form) => (
              <Formik
                key={form.formId}
                initialValues={form}
                enableReinitialize
                validate={(values) => {
                  const errors = GROUP_FORM_VALIDATE(values);
                  const max = maxGuest != null ? Number(maxGuest) : null;
                  const currentTotal = totalGuestInGroup != null ? Number(totalGuestInGroup) : 0;
                  const remaining = max != null ? max - currentTotal : null;
                  const guestTotalNum =
                    values.guestTotal != null && values.guestTotal !== ""
                      ? Number(values.guestTotal)
                      : 0;
                  if (
                    remaining != null &&
                    !Number.isNaN(guestTotalNum) &&
                    remaining >= 0 &&
                    guestTotalNum > remaining
                  ) {
                    errors.guestTotal = `จำนวนแขกที่เพิ่มได้ไม่เกิน ${remaining} คน`;
                  }
                  const cap = values.capacity != null && values.capacity !== "" ? Number(values.capacity) : NaN;
                  if (!Number.isNaN(guestTotalNum) && guestTotalNum > 0 && !Number.isNaN(cap) && cap > 0 && guestTotalNum < cap) {
                    errors.guestTotal = errors.guestTotal || "จำนวนคนในกลุ่มต้องมากกว่าหรือเท่ากับจำนวนคน/โต๊ะ";
                  }
                  if (values.tableType === "long-with-head") {
                    if (!Number.isNaN(cap) && cap > 0 && cap % 2 === 0) {
                      errors.capacity = "กรณีเลือกมีหัวโต๊ะจำนวนต้องเป็นเลขคี่เท่านั้น";
                    }
                    if (
                      !Number.isNaN(guestTotalNum) &&
                      guestTotalNum > 0 &&
                      !Number.isNaN(cap) &&
                      cap > 0 &&
                      guestTotalNum % cap !== 0
                    ) {
                      errors.guestTotal = "จำนวนคนในกลุ่มต้องหารจำนวนคน/โต๊ะลงตัว";
                    }
                  }
                  return errors;
                }}
                onSubmit={async (values, { resetForm }) => {
                  const success = await handleCreateGroup(values);
                  if (success) resetForm();
                }}
              >
                {(formik) => (
                  <GroupFormCard>
                    <SectionTitleForm>สร้างประเภทโต๊ะ/ที่นั่ง</SectionTitleForm>

                    <FormField style={{ gridColumn: "1 / -1" }}>
                      <AppInput
                        formik={formik}
                        name="groupName"
                        label="ชื่อกลุ่ม"
                        type="text"
                        placeholder="เช่น กลุ่ม VIP, โต๊ะหลัก"
                        required
                      />
                    </FormField>
                    <FormField>
                      <AppInput
                        formik={formik}
                        name="tableType"
                        label="ประเภทโต๊ะ"
                        type="select"
                        required
                        data={[
                          { id: "long", name: "โต๊ะยาวแนวตั้ง (Long Table)" },
                          { id: "long-with-head", name: "โต๊ะยาวแนวตั้งมีหัวโต๊ะ (Long Table With Head)" },
                          { id: "round", name: "โต๊ะกลม (Round Table)" },
                          { id: "long-horizontal", name: "โต๊ะยาวแนวนอน (Long Table Horizontal)" },
                          { id: "long-one-side", name: "โต๊ะยาวแนวนอนฝั่งเดียว (Long Table One Side)" },
                        ]}
                        placeholder="เลือกประเภทโต๊ะ"
                      />
                    </FormField>
                    <FormGrid $columns={2}>
                      <FormField>
                        <AppInput
                          formik={formik}
                          name="guestTotal"
                          label={`จำนวนคนในกลุ่มนี้ ${maxGuest != null && totalGuestInGroup != null
                            ? `เพิ่มได้อีก ${Math.max(0, Number(maxGuest) - Number(totalGuestInGroup))} คน`
                            : maxGuest != null
                              ? `เพิ่มได้อีก ${Number(maxGuest)} คน`
                              : undefined
                            }`}
                          type="number"
                          placeholder="เช่น 100"
                          required

                        />
                      </FormField>
                      <FormField>
                        <AppInput
                          formik={formik}
                          name="capacity"
                          label="จำนวนคน/โต๊ะ"
                          type="number"
                          placeholder="เช่น 10"
                          required
                        />
                      </FormField>

                    </FormGrid>

                    <FormGrid $columns={2}>
                      {formik.values.tableType === "round" && (
                        <FormField>
                          <AppInput
                            formik={formik}
                            name="seatPerColumn"
                            label="จำนวนที่นั่งต่อคอลัมน์"
                            type="number"
                            placeholder="เช่น 2"
                          />
                        </FormField>
                      )}
                      {formik.values.tableType === "round" && (
                        <>
                          <FormField>
                            <AppInput
                              formik={formik}
                              name="columns"
                              label="จำนวนคอลัมน์"
                              type="number"
                              placeholder="จำนวนคอลัมน์"
                            />
                          </FormField>

                          <div>
                            <FormField>
                              <AppInput
                                formik={formik}
                                name="rowBreak"
                                label="แถวแนวนอนที่ต้องการแบ่ง"
                                type="number"
                                placeholder="0"
                                disabled={!formik.values.enableRowBreak}
                              />
                            </FormField>
                            <FormField>
                              <AppInput
                                formik={formik}
                                name="enableRowBreak"
                                label="เปิดใช้งาน"
                                type="checkbox"
                                onChange={(val) => {
                                  formik.setFieldValue("enableRowBreak", val);
                                  if (!val) formik.setFieldValue("rowBreak", 0);
                                }}
                              />
                            </FormField>
                          </div>
                        </>
                      )}
                    </FormGrid>
                    <ButtonContainer>
                      <CreateGroupButton
                        type="button"
                        onClick={() => formik.handleSubmit()}
                        disabled={
                          !eventId ||
                          !formik.values.groupName?.trim() ||
                          !formik.values.guestTotal ||
                          !formik.values.capacity ||
                          Number(formik.values.guestTotal) < Number(formik.values.capacity) ||
                          !!formik.errors.capacity ||
                          !!formik.errors.guestTotal
                        }
                      >
                        สร้าง
                      </CreateGroupButton>
                    </ButtonContainer>
                  </GroupFormCard>
                )}
              </Formik>
            ))}

            {groups.length > 0 ? (
              <GroupListContainer>
                <SectionTitleForm>{`กลุ่มที่สร้างแล้ว ${groups.length} กลุ่ม`}</SectionTitleForm>
                <ListContainer>
                  <GroupList>
                    {groups.map((g) => {
                      const tableCount = getGroupTablesFlat(g).length || Math.floor((g.guestTotal || 0) / (g.capacity || 1));
                      return (
                        <GroupItem
                          key={g.id}
                          data-group-item
                          data-group-id={g.id}
                          $isHighlighted={selectedGroupId != null && String(selectedGroupId) === String(g.id)}
                        >
                          <GroupItemInfo>
                            <GroupItemType>
                              {`${g.groupName ? g.groupName : ""}`} <GroupTableType>{`( ${getTableTypeLabel(getTableTypeValue(g))} )`}</GroupTableType>
                            </GroupItemType>
                            <GroupItemStat>{`จำนวนทั้งหมด ${g.guestTotal} คน | จำนวน ${tableCount} โต๊ะ ( ${g.capacity} คน/โต๊ะ )`}</GroupItemStat>
                          </GroupItemInfo>
                          <DeleteBtn
                            type="button"
                            onClick={() => setDeleteConfirmGroupId(g.id)}
                          >
                            ลบ
                          </DeleteBtn>
                        </GroupItem>
                      );
                    })}
                  </GroupList>
                </ListContainer>
              </GroupListContainer>
            ) : (
              <GroupListEmptyState>
                ยังไม่มีกลุ่มโต๊ะ/ที่นั่ง
              </GroupListEmptyState>
            )}

          </FormColumn>
        </FormColumnContainer>

        {/* ฝั่งขวา: พื้นที่จัดผัง */}
        <PreviewColumn>
          <div>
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
                <TextItem>{`วันที่  ${formattedEventDate || "Day / Month / Year"}`}</TextItem>
              )}
              {seatDetailData?.location && (
                <TextItem>{`${seatDetailData?.location ? "สถานที่: " + seatDetailData?.location : "สถานที่"}`}</TextItem>
              )}
              <PreviewSubHeader>
                <CaptionContainer>
                  <CaptionRow>
                    <PreviewCaption>
                      <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24">
                        <path fill="#007fff" d="m21.96 9.73l-1.43-5a.996.996 0 0 0-.96-.73H4.43c-.45 0-.84.3-.96.73l-1.43 5c-.18.63.3 1.27.96 1.27h2.2l-1.05 7.88a.989.989 0 1 0 1.96.26L6.67 15h10.67l.55 4.14a1 1 0 0 0 .98.86c.6 0 1.06-.53.98-1.12L18.8 11H21c.66 0 1.14-.64.96-1.27M6.93 13l.27-2h9.6l.27 2z"></path>
                      </svg>
                      {`${groups.length || 0} กลุ่ม`}
                    </PreviewCaption>
                    <PreviewCaption>
                      <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24">
                        <path fill="#007fff" d="M1 18q-.425 0-.712-.288T0 17v-.575q0-1.075 1.1-1.75T4 14q.325 0 .625.013t.575.062q-.35.525-.525 1.1t-.175 1.2V18zm6 0q-.425 0-.712-.288T6 17v-.625q0-.8.438-1.463t1.237-1.162T9.588 13T12 12.75q1.325 0 2.438.25t1.912.75t1.225 1.163t.425 1.462V17q0 .425-.287.713T17 18zm12.5 0v-1.625q0-.65-.162-1.225t-.488-1.075q.275-.05.563-.062T20 14q1.8 0 2.9.663t1.1 1.762V17q0 .425-.288.713T23 18zM4 13q-.825 0-1.412-.587T2 11q0-.85.588-1.425T4 9q.85 0 1.425.575T6 11q0 .825-.575 1.413T4 13m16 0q-.825 0-1.412-.587T18 11q0-.85.588-1.425T20 9q.85 0 1.425.575T22 11q0 .825-.575 1.413T20 13m-8-1q-1.25 0-2.125-.875T9 9q0-1.275.875-2.137T12 6q1.275 0 2.138.863T15 9q0 1.25-.862 2.125T12 12"></path>
                      </svg>
                      {`${customTotalGuest || 0} คน`}
                    </PreviewCaption>
                    {/* <PreviewCaption>
                      <svg xmlns="http://www.w3.org/2000/svg" width={26} height={26} viewBox="0 0 24 24">
                        <g fill="none">
                          <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                          <path fill="#007fff" d="M16 14a5 5 0 0 1 4.995 4.783L21 19v1a2 2 0 0 1-1.85 1.995L19 22H5a2 2 0 0 1-1.995-1.85L3 20v-1a5 5 0 0 1 4.783-4.995L8 14zM12 2a5 5 0 1 1 0 10a5 5 0 0 1 0-10"></path>
                        </g>
                      </svg>
                      {`${customTotalSeats || 0} ที่นั่ง`}
                    </PreviewCaption> */}
                    <PreviewCaption>
                      <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                        <path fill="#007fff" fillRule="evenodd" d="M14.748 0a1.75 1.75 0 0 0-1.75 1.75v4.5c0 .966.784 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-4.5A1.75 1.75 0 0 0 22.248 0zm0 10a1.75 1.75 0 0 0-1.75 1.75v10.5c0 .967.784 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-10.5a1.75 1.75 0 0 0-1.75-1.75zM.002 1.75C.002.784.785 0 1.752 0h7.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 9.252 14h-7.5a1.75 1.75 0 0 1-1.75-1.75zM1.752 16a1.75 1.75 0 0 0-1.75 1.75v4.5c0 .966.783 1.75 1.75 1.75h7.5a1.75 1.75 0 0 0 1.75-1.75v-4.5a1.75 1.75 0 0 0-1.75-1.75z" clipRule="evenodd"></path>
                      </svg>
                      จัดผังแบบกำหนดเอง
                    </PreviewCaption>
                  </CaptionRow>
                </CaptionContainer>
              </PreviewSubHeader>
            </TitleContainer>

            {/* Search Section */}
            {showSearchSection && (
              <ContainerSearchSection>
                <SearchSection>
                  <SearchForm onSubmit={handleSearchSubmit}>
                    <SearchInputWrapper ref={suggestionContainerRef}>
                      <SearchIcon>
                        <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                          <path fill="currentColor" d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14"></path>
                        </svg>
                      </SearchIcon>
                      <SearchInput type="text" placeholder="ค้นหาชื่อ..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                      {searchTerm.trim() ? (
                        <SearchClearButton type="button" aria-label="ล้างคำค้นหา" onClick={handleClearSearch}>
                          <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </SearchClearButton>
                      ) : null}
                      {showSuggestions && suggestions.length > 0 ? (
                        <SearchSuggestions>
                          {suggestions.map((guest) => (
                            <SearchSuggestionItem key={guest.id ?? guest._searchKey ?? guest._displayName} onClick={() => handleSuggestionSelect(guest)}>
                              {guest._displayName || guest.name || "-"}
                              {guest._tableName ? <SearchSuggestionMeta>เลขที่นั่ง {guest._tableName}</SearchSuggestionMeta> : null}
                            </SearchSuggestionItem>
                          ))}
                        </SearchSuggestions>
                      ) : null}
                    </SearchInputWrapper>
                    <SearchButton type="submit" disabled={!searchTerm.trim()}>
                      <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                        <path fill="currentColor" d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14"></path>
                      </svg>
                    </SearchButton>
                  </SearchForm>
                  {searchError && <SearchError>{searchError}</SearchError>}
                </SearchSection>
                {uniqueGuestGroups.length > 0 && (
                  <FilterSection>
                    <FilterSelectWrapper>
                      <FilterSelect id="group-filter" value={selectedGroupFilter} onChange={handleGroupFilterChange} onFocus={handleFilterSelectFocus} onBlur={handleFilterSelectBlur} $hasClearButton={!!selectedGroupFilter}>
                        <option value="">กรองตามกลุ่ม</option>
                        {uniqueGuestGroups.map((group, index) => {
                          const groupId = group.id || "";
                          const groupName = group.name || groupId || "";
                          return <option key={groupId || groupName || index} value={groupId || groupName}>{groupName}</option>;
                        })}
                      </FilterSelect>
                      {selectedGroupFilter ? (
                        <FilterClearButton type="button" aria-label="ล้างตัวกรอง" onClick={handleClearGroupFilter}>
                          <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </FilterClearButton>
                      ) : (
                        <FilterChevronIcon $isOpen={isFilterSelectOpen}>
                          <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
                    <TextResultTableName>เลขที่นั่ง</TextResultTableName>
                    <TextResultTable>{highlightedTableNames[0] || ""}</TextResultTable>
                  </IconResultContainer>
                  <TextResultContainer>
                    <TextResultGroup>
                      <TextResultSubtitle>
                        <TextBold>ชื่อ : </TextBold>
                        {searchResults[0]._displayName}
                      </TextResultSubtitle>
                      <TextResultSubtitle>
                        <TextBold>กลุ่ม : </TextBold>
                        {searchResults[0].guestGroup ? (typeof searchResults[0].guestGroup === "object" ? searchResults[0].guestGroup.name || searchResults[0].guestGroup.id || "-" : searchResults[0].guestGroup) : searchResults[0]._groupName || "-"}
                      </TextResultSubtitle>
                    </TextResultGroup>
                    <TextResultSubtitle>
                      <TextBold>หมายเหตุ : </TextBold>
                      {searchResults[0].dietaryNotes ? searchResults[0].dietaryNotes : searchResults[0]._specialRequest || "-"}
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
                    <span style={{ color: "#bb0101" }}>*</span> กดที่เลขเพื่อจัดการที่นั่ง
                  </TextRight>
                )}
              </div>
            </TableGroupText>
          </div>
          <PreviewBody $isFrontCenterStage $isLongTables={false} $isCenterStage={false} style={{ flex: 1, minHeight: 400, position: "relative" }}>
            <LayoutScrollArea
              ref={layoutScrollRef}
              $isCenterStage={false}
              onMouseDown={handleLayoutPanStart}
              style={{
                position: "relative",
                zIndex: 1,
                minHeight: 500,
                display: "block",
                cursor: isLayoutPanning ? "grabbing" : "grab",
                userSelect: isLayoutPanning ? "none" : "auto",
              }}
            >
              {(() => {
                const stageHeight = (stagePositionDirty || isEditingStage) ? 82 : 50;
                const contentWidth = CANVAS_SIZE;
                const contentHeight = CANVAS_SIZE;
                return (
                  <div
                    style={{
                      padding: "16px 0px",
                      width: contentWidth * zoomLevel,
                      height: contentHeight * zoomLevel,
                      minHeight: contentHeight * zoomLevel,
                      backgroundImage: eventBackgroundImage ? `url("${eventBackgroundImage}")` : "none",
                      backgroundSize: "contain",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }}
                  >
                    <div
                      ref={exportContentRef}
                      data-export-root="true"
                      style={{
                        transform: `scale(${zoomLevel})`,
                        transformOrigin: "0 0",
                        width: contentWidth,
                        height: contentHeight,
                        minHeight: contentHeight,
                        background: "transparent",
                        position: "relative",
                      }}
                    >
                      {loading ? (
                        <LoadingText>กำลังโหลดกลุ่ม...</LoadingText>
                      ) : (
                        <CanvasInner>
                          {!stageShowIcon && (
                            <StageArea
                              $matchTablesWidth
                              style={{
                                width: CANVAS_SIZE,
                                minWidth: CANVAS_SIZE,
                                height: stageHeight,
                                margin: "0px auto 16px ",
                                position: "relative",
                                top: 0,
                                left: 0,
                                zIndex: 2,
                                overflow: "visible",
                              }}
                            >

                              <StageWrapper style={{ left: `${stagePositionX}px` }}>
                                <StageButton
                                  data-layout-drag="stage"
                                  onMouseDown={!isEditingStage ? handleStageDragStart : undefined}
                                  style={{
                                    cursor: stageDragging ? "grabbing" : isEditingStage ? "default" : "grab",
                                    userSelect: "none",
                                  }}
                                >
                                  {isEditingStage ? (
                                    <StageTitleEditForm
                                      initialValue={stageTitle}
                                      onSave={handleSaveStageTitle}
                                      onCancel={handleCancelStageEdit}
                                      saving={savingStageTitle}
                                    />
                                  ) : (
                                    <StageDisplayRow>
                                      <span>{stageTitle}</span>
                                      <StageEditIcon
                                        type="button"
                                        data-export-ignore="true"
                                        onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          handleEditStageTitle();
                                        }}
                                        title="แก้ไขชื่อ Stage"
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                                          <path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83l3.75 3.75l1.83-1.83z"></path>
                                        </svg>
                                      </StageEditIcon>
                                    </StageDisplayRow>
                                  )}
                                </StageButton>
                                {stagePositionDirty && (
                                  <StageSaveIcon
                                    type="button"
                                    data-export-ignore="true"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleSaveStagePosition();
                                    }}
                                    disabled={savingStagePosition}
                                    title="บันทึกตำแหน่ง Stage"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
                                      <path fill="#01c11c" d="M8.5 3.75v1.897c0 .46.375.838.844.838h5.312a.84.84 0 0 0 .844-.838v-1.83a2.5 2.5 0 0 0-.57-.067zm8.813 18H6.688a3.93 3.93 0 0 1-3.938-3.927V6.176A3.93 3.93 0 0 1 6.688 2.25h8.242a3.95 3.95 0 0 1 2.783 1.15l2.383 2.374A3.92 3.92 0 0 1 21.25 8.55v9.272a3.93 3.93 0 0 1-3.937 3.927m-1.813-1.5v-4.015a.84.84 0 0 0-.844-.838H9.344a.84.84 0 0 0-.844.838v4.015z"></path>
                                    </svg>
                                  </StageSaveIcon>
                                )}
                              </StageWrapper>
                            </StageArea>
                          )
                          }
                          <CanvasPlacement ref={containerRef}>
                            <CanvasGridOverlay aria-hidden="true" data-export-ignore="true" />
                            {(() => {
                              let acc = 1;
                              const startOffsets = groupsWithTables.map((g) => {
                                const start = acc;
                                const tableCount = getGroupTablesFlat(g).length || Math.floor((g.guestTotal || 0) / (g.capacity || 1)) || 0;
                                const total = g.tableType === "round" ? tableCount : g.tableType === "long-with-head" ? (Number(g.guestTotal) || tableCount * (g.capacity || 1)) : tableCount * (g.capacity || 1);
                                acc += total;
                                return start;
                              });
                              return groupsWithTables.map((group, index) => {
                                const isDragging = dragging?.groupId === group.id;
                                const left = safePosition(isDragging ? dragging?.x : group.positionX);
                                const top = safePosition(isDragging ? dragging?.y : group.positionY);
                                return (
                                  <GroupBlockWrapper
                                    key={group.id}
                                    data-layout-drag="group"
                                    onMouseDown={(e) => handleDragStart(e, group)}
                                    $isDragging={isDragging}
                                    $isHighlighted={selectedGroupId != null && String(selectedGroupId) === String(group.id)}
                                    style={{
                                      position: "absolute",
                                      left: `${left}px`,
                                      top: `${top}px`,
                                      cursor: isDragging ? "grabbing" : "grab",
                                      userSelect: "none",
                                      pointerEvents: "auto",
                                      zIndex: isDragging ? 10 : 1,
                                    }}
                                  >
                                    <GroupBlockContent
                                      group={group}
                                      startSeatOffset={startOffsets[index]}
                                      onSeatClick={handleOpenTable}
                                      eventId={eventId}
                                      isTableHighlighted={isTableHighlighted}
                                      isTableFilterHighlighted={isTableFilterHighlighted}
                                      getTableAvailable={getTableAvailable}
                                      lastMouseDownSeatRef={lastMouseDownSeatRef}
                                      seatDetailData={seatDetailData}
                                      isExportingPng={isExportingPng}
                                    />
                                  </GroupBlockWrapper>
                                );
                              });
                            })()}
                          </CanvasPlacement>
                        </CanvasInner>
                      )}
                    </div>
                  </div>
                );
              })()}
            </LayoutScrollArea>
            <ZoomControls>
              <ZoomBtn
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(2, z + 0.25))}
                disabled={zoomLevel >= 2}
                title="ซูมเข้า"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><path fill="#007fff" d="M18 12.998h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5v-5a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2"></path></svg>
              </ZoomBtn>
              <ZoomBtn
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                disabled={zoomLevel <= 0.5}
                title="ซูมออก"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><path fill="#007fff" d="M18 12.998H6a1 1 0 0 1 0-2h12a1 1 0 0 1 0 2"></path></svg>
              </ZoomBtn>
            </ZoomControls>
            <DownloadControls>
              {/* ---- Save Position Button ---- */}
              <SavePositionButton
                type="button"
                onClick={handleSavePositions}
                disabled={savingPositions}
              >
                {savingPositions ? "กำลังบันทึก..." : "บันทึกตำแหน่งโต๊ะ"}
              </SavePositionButton>
              {/* ---- Save Position Button ---- */}
              <StageToggleButton
                type="button"
                role="switch"
                aria-checked={!isStageDisabled}
                aria-label="เปิดหรือปิดการใช้งาน Stage"
                onClick={handleToggleStageDisabled}
                disabled={!currentStageId || savingStageDisabled}
              >
                <StageToggleText>
                  <span>แสดง icon Stage</span>
                </StageToggleText>
                <StageToggleTrack $checked={!isStageDisabled}>
                  <StageToggleThumb $checked={!isStageDisabled} />
                </StageToggleTrack>
              </StageToggleButton>
              <ExportPngBtn
                type="button"
                onClick={handleExportToPng}
                disabled={loading || isExportingPng}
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
          </PreviewBody>
        </PreviewColumn>
      </TwoColumnLayout>

      <QRCodeModal
        open={isQRCodeModalOpen}
        eventId={eventId}
        onClose={() => setIsQRCodeModalOpen(false)}
      />

      <TableAssignmentModal
        eventId={eventId}
        activeTable={activeTable}
        activeTableId={activeTableId}
        capacity={activeTableCapacity}
        guests={guests}
        guestGroups={guestGroups}
        onRefreshGuestList={handleFetchGuestListById}
        onClose={handleCloseModal}
        isLongTables={activeIsLongTables}
      />

      <AlertComponent
        open={!!deleteConfirmGroupId}
        type="confirm"
        title="ลบกลุ่มโต๊ะ"
        description="ลบกลุ่มโต๊ะจะทำให้รายชื่อที่จัดลงไปแล้วถูกลบออก"
        confirmButtonLabel="ลบ"
        confirmLoading={isDeletingGroup}
        onConfirm={async () => {
          if (deleteConfirmGroupId) {
            setIsDeletingGroup(true);
            try {
              await handleDeleteGroup(deleteConfirmGroupId);
              setDeleteConfirmGroupId(null);
            } finally {
              setIsDeletingGroup(false);
            }
          }
        }}
        onClose={() => !isDeletingGroup && setDeleteConfirmGroupId(null)}
      />
    </PreviewCard>
  );
}

/** แสดงกลุ่มเดียว: โต๊ะวง = grid ของ RoundTableIcon, โต๊ะยาว = LongTable style แบบ TableLayout */
/** startSeatOffset = เลขเริ่มต้นของกลุ่มนี้ (เรียงต่อจากกลุ่มก่อน; ถ้าไม่มีกลุ่มก่อน = 1) */
/** lastMouseDownSeatRef = เก็บ { tableNo, tableId } เมื่อ mousedown บนที่นั่ง เพื่อแยก click vs drag */
function GroupBlockContent({ group, startSeatOffset = 1, onSeatClick, eventId, isTableHighlighted, isTableFilterHighlighted, getTableAvailable, lastMouseDownSeatRef, seatDetailData, isExportingPng = false }) {
  const tablesGrouped = getGroupTablesGrouped(group, { seatDetailData });
  const tablesFlat = getGroupTablesFlat(group);
  const count = tablesFlat.length || Math.floor((group.guestTotal || 0) / (group.capacity || 1)) || 0;
  const tableType = getTableTypeValue(group);
  const isRound = tableType === "round";
  const isLongHorizontal = tableType === "long-horizontal";
  const isLongOneSide = tableType === "long-one-side";
  const isLongWithHead = tableType === "long-with-head";
  const offset = Math.max(1, Number(startSeatOffset) || 1);
  const canClick = !!eventId && typeof onSeatClick === "function";
  const isSeatHighlighted = useCallback((tableId, tableNo) => {
    if (isExportingPng) return false;
    if (typeof isTableHighlighted !== "function") return false;
    return isTableHighlighted(tableId, tableNo);
  }, [isExportingPng, isTableHighlighted]);
  const isSeatFilterHighlighted = useCallback((tableId, tableNo) => {
    if (isExportingPng) return false;
    if (typeof isTableFilterHighlighted !== "function") return false;
    return isTableFilterHighlighted(tableId, tableNo);
  }, [isExportingPng, isTableFilterHighlighted]);

  const handleSeatMouseDown = (tableNo, tableId) => {
    if (canClick && lastMouseDownSeatRef) {
      lastMouseDownSeatRef.current = { tableNo, tableId };
    }
  };

  if (isRound) {
    const rowBreak = Math.max(Math.floor(Number(group.rowBreak) || 0), 0);
    return (
      <TablesGrid>
        {tablesGrouped.map((rowColumns, rowIndex) => {
          const shouldInsertBreak =
            rowBreak > 0 &&
            (rowIndex + 1) % rowBreak === 0 &&
            rowIndex < tablesGrouped.length - 1;
          return (
            <React.Fragment key={rowIndex}>
              <TablesRow key={`row-${rowIndex}`} $columns={Math.max(1, rowColumns.length)}>
                {rowColumns.map((columnSeats, columnIndex) => (
                  <TableColumn key={`col-${rowIndex}-${columnIndex}`}>
                    {columnSeats.map((eventTable, seatIndex) => {
                      const tableId = eventTable?.id ?? null;
                      const tableNo =
                        eventTable?.seatName ??
                        String(
                          offset + rowIndex * 100 + columnIndex * 10 + seatIndex
                        );
                      const highlighted = isSeatHighlighted(tableId, tableNo);
                      const filterHighlighted =
                        !isExportingPng &&
                        typeof isTableFilterHighlighted === "function" &&
                        isTableFilterHighlighted(tableId, tableNo);
                      const available =
                        typeof getTableAvailable === "function"
                          ? getTableAvailable(tableId, tableNo)
                          : 1;
                      const isFull = available === 0;
                      return (
                        <RoundTableIcon
                          key={
                            eventTable?.id ??
                            `seat-${rowIndex}-${columnIndex}-${seatIndex}`
                          }
                          width={70}
                          height={70}
                          textSize={50}
                          centerText={tableNo}
                          onMouseDown={
                            canClick
                              ? () => handleSeatMouseDown(tableNo, tableId)
                              : undefined
                          }
                          style={{ cursor: "grab" }}
                          $isHighlighted={highlighted}
                          $isFilterHighlighted={filterHighlighted}
                          $isFull={!isExportingPng && isFull}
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
  }

  if (isLongWithHead) {
    /** โต๊ะยาวมีหัวโต๊ะ: จำนวนโต๊ะแนวตั้ง = guestTotal/capacity, โต๊ะที่เลข capacity หารลงตัว (5,10,...) เป็นหัวโต๊ะ */
    const cap = group.capacity || 1;
    const segments = [];
    for (let i = 0; i < tablesFlat.length; i += cap) {
      segments.push(tablesFlat.slice(i, i + cap));
    }
    return (
      <LongTablesWithHeadContainer>
        {segments.map((segment, segIdx) => {
          const sideSeats = segment.slice(0, cap - 1);
          const headSeat = segment[cap - 1] ?? null;
          const mid = Math.floor((cap - 1) / 2);
          const leftSeats = sideSeats.slice(0, mid);
          const rightSeats = sideSeats.slice(mid, cap - 1);
          const renderSeat = (seat, key) => {
            const sid = seat?.id ?? null;
            const sno = seat?.seatName ?? "";
            const sh = isSeatHighlighted(sid, sno);
            const sfh = isSeatFilterHighlighted(sid, sno);
            const sav = typeof getTableAvailable === "function" ? getTableAvailable(sid, sno) : 1;
            return (
              <LongTableSeat
                key={key}
                as="div"
                onMouseDown={canClick ? () => handleSeatMouseDown(sno, sid) : undefined}
                style={canClick ? { cursor: "pointer" } : undefined}
                $isHighlighted={sh}
                $isFilterHighlighted={sfh}
                $isFull={!isExportingPng && sav === 0}
              >
                {sno}
              </LongTableSeat>
            );
          };
          return (
            <LongWithHeadGroup key={segIdx}>
              <LongTablesRow $columns={1}>
                <LongTableWithHead>
                  <LongTableSeatsGroup>
                    {leftSeats.map((s, si) => renderSeat(s, `left-${segIdx}-${si}`))}
                  </LongTableSeatsGroup>
                  <LongTableSymbolHead />
                  <LongTableSeatsGroup>
                    {rightSeats.map((s, si) => renderSeat(s, `right-${segIdx}-${si}`))}
                  </LongTableSeatsGroup>
                </LongTableWithHead>
              </LongTablesRow>
              {headSeat && (
                <LongTablesRow $columns={1}>
                  {renderSeat(headSeat, `head-${segIdx}`)}
                </LongTablesRow>
              )}
            </LongWithHeadGroup>
          );
        })}
      </LongTablesWithHeadContainer>
    );
  }

  if (isLongHorizontal || isLongOneSide) {
    /** โต๊ะยาวแนวนอน: แต่ละ row = 1 โต๊ะ, long-one-side จะแสดงที่นั่งฝั่งเดียวใต้โต๊ะ */
    return (
      <LongTablesContainer>
        {tablesGrouped.map((row, rowIndex) => {
          const midPoint = Math.ceil(row.length / 2);
          const topSeats = isLongOneSide ? [] : row.slice(0, midPoint);
          const bottomSeats = isLongOneSide ? row : row.slice(midPoint);
          return (
            <LongTablesRow key={rowIndex} $columns={1}>
              <LongTableHorizontal>
                {!isLongOneSide && (
                  <LongTableSeatsGroupHorizontal>
                    {topSeats.map((seat, si) => {
                      const sid = seat?.id ?? null;
                      const sno = seat?.seatName ?? "";
                      const sh = isSeatHighlighted(sid, sno);
                      const sfh = isSeatFilterHighlighted(sid, sno);
                      const sav = typeof getTableAvailable === "function" ? getTableAvailable(sid, sno) : 1;
                      return (
                        <LongTableSeat
                          key={sid ?? `top-${rowIndex}-${si}`}
                          as="div"
                          onMouseDown={canClick ? () => handleSeatMouseDown(sno, sid) : undefined}
                          style={canClick ? { cursor: "pointer" } : undefined}
                          $isHighlighted={sh}
                          $isFilterHighlighted={sfh}
                          $isFull={!isExportingPng && sav === 0}
                        >
                          {sno}
                        </LongTableSeat>
                      );
                    })}
                  </LongTableSeatsGroupHorizontal>
                )}
                <LongTableSymbolHorizontal />
                <LongTableSeatsGroupHorizontal>
                  {bottomSeats.map((seat, si) => {
                    const sid = seat?.id ?? null;
                    const sno = seat?.seatName ?? "";
                    const sh = isSeatHighlighted(sid, sno);
                    const sfh = isSeatFilterHighlighted(sid, sno);
                    const sav = typeof getTableAvailable === "function" ? getTableAvailable(sid, sno) : 1;
                    return (
                      <LongTableSeat
                        key={sid ?? `bottom-${rowIndex}-${si}`}
                        as="div"
                        onMouseDown={canClick ? () => handleSeatMouseDown(sno, sid) : undefined}
                        style={canClick ? { cursor: "pointer" } : undefined}
                        $isHighlighted={sh}
                        $isFilterHighlighted={sfh}
                        $isFull={!isExportingPng && sav === 0}
                      >
                        {sno}
                      </LongTableSeat>
                    );
                  })}
                </LongTableSeatsGroupHorizontal>
              </LongTableHorizontal>
            </LongTablesRow>
          );
        })}
      </LongTablesContainer>
    );
  }

  return (
    <LongTablesContainer>
      {tablesGrouped.map((row, rowIndex) => {
        const midPoint = Math.ceil(row.length / 2);
        const leftSeats = row.slice(0, midPoint);
        const rightSeats = row.slice(midPoint);
        return (
          <LongTablesRow key={rowIndex} $columns={1}>
            <LongTable>
              <LongTableSeatsGroup>
                {leftSeats.map((seat, si) => {
                  const sid = seat?.id ?? null;
                  const sno = seat?.seatName ?? "";
                  const sh = isSeatHighlighted(sid, sno);
                  const sfh = isSeatFilterHighlighted(sid, sno);
                  const sav = typeof getTableAvailable === "function" ? getTableAvailable(sid, sno) : 1;
                  return (
                    <LongTableSeat
                      key={sid ?? `left-${rowIndex}-${si}`}
                      as="div"
                      onMouseDown={canClick ? () => handleSeatMouseDown(sno, sid) : undefined}
                      style={canClick ? { cursor: "pointer" } : undefined}
                      $isHighlighted={sh}
                      $isFilterHighlighted={sfh}
                      $isFull={!isExportingPng && sav === 0}
                    >
                      {sno}
                    </LongTableSeat>
                  );
                })}
              </LongTableSeatsGroup>
              <LongTableSymbol />
              <LongTableSeatsGroup>
                {rightSeats.map((seat, si) => {
                  const sid = seat?.id ?? null;
                  const sno = seat?.seatName ?? "";
                  const sh = isSeatHighlighted(sid, sno);
                  const sfh = isSeatFilterHighlighted(sid, sno);
                  const sav = typeof getTableAvailable === "function" ? getTableAvailable(sid, sno) : 1;
                  return (
                    <LongTableSeat
                      key={sid ?? `right-${rowIndex}-${si}`}
                      as="div"
                      onMouseDown={canClick ? () => handleSeatMouseDown(sno, sid) : undefined}
                      style={canClick ? { cursor: "pointer" } : undefined}
                      $isHighlighted={sh}
                      $isFilterHighlighted={sfh}
                      $isFull={!isExportingPng && sav === 0}
                    >
                      {sno}
                    </LongTableSeat>
                  );
                })}
              </LongTableSeatsGroup>
            </LongTable>
          </LongTablesRow>
        );
      })}
    </LongTablesContainer>
  );
}

/** Component แยกสำหรับแก้ไขชื่อ Stage - ใช้ local state เพื่อลด re-render ของ parent ตอนพิมพ์ */
const StageTitleEditForm = React.memo(function StageTitleEditForm({ initialValue, onSave, onCancel, saving }) {
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef(null);
  console.log("initialValue", initialValue);
  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSave = useCallback(() => {
    onSave(value);
  }, [onSave, value]);

  return (
    <StageEditRow>
      <StageTitleInput
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSave();
          if (e.key === "Escape") onCancel();
        }}
        placeholder="STAGE"
      />
      <StageIconButton
        as="button"
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleSave();
        }}
        disabled={saving}
        title="บันทึก"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
          <path fill="#ffffff" d="M8.5 3.75v1.897c0 .46.375.838.844.838h5.312a.84.84 0 0 0 .844-.838v-1.83a2.5 2.5 0 0 0-.57-.067zm8.813 18H6.688a3.93 3.93 0 0 1-3.938-3.927V6.176A3.93 3.93 0 0 1 6.688 2.25h8.242a3.95 3.95 0 0 1 2.783 1.15l2.383 2.374A3.92 3.92 0 0 1 21.25 8.55v9.272a3.93 3.93 0 0 1-3.937 3.927m-1.813-1.5v-4.015a.84.84 0 0 0-.844-.838H9.344a.84.84 0 0 0-.844.838v4.015z"></path>
        </svg>
      </StageIconButton>
      <StageIconButton
        as="button"
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onCancel();
        }}
        disabled={saving}
        title="ยกเลิก"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
          <path fill="#ffffff" d="m12 13.4l2.9 2.9q.275.275.7.275t.7-.275t.275-.7t-.275-.7L13.4 12l2.9-2.9q.275-.275.275-.7t-.275-.7t-.7-.275t-.7.275L12 10.6L9.1 7.7q-.275-.275-.7-.275t-.7.275t-.275.7t.275.7l2.9 2.9l-2.9 2.9q-.275.275-.275.7t.275.7t.7.275t.7-.275zm0 8.6q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22"></path>
        </svg>
      </StageIconButton>
    </StageEditRow>
  );
});

export default CustomLayoutPanel;
