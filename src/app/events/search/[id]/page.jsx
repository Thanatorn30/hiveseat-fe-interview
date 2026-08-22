"use client";

import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useParams } from "next/navigation";
import { useGesture } from "@use-gesture/react";
import { searchForGuest } from "@/services/api/module/search-guest";
import LoadingState from "@/components/LoadingState";
import TableGuestsModal from "@/components/modal/TableGuestsModal";
import AlertComponent from "@/components/AlertComponent";
import FooterUser from "@/components/layout/FooterUser";
import { logger } from "@/utils/logger";

import {
  PageRoot,
  SearchSection,
  SearchForm,
  SearchInputWrapper,
  SearchIcon,
  SearchClearButton,
  SearchInput,
  SearchSuggestions,
  SearchSuggestionItem,
  SearchSuggestionMeta,
  SearchButton,
  SearchResultsContainer,
  SearchResultCard,
  SearchResultName,
  SearchResultMeta,
  SearchResultMetaItem,
  SearchResultMetaLabel,
  SearchResultMetaValue,
  PreviewCard,
  PreviewHeader,
  PreviewTitle,
  PreviewCaption,
  PreviewBodyWrapper,
  PreviewBody,
  StageArea,
  StageButton,
  StageTablesWrapper,
  LayoutScrollArea,
  LayoutScrollAreaCenterStage,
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
  TablesRowCenterStage,
  TableColumnLeft,
  TableColumnRight,
  TitleContainer,
  TitleItem,
  TextItem,
  LogoContainer,
  LogoItem,
  PreviewSubHeader,
  PreviewCardForUser,
  PreviewUserContent,
  ScrollHintOverlay,
  ScrollHintCard,
  ScrollHintIcons,
  ScrollHintIcon,
  ScrollHintTitle,
  ScrollHintCaption,
  ResultContainer,
  TextResultTitle,
  TextResultSubtitle,
  TextResultContainer,
  IconResultContainer,
  TextResultTable,
  TextBold,
  TextResultGroup,
  TextResultTableName,
  CheckInButton,
  CheckInSuccessButton,
} from "./page.styles";
import RoundTableIcon from "@/components/events/RoundTableIcon";
import CustomLayoutView from "@/components/seating/CustomLayoutView";
import { createCheckingLog, getCheckingLogById, updateCheckingLog } from "@/services/api/module/checkingLog";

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

