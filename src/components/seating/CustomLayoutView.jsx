"use client";

import React, { useLayoutEffect } from "react";
import RoundTableIcon from "@/components/events/RoundTableIcon";
import {
  LayoutScrollArea,
  StageArea,
  StageWrapper,
  StageButton,
  LongTablesContainer,
  LongTablesWithHeadContainer,
  LongTablesRow,
  LongTable,
  LongTableWithHead,
  LongTableSeatsGroup,
  LongTableSymbol,
  LongTableSymbolHead,
  LongWithHeadGroup,
  LongTableSeat,
  LongTableHorizontal,
  LongTableSeatsGroupHorizontal,
  LongTableSymbolHorizontal,
  TablesGrid,
  TablesRow,
  TableColumn,
  CanvasInner,
  CanvasPlacement,
  CANVAS_SIZE,
  STAGE_INITIAL_X,
  resolveStagePositionX,
} from "./TableLayoutCustom.styles";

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

const getGroupTablesGrouped = (g) => {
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
    g?.seatPerColumn ?? g?.seat_per_column ?? g?.seatsEachColumn ?? g?.data?.seatPerColumn;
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

  // สำหรับโต๊ะยาวทุกประเภท ใช้ capacity เพื่อให้แต่ละ row คือ 1 โต๊ะ
  if (isLong || isLongHorizontal || isLongOneSide || isLongWithHead) {
    const rows = [];
    for (let i = 0; i < flat.length; i += capacity) {
      rows.push(flat.slice(i, i + capacity));
    }
    return rows.length > 0 ? rows : [flat];
  }

  if (seatPerColumn > 0 && !isRound) {
    const rows = [];
    for (let i = 0; i < flat.length; i += seatPerColumn) {
      rows.push(flat.slice(i, i + seatPerColumn));
    }
    return rows.length > 0 ? rows : [flat];
  }

  if (Array.isArray(grouped) && grouped.length > 0 && !isRound) {
    const sorted = sortTablesBySeatName(grouped.flat());
    const rowSizes = grouped.map((row) => row.length);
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

const safePosition = (v, def = 50) => {
  const n = Number(v);
  return v != null && !Number.isNaN(n) ? n : def;
};

/** Read-only GroupBlockContent - no drag, optional onTableClick */
function GroupBlockContentView({ group, startSeatOffset = 1, isTableHighlighted, onTableClick }) {
  const tablesGrouped = getGroupTablesGrouped(group);
  const tablesFlat = getGroupTablesFlat(group);
  const offset = Math.max(1, Number(startSeatOffset) || 1);
  const tableType = getTableTypeValue(group);
  const isRound = tableType === "round";
  const isLongHorizontal = tableType === "long-horizontal";
  const isLongOneSide = tableType === "long-one-side";
  const isLongWithHead = tableType === "long-with-head";

  if (isRound) {
    return (
      <TablesGrid>
        {tablesGrouped.map((rowColumns, rowIndex) => (
          <TablesRow key={rowIndex} $columns={Math.max(1, rowColumns.length)}>
            {rowColumns.map((columnSeats, columnIndex) => (
              <TableColumn key={`col-${rowIndex}-${columnIndex}`}>
                {columnSeats.map((eventTable, seatIndex) => {
                  const tableId = eventTable?.id ?? null;
                  const tableNo = eventTable?.seatName ?? String(offset + rowIndex * 100 + columnIndex * 10 + seatIndex);
                  const highlighted = typeof isTableHighlighted === "function" && isTableHighlighted(tableId, tableNo);
                  return (
                    <RoundTableIcon
                      key={eventTable?.id ?? `seat-${rowIndex}-${columnIndex}-${seatIndex}`}
                      width={70}
                      height={70}
                      textSize={50}
                      centerText={tableNo}
                      onClick={typeof onTableClick === "function" ? () => onTableClick(tableId, tableNo) : undefined}
                      $isHighlighted={highlighted}
                      $isFilterHighlighted={false}
                      $isFull={false}
                    />
                  );
                })}
              </TableColumn>
            ))}
          </TablesRow>
        ))}
      </TablesGrid>
    );
  }

  if (isLongWithHead) {
    const cap = group.capacity || 1;
    const segments = [];
    for (let i = 0; i < tablesFlat.length; i += cap) {
      segments.push(tablesFlat.slice(i, i + cap));
    }
    const renderSeat = (seat, handleClick, key) => {
      const sid = seat?.id ?? null;
      const sno = seat?.seatName ?? "";
      const sh = typeof isTableHighlighted === "function" && isTableHighlighted(sid, sno);
      return (
        <LongTableSeat key={key} as="div" onClick={handleClick} style={handleClick ? { cursor: "pointer" } : undefined} $isHighlighted={sh} $isFilterHighlighted={false} $isFull={false}>
          {sno}
        </LongTableSeat>
      );
    };
    const click = typeof onTableClick === "function" ? onTableClick : undefined;
    return (
      <LongTablesWithHeadContainer>
        {segments.map((segment, segIdx) => {
          const sideSeats = segment.slice(0, cap - 1);
          const headSeat = segment[cap - 1] ?? null;
          const mid = Math.floor((cap - 1) / 2);
          const leftSeats = sideSeats.slice(0, mid);
          const rightSeats = sideSeats.slice(mid, cap - 1);
          return (
            <LongWithHeadGroup key={segIdx}>
              <LongTablesRow $columns={1}>
                <LongTableWithHead>
                  <LongTableSeatsGroup>
                    {leftSeats.map((s, si) => renderSeat(s, click ? () => click(s?.id, s?.seatName) : undefined, `left-${segIdx}-${si}`))}
                  </LongTableSeatsGroup>
                  <LongTableSymbolHead />
                  <LongTableSeatsGroup>
                    {rightSeats.map((s, si) => renderSeat(s, click ? () => click(s?.id, s?.seatName) : undefined, `right-${segIdx}-${si}`))}
                  </LongTableSeatsGroup>
                </LongTableWithHead>
              </LongTablesRow>
              {headSeat && (
                <LongTablesRow $columns={1}>
                  {renderSeat(headSeat, click ? () => click(headSeat?.id, headSeat?.seatName) : undefined, `head-${segIdx}`)}
                </LongTablesRow>
              )}
            </LongWithHeadGroup>
          );
        })}
      </LongTablesWithHeadContainer>
    );
  }

  if (isLongHorizontal || isLongOneSide) {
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
                      const sh = typeof isTableHighlighted === "function" && isTableHighlighted(sid, sno);
                      const handleClick = typeof onTableClick === "function" ? () => onTableClick(sid, sno) : undefined;
                      return (
                        <LongTableSeat key={sid ?? `top-${rowIndex}-${si}`} as="div" onClick={handleClick} style={handleClick ? { cursor: "pointer" } : undefined} $isHighlighted={sh} $isFilterHighlighted={false} $isFull={false}>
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
                    const sh = typeof isTableHighlighted === "function" && isTableHighlighted(sid, sno);
                    const handleClick = typeof onTableClick === "function" ? () => onTableClick(sid, sno) : undefined;
                    return (
                      <LongTableSeat key={sid ?? `bottom-${rowIndex}-${si}`} as="div" onClick={handleClick} style={handleClick ? { cursor: "pointer" } : undefined} $isHighlighted={sh} $isFilterHighlighted={false} $isFull={false}>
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
                  const sh = typeof isTableHighlighted === "function" && isTableHighlighted(sid, sno);
                  const handleClick = typeof onTableClick === "function" ? () => onTableClick(sid, sno) : undefined;
                  return (
                    <LongTableSeat key={sid ?? `left-${rowIndex}-${si}`} as="div" onClick={handleClick} style={handleClick ? { cursor: "pointer" } : undefined} $isHighlighted={sh} $isFilterHighlighted={false} $isFull={false}>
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
                  const sh = typeof isTableHighlighted === "function" && isTableHighlighted(sid, sno);
                  const handleClick = typeof onTableClick === "function" ? () => onTableClick(sid, sno) : undefined;
                  return (
                    <LongTableSeat key={sid ?? `right-${rowIndex}-${si}`} as="div" onClick={handleClick} style={handleClick ? { cursor: "pointer" } : undefined} $isHighlighted={sh} $isFilterHighlighted={false} $isFull={false}>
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

/**
 * CustomLayoutView - read-only display of custom layout
 * - No drag
 * - No grid overlay
 * - Same size as CustomLayoutPanel (CANVAS_SIZE 2500x2500)
 */
function CustomLayoutView({
  groups = [],
  eventStages = [],
  isTableHighlighted,
  onTableClick,
  layoutScrollRef,
  eventBackgroundImage = null,
}) {
  const sortedStages = [...(eventStages || [])].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  const firstStage = sortedStages[0];
  const isShowStage = firstStage?.isDisable;
  const stagePositionX = resolveStagePositionX(firstStage?.positionX);
  const stageTitle = firstStage?.stageTitle && String(firstStage.stageTitle).trim() ? String(firstStage.stageTitle).trim() : "STAGE";
  useLayoutEffect(() => {
    const el = layoutScrollRef?.current;
    if (!el || !groups?.length) return;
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
  }, [groups]);

  let acc = 1;
  const startOffsets = groups.map((g) => {
    const start = acc;
    const tableCount = getGroupTablesFlat(g).length || Math.floor((g.guestTotal || 0) / (g.capacity || 1)) || 0;
    const tableType = getTableTypeValue(g);
    const total = tableType === "round" ? tableCount : tableType === "long-with-head" ? (Number(g.guestTotal) || tableCount * (g.capacity || 1)) : tableCount * (g.capacity || 1);
    acc += total;
    return start;
  });

  return (
    <LayoutScrollArea ref={layoutScrollRef} $isCenterStage={false} style={{ position: "relative", zIndex: 1, minHeight: 500, flex: 1, background: "#e0efff", borderRadius: 20, padding: `${eventBackgroundImage ? '0px' : '16px'}`, display: "block" }}>
      <div
        style={{
          padding: "16px 0px",
          width: CANVAS_SIZE,
          height: CANVAS_SIZE,
          minHeight: CANVAS_SIZE,
          margin: "0 auto",
          position: "relative",
          backgroundImage: eventBackgroundImage
            ? `url("${eventBackgroundImage}")`
            : "none",
          backgroundSize: "contain",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <CanvasInner>
          {!isShowStage && (
            <StageArea
              $matchTablesWidth
              style={{ width: CANVAS_SIZE, minWidth: CANVAS_SIZE, height: 50, margin: "0px  auto 16px", position: "relative", top: 0, left: 0, zIndex: 2, overflow: "visible" }}
            >
              <StageWrapper style={{ left: `${stagePositionX}px` }}>
                <StageButton style={{ cursor: "default" }}>
                  {stageTitle}
                </StageButton>
              </StageWrapper>
            </StageArea>

          )}
          <CanvasPlacement>
            {groups.map((group, index) => {
              const left = safePosition(group.positionX);
              const top = safePosition(group.positionY);
              return (
                <div
                  key={group.id}
                  style={{
                    position: "absolute",
                    left: `${left}px`,
                    top: `${top}px`,
                    pointerEvents: "auto",
                    zIndex: 1,
                  }}
                >
                  <GroupBlockContentView
                    group={group}
                    startSeatOffset={startOffsets[index]}
                    isTableHighlighted={isTableHighlighted}
                    onTableClick={onTableClick}
                  />
                </div>
              );
            })}
          </CanvasPlacement>
        </CanvasInner>
      </div>
    </LayoutScrollArea>
  );
}

export default CustomLayoutView;