export default function EventSearchPage() {
  const params = useParams();
  const id = params.id;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [highlightedTableIds, setHighlightedTableIds] = useState([]);
  const [highlightedTableNames, setHighlightedTableNames] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });
  const [shouldReloadOnAlertClose, setShouldReloadOnAlertClose] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const scrollRef = useRef(null);
  const suggestionContainerRef = useRef(null);
  const suggestionTimeoutRef = useRef(null);
  const suppressNextSuggestionRef = useRef(false);
  const scrollHintDismissedRef = useRef(false);
  const scrollHintTimeoutRef = useRef(null);
  const lastCheckInTriggerRef = useRef(0);

  const guestHasTableAssignment = (guest) => {
    if (!guest) return false;
    const tableName =
      typeof guest._tableName === "string" ? guest._tableName.trim() : "";
    return tableName.length > 0;
  };

  const shouldSkipDrag = (eventTarget) => {
    if (
      typeof window === "undefined" ||
      typeof Element === "undefined" ||
      !eventTarget
    ) {
      return false;
    }

    if (!(eventTarget instanceof Element)) {
      return false;
    }

    return Boolean(
      eventTarget.closest(
        "input, textarea, select, button, a, [role='button'], [contenteditable='true'], [data-no-drag]"
      )
    );
  };

  const normalizeSearchValue = (value = "") => {
    if (value === null || typeof value === "undefined") return "";
    return String(value).toLowerCase().replace(/\s+/g, "");
  };

  const normalizeLabelValue = (value = "") => {
    if (value === null || typeof value === "undefined") return "";
    return String(value).trim().toLowerCase();
  };

  const buildCacheSafeImageUrl = useCallback((url = "") => {
    if (!url) return "";
    const separator = url.includes("?") ? "&" : "?";
    return `${url}${separator}v=search-view`;
  }, []);

  const buildGuestSearchKey = (
    guest = {},
    primaryLabel = "",
    fallbackLabel = ""
  ) => {
    const candidateTexts = [
      primaryLabel,
      fallbackLabel,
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

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await searchForGuest(id);
        setData(response);
      } catch (err) {
        setError(err.message || "เกิดข้อผิดพลาดในการโหลดข้อมูล");
        logger.error(err, "Error fetching search guest");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  useEffect(() => {
    if (searchTerm.trim() === "") {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchTerm]);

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

  const payload = data?.data?.data ?? data?.data;
  const eventData = payload?.event;
  const eventLayout = payload?.eventLayout;
  const eventTables = payload?.eventTables || [];
  const guestLists = payload?.guestLists || [];
  const eventSeats = payload?.eventSeats || [];
  const rawLogoUrl = payload?.imageLogos?.[0]?.imageData?.url || "";
  const imageLogos = useMemo(
    () => buildCacheSafeImageUrl(rawLogoUrl),
    [rawLogoUrl, buildCacheSafeImageUrl]
  );
  const rawEventBackgroundImage =
    payload?.eventBackgroundImage ||
    payload?.backgroundImage ||
    eventData?.eventBackgroundImage ||
    eventData?.backgroundImage ||
    "";
  const eventBackgroundImage = useMemo(() => {
    const imageUrl = buildCacheSafeImageUrl(rawEventBackgroundImage);
    return imageUrl || null;
  }, [rawEventBackgroundImage, buildCacheSafeImageUrl]);
  const isCustomLayout = Boolean(payload?.isCustomLayout);
  const eventTableGroups = payload?.eventTableGroups || [];
  const eventStages = payload?.eventStages || [];


  const layoutValue = eventLayout?.value || eventData?.layoutValue || null;
  const layoutName =
    eventLayout?.name ||
    eventLayout?.layoutName ||
    eventLayout?.layout?.name ||
    layoutValue ||
    "";

  // const logoImage = eventData?.imageLogos[0]?.imageData

  const isFrontCenterStage = layoutValue === "front-center-stage";
  const isLongTables = layoutValue === "long-tables";
  const isCenterStage = layoutValue === "center-stage";
  const shouldMatchStageWidth = isFrontCenterStage || isLongTables;

  const totalGuest = Number(eventData?.totalGuest) || 0;
  const capacityPerSeat = Number(eventData?.capacityPerSeat) || 1;
  const safeGuestsPerTable = capacityPerSeat > 0 ? capacityPerSeat : 1;
  const columnsCount = Math.max(Number(eventData?.columns) || 1, 1);

  const seatsPerColumnRaw =
    eventData?.seatPerColumn ??
    eventData?.seatsEachColumn ??
    eventData?.seatPerCol ??
    safeGuestsPerTable;
  const seatPerColumn = Math.max(Number(seatsPerColumnRaw) || 1, 1);

  const rowBreakRaw =
    eventData?.rowBreak ??
    eventData?.rowDividerEvery ??
    eventData?.rowGroupSize ??
    eventData?.rowSplitEvery ??
    eventData?.rowGapEvery;
  const rowBreak = Math.max(Math.floor(Number(rowBreakRaw)) || 0, 0);

  const totalTablesFromGuests = Math.ceil(totalGuest / safeGuestsPerTable) || 0;

  const tables = useMemo(() => {
    const calculatedTotalTables = totalTablesFromGuests;
    const seatDetailDataChanged =
      calculatedTotalTables > 0 &&
      (!eventTables ||
        eventTables.length === 0 ||
        calculatedTotalTables !== eventTables.length);

    if (seatDetailDataChanged) {
      return Array.from({ length: calculatedTotalTables }, (_, i) => ({
        seatName: String(i + 1),
        id: null,
      }));
    }

    if (eventTables && eventTables.length > 0) {
      const sortedTables = [...eventTables].sort((a, b) => {
        const numA = Number(a?.seatName) || 0;
        const numB = Number(b?.seatName) || 0;
        return numA - numB;
      });

      return sortedTables.map((table, index) => ({
        ...table,
        seatName:
          table?.seatName ??
          table?.name ??
          table?.tableName ??
          String(index + 1),
      }));
    }

    return Array.from({ length: calculatedTotalTables }, (_, i) => ({
      seatName: String(i + 1),
      id: null,
    }));
  }, [eventTables, totalTablesFromGuests]);

  const tableNameById = useMemo(() => {
    const map = new Map();
    const tablesFromGroups = (eventTableGroups || []).flatMap((g) =>
      g?.eventTables || g?.tablesGrouped?.flat() || []
    );
    const allTables = (eventTables || []).length > 0 ? eventTables : tablesFromGroups;
    allTables.forEach((table, index) => {
      if (!table) return;
      const displayName =
        table?.seatName ?? table?.name ?? table?.tableName ?? String(index + 1);
      if (table?.id !== null && typeof table?.id !== "undefined") {
        map.set(String(table.id), displayName);
      }
    });
    return map;
  }, [eventTables, eventTableGroups]);

  const guestsWithTableInfo = useMemo(() => {
    if (!Array.isArray(guestLists) || guestLists.length === 0) return [];
    const seatMap = new Map();
    (eventSeats || []).forEach((seat) => {
      if (!seat) return;
      seatMap.set(seat.guestListId, seat);
    });

    return guestLists.map((guest) => {
      const seat = seatMap.get(guest.id);
      const rawTableId = seat?.eventTableId ?? seat?.tableId ?? null;
      const tableId =
        rawTableId !== null && typeof rawTableId !== "undefined"
          ? String(rawTableId)
          : null;
      const seatDerivedName = seat?.tableName ?? seat?.seatName ?? "";
      const mapTableName = tableId ? tableNameById.get(tableId) : "";
      const tableName =
        mapTableName || seatDerivedName || guest.tableName || "";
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
        guest.note ??
        "";
      const searchKey = buildGuestSearchKey(guest, displayName, nameParts);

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
  }, [guestLists, eventSeats, tableNameById]);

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

    // อย่าซ่อน suggestions ทันที — จะทำให้กระพริบทุกครั้งที่พิมพ์
    // จะอัปเดต showSuggestions ใน callback ของ timeout แทน

    suggestionTimeoutRef.current = setTimeout(() => {
      const normalizedTerm = normalizeSearchValue(trimmedTerm);

      if (!normalizedTerm) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }

      const matches = guestsWithTableInfo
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
    }, 100);

    return () => {
      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
      }
    };
  }, [searchTerm, guestsWithTableInfo]);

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
  }, [highlightedTableNames, normalizeLabelValue]);

  const isTableHighlighted = (tableId, tableName) => {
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

  const actualTotalTables = useMemo(() => {
    const calculatedTotalTables = totalTablesFromGuests;
    const seatDetailDataChanged =
      calculatedTotalTables > 0 &&
      (!eventTables ||
        eventTables.length === 0 ||
        calculatedTotalTables !== eventTables.length);

    if (seatDetailDataChanged) {
      return calculatedTotalTables;
    }

    if (eventTables && eventTables.length > 0) {
      return eventTables.length;
    }

    return calculatedTotalTables;
  }, [eventTables, totalTablesFromGuests]);

  const tablesByRow = useMemo(() => {
    if (columnsCount <= 0 || seatPerColumn <= 0) {
      return [];
    }

    const perRow = columnsCount * seatPerColumn;
    if (perRow <= 0) return [];

    const rows = [];
    for (let i = 0; i < tables.length; i += perRow) {
      const rowSlice = tables.slice(i, i + perRow);
      const columnChunks = [];
      for (let col = 0; col < columnsCount; col++) {
        const start = col * seatPerColumn;
        columnChunks.push(rowSlice.slice(start, start + seatPerColumn));
      }
      rows.push(columnChunks);
    }

    return rows;
  }, [tables, columnsCount, seatPerColumn]);

  const longTablesData = useMemo(() => {
    if (!isLongTables || columnsCount <= 0 || seatPerColumn <= 0) {
      return [];
    }

    const longTables = [];
    let tableIndex = 0;

    while (tableIndex < tables.length) {
      for (
        let colIndex = 0;
        colIndex < columnsCount && tableIndex < tables.length;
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
  }, [isLongTables, columnsCount, seatPerColumn, tables]);

  const layoutMeasureKey = useMemo(
    () =>
      [
        isCenterStage,
        isLongTables,
        shouldMatchStageWidth,
        rowBreak,
        tables.length,
        columnsCount,
        seatPerColumn,
        tablesByRow.length,
        longTablesData.length,
      ].join("|"),
    [
      isCenterStage,
      isLongTables,
      shouldMatchStageWidth,
      rowBreak,
      tables.length,
      columnsCount,
      seatPerColumn,
      tablesByRow.length,
      longTablesData.length,
    ]
  );

  const centerStageData = useMemo(() => {
    if (!isCenterStage || seatPerColumn <= 0) {
      return { leftSide: [], rightSide: [] };
    }

    const chunkSideIntoRows = (sideTables = []) => {
      const rows = [];
      for (let i = 0; i < sideTables.length; i += seatPerColumn) {
        const rowSlice = sideTables.slice(i, i + seatPerColumn);
        if (rowSlice.length > 0) {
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

  const getGuestsForTable = useMemo(() => {
    return (tableId) => {
      if (
        !tableId ||
        !Array.isArray(eventSeats) ||
        !Array.isArray(guestLists)
      ) {
        return [];
      }

      const guestListIdsForTable = eventSeats
        .filter((seat) => seat.eventTableId === tableId)
        .map((seat) => seat.guestListId);

      return guestLists.filter((guest) =>
        guestListIdsForTable.includes(guest.id)
      );
    };
  }, [eventSeats, guestLists]);

  const handleTableClick = (tableId, tableName) => {
    setSelectedTable({ id: tableId, name: tableName });
  };

  const handleCloseModal = () => {
    setSelectedTable(null);
  };

  const handleCloseAlert = () => {
    setAlertState((prev) => ({ ...prev, open: false }));
    if (shouldReloadOnAlertClose && typeof window !== "undefined") {
      setShouldReloadOnAlertClose(false);
      window.location.reload();
    }
  };

  const handleSearchSubmit = (event) => {
    event?.preventDefault?.();
    setShowSuggestions(false);
    const normalizedTerm = normalizeSearchValue(searchTerm);

    if (!normalizedTerm) {
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      return;
    }

    const matches = guestsWithTableInfo.filter((guest) => {
      if (!guestHasTableAssignment(guest)) return false;

      const guestSearchKey = normalizeSearchValue(guest?.guestName || "");
      if (!guestSearchKey) return false;

      return guestSearchKey === normalizedTerm;
    });

    if (matches.length === 0) {
      setShouldReloadOnAlertClose(false);
      setSearchResults([]);
      setHighlightedTableIds([]);
      setHighlightedTableNames([]);
      setAlertState({
        open: true,
        type: "error",
        title: "ไม่พบรายชื่อที่ค้นหา",
        description: "กรุณาลองค้นหาด้วยคำอื่นอีกครั้ง",
      });
      return;
    }

    setShouldReloadOnAlertClose(false);
    setAlertState((prev) => ({ ...prev, open: false }));
    setSearchResults(matches);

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
  };

  const handleSuggestionSelect = (guest) => {
    if (!guest) return;
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
      suggestionTimeoutRef.current = null;
    }
    suppressNextSuggestionRef.current = true;
    const displayName = guest._displayName || guest.name || "";
    setSearchTerm(displayName);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const selectedTableGuests = useMemo(() => {
    if (!selectedTable) return [];
    return getGuestsForTable(selectedTable.id);
  }, [selectedTable, getGuestsForTable]);

  useGesture(
    {
      onDrag: ({ delta: [dx, dy], event }) => {
        if (shouldSkipDrag(event.target)) {
          return;
        }

        const container = scrollRef.current;
        if (!container) return;
        event.preventDefault();
        container.scrollLeft -= dx;
        container.scrollTop -= dy;
      },
    },
    {
      target: scrollRef,
      eventOptions: { passive: false },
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
    columnsCount,
    seatPerColumn,
    isCenterStage,
  ]);

  const clearScrollHintTimer = useCallback(() => {
    if (scrollHintTimeoutRef.current) {
      window.clearTimeout(scrollHintTimeoutRef.current);
      scrollHintTimeoutRef.current = null;
    }
  }, []);

  const hideScrollHint = useCallback(() => {
    clearScrollHintTimer();
    scrollHintDismissedRef.current = true;
    setShowScrollHint(false);
  }, [clearScrollHintTimer]);

  const evaluateScrollHintVisibility = useCallback(() => {
    const container = scrollRef.current;
    if (!container) return;

    const needsHorizontalScroll =
      container.scrollWidth - container.clientWidth > 32;

    if (!needsHorizontalScroll) {
      scrollHintDismissedRef.current = false;
      setShowScrollHint(false);
      return;
    }

    if (!scrollHintDismissedRef.current) {
      setShowScrollHint(true);
    }
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(evaluateScrollHintVisibility);
    window.addEventListener("resize", evaluateScrollHintVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", evaluateScrollHintVisibility);
    };
  }, [evaluateScrollHintVisibility, layoutMeasureKey]);

  useEffect(() => {
    if (!showScrollHint) return;
    const node = scrollRef.current;
    if (!node) return;

    const handleScroll = () => {
      if (Math.abs(node.scrollLeft) > 8) {
        hideScrollHint();
      }
    };

    const handlePointerDown = () => {
      hideScrollHint();
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    node.addEventListener("pointerdown", handlePointerDown);

    return () => {
      node.removeEventListener("scroll", handleScroll);
      node.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [showScrollHint, hideScrollHint]);

  useEffect(() => {
    if (!showScrollHint) {
      clearScrollHintTimer();
      return;
    }

    scrollHintTimeoutRef.current = window.setTimeout(() => {
      hideScrollHint();
    }, 5500);

    return () => {
      clearScrollHintTimer();
    };
  }, [showScrollHint, hideScrollHint, clearScrollHintTimer]);

  const stageAreaNode = (
    <StageArea
      $isFrontCenterStage={isFrontCenterStage || isLongTables}
      $matchTablesWidth={shouldMatchStageWidth}
    >
      <StageButton $isFrontCenterStage={isFrontCenterStage || isLongTables}>
        STAGE
      </StageButton>
    </StageArea>
  );

  const tablesLayout = isLongTables ? (
    <LongTablesContainer>
      {Array.from(
        { length: Math.ceil(longTablesData.length / columnsCount) },
        (_, rowIndex) => {
          const startIndex = rowIndex * columnsCount;
          const rowTables = longTablesData.slice(
            startIndex,
            startIndex + columnsCount
          );

          const totalRows = Math.ceil(longTablesData.length / columnsCount);
          const shouldInsertBreak =
            rowBreak > 0 &&
            (rowIndex + 1) % rowBreak === 0 &&
            rowIndex < totalRows - 1;

          return (
            <React.Fragment key={`long-row-group-${rowIndex}`}>
              <LongTablesRow
                key={`long-tables-row-${rowIndex}`}
                $columns={columnsCount}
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
                              onClick={() => handleTableClick(tableId, tableNum)}
                              $isHighlighted={isTableHighlighted(
                                tableId,
                                tableNum
                              )}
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
                              onClick={() => handleTableClick(tableId, tableNum)}
                              $isHighlighted={isTableHighlighted(
                                tableId,
                                tableNum
                              )}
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
              {shouldInsertBreak ? <RowBreak aria-hidden="true" /> : null}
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
              $columns={columnsCount}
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
                        onClick={() => handleTableClick(tableId, tableNum)}
                        $isHighlighted={isTableHighlighted(tableId, tableNum)}
                      />
                      // <TableCell
                      //   key={
                      //     tableId ||
                      //     `table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                      //   }
                      //   onClick={() => handleTableClick(tableId, tableNum)}
                      //   $isHighlighted={isTableHighlighted(tableId, tableNum)}
                      // >
                      //   {tableNum}
                      // </TableCell>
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

  const formattedEventDate = formatDateForDisplay(
    eventData?.eventDate || eventData?.startDate || eventData?.date
  );
  const locationDisplay = eventData?.location || eventData?.venue || "สถานที่";
  const statsLabel = isLongTables ? "ทีนั่ง" : "โต๊ะ";
  const canSearch = searchTerm.trim().length > 0;

  const checkingLogResponse = useCallback(async (guestId) => {
    try {
      const checkingLog = await getCheckingLogById(guestId);
      const checkInTimestamp = new Date().toISOString();
      const payloadLog = {
        checkInLog: checkInTimestamp,
        checkInLogDate: checkInTimestamp,
        guestListId: guestId,
      };

      if (checkingLog?.data?.id) {
        await updateCheckingLog(checkingLog.data.id, payloadLog);
      } else {
        await createCheckingLog(payloadLog);
      }

      setSearchResults((prevResults) =>
        prevResults.map((guest) =>
          guest.id === guestId
            ? { ...guest, checkInStatus: "confirmed" }
            : guest
        )
      );
      setShouldReloadOnAlertClose(true);
      setAlertState({
        open: true,
        type: "success",
        title: "เช็คอินสำเร็จ",
        description: "",
      });
    } catch (error) {
      console.log(error, "Error creating checking log");
    }
  }, []);

  const handleCheckInButtonPress = useCallback((event, guestId) => {
    event?.preventDefault?.();
    event?.stopPropagation?.();

    if (!guestId) return;

    const now = Date.now();
    if (now - lastCheckInTriggerRef.current < 500) {
      return;
    }

    lastCheckInTriggerRef.current = now;
    checkingLogResponse(guestId);
  }, [checkingLogResponse]);

  if (error) {
    return <PageRoot>เกิดข้อผิดพลาด: {error}</PageRoot>;
  }

  if (loading) {
    return (
      <PageRoot>
        <LoadingState />
      </PageRoot>
    );
  }

  if (!eventData) {
    return <PageRoot>ไม่พบข้อมูล event</PageRoot>;
  }

  return (
    <>
      <PageRoot>
        <PreviewCardForUser>
          <PreviewUserContent>
            {/* title section */}
            <TitleContainer>
              {!!imageLogos.length && (
                <LogoContainer>
                  <LogoItem src={imageLogos} alt="Logo" />
                </LogoContainer>
              )}
              <TitleItem>{eventData?.eventName ?? "ชื่องาน"}</TitleItem>
              <TextItem>{`วันที่  ${formattedEventDate || "Day / Month / Year"
                }`}</TextItem>
              <TextItem>{`สถานที่: ${locationDisplay}`}</TextItem>
            </TitleContainer>

            {/* tables section */}
            <PreviewBodyWrapper>
              <PreviewBody
                $isFrontCenterStage={isFrontCenterStage || isLongTables}
                $isLongTables={isLongTables}
                $isCenterStage={isCenterStage}
              >
                {/* ----------------- */}
                {/* search section */}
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

                      {/*  Suggestions section */}
                      {showSuggestions && suggestions.length > 0 && !searchResults.length > 0 ? (
                        <SearchSuggestions>
                          {suggestions.map((guest) => (
                            <SearchSuggestionItem
                              key={
                                guest.id ??
                                guest._searchKey ??
                                guest._displayName
                              }
                              onMouseDown={(event) => {
                                event.preventDefault();
                                handleSuggestionSelect(guest);
                              }}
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
                    <SearchButton type="submit" disabled={!canSearch}>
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
                  {searchResults && searchResults.length > 0 && (
                    <ResultContainer>
                      <IconResultContainer>
                        <TextResultTableName>{`เลขที่นั่ง`}</TextResultTableName>
                        <TextResultTable>{`${highlightedTableNames[0]}`}</TextResultTable>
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
                              ? typeof searchResults[0].guestGroup === 'object'
                                ? searchResults[0].guestGroup.name || searchResults[0].guestGroup.id || "-"
                                : searchResults[0].guestGroup
                              : searchResults[0]._groupName || "-"}
                          </TextResultSubtitle>
                        </TextResultGroup>
                        <TextResultSubtitle>
                          <TextBold>{`หมายเหตุ : `}</TextBold>
                          {searchResults[0].dietaryNotes
                            ? searchResults[0].dietaryNotes
                            : "-"}
                        </TextResultSubtitle>
                        {searchResults[0].checkInStatus === "confirmed" ? (
                          <CheckInSuccessButton>
                            <div>ลงทะเบียนแล้ว</div>
                            <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><g fill="#07c323"><path d="M10.243 16.314L6 12.07l1.414-1.414l2.829 2.828l5.656-5.657l1.415 1.415z"></path><path fillRule="evenodd" d="M1 12C1 5.925 5.925 1 12 1s11 4.925 11 11s-4.925 11-11 11S1 18.075 1 12m11 9a9 9 0 1 1 0-18a9 9 0 0 1 0 18" clipRule="evenodd"></path></g></svg>
                          </CheckInSuccessButton>
                        ) : (
                          <CheckInButton
                            type="button"
                            onClick={(event) =>
                              handleCheckInButtonPress(event, searchResults[0].id)
                            }
                            onTouchEnd={(event) =>
                              handleCheckInButtonPress(event, searchResults[0].id)
                            }
                          >
                            ลงทะเบียน
                          </CheckInButton>
                        )}
                      </TextResultContainer>

                      {/* <TextResultContainer></TextResultContainer> */}
                    </ResultContainer>
                  )}
                </SearchSection>
                {/* ----------------- */}
                {isCustomLayout ? (
                  <CustomLayoutView
                    groups={eventTableGroups}
                    eventStages={eventStages}
                    isTableHighlighted={isTableHighlighted}
                    onTableClick={handleTableClick}
                    layoutScrollRef={scrollRef}
                    eventBackgroundImage={eventBackgroundImage}
                  />
                ) : isCenterStage ? (
                  <LayoutScrollAreaCenterStage ref={scrollRef} $isCenterStage>
                    <CenterStageContainer>
                      <CenterStageSide>
                        {centerStageData.leftSide.map(
                          (rowColumns, rowIndex) => {
                            const shouldInsertBreak =
                              rowBreak > 0 &&
                              (rowIndex + 1) % rowBreak === 0 &&
                              rowIndex < centerStageData.leftSide.length - 1;

                            return (
                              <React.Fragment key={`left-row-${rowIndex}`}>
                                <TablesRowCenterStage
                                  $columns={rowColumns.length}
                                  $isCenterStage
                                >
                                  {rowColumns.map(
                                    (columnSeats, columnIndex) => (
                                      <TableColumnLeft
                                        key={`left-col-${rowIndex}-${columnIndex}`}
                                      >
                                        {columnSeats.map((table, seatIndex) => {
                                          const tableNum =
                                            typeof table === "object"
                                              ? table.seatName
                                              : table;
                                          const tableId =
                                            typeof table === "object"
                                              ? table.id
                                              : null;
                                          return (
                                            // <TableCell
                                            //   key={
                                            //     tableId ||
                                            //     `left-table-${rowIndex}-${columnIndex}-${seatIndex}-${tableNum}`
                                            //   }
                                            //   onClick={() =>
                                            //     handleTableClick(
                                            //       tableId,
                                            //       tableNum
                                            //     )
                                            //   }
                                            //   $isHighlighted={isTableHighlighted(
                                            //     tableId,
                                            //     tableNum
                                            //   )}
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
                                                handleTableClick(
                                                  tableId,
                                                  tableNum
                                                )
                                              }
                                              $isHighlighted={isTableHighlighted(
                                                tableId,
                                                tableNum
                                              )}
                                            />
                                          );
                                        })}
                                      </TableColumnLeft>
                                    )
                                  )}
                                </TablesRowCenterStage>
                                {shouldInsertBreak ? (
                                  <RowBreak aria-hidden="true" />
                                ) : null}
                              </React.Fragment>
                            );
                          }
                        )}
                      </CenterStageSide>

                      <CenterStageArea>
                        <StageButton $isCenterStage>STAGE</StageButton>
                      </CenterStageArea>

                      <CenterStageSide>
                        {centerStageData.rightSide.map(
                          (rowColumns, rowIndex) => {
                            const shouldInsertBreak =
                              rowBreak > 0 &&
                              (rowIndex + 1) % rowBreak === 0 &&
                              rowIndex < centerStageData.rightSide.length - 1;

                            return (
                              <React.Fragment key={`right-row-${rowIndex}`}>
                                <TablesRowCenterStage
                                  $columns={rowColumns.length}
                                  $isCenterStage
                                >
                                  {rowColumns.map(
                                    (columnSeats, columnIndex) => (
                                      <TableColumnRight
                                        key={`right-col-${rowIndex}-${columnIndex}`}
                                      >
                                        {columnSeats.map((table, seatIndex) => {
                                          const tableNum =
                                            typeof table === "object"
                                              ? table.seatName
                                              : table;
                                          const tableId =
                                            typeof table === "object"
                                              ? table.id
                                              : null;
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
                                                handleTableClick(
                                                  tableId,
                                                  tableNum
                                                )
                                              }
                                              $isHighlighted={isTableHighlighted(
                                                tableId,
                                                tableNum
                                              )}
                                            />
                                          );
                                        })}
                                      </TableColumnRight>
                                    )
                                  )}
                                </TablesRowCenterStage>
                                {shouldInsertBreak ? (
                                  <RowBreak aria-hidden="true" />
                                ) : null}
                              </React.Fragment>
                            );
                          }
                        )}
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
            </PreviewBodyWrapper>
          </PreviewUserContent>
        </PreviewCardForUser>

        {selectedTable && (
          <TableGuestsModal
            tableId={selectedTable.id}
            tableName={selectedTable.name}
            guests={selectedTableGuests}
            onClose={handleCloseModal}
            isLongTables={isLongTables}
          />
        )}
        <AlertComponent
          open={alertState.open}
          type={alertState.type}
          title={alertState.title}
          description={alertState.description}
          onClose={handleCloseAlert}
        />
      </PageRoot>
      <FooterUser />
    </>
  );
}
