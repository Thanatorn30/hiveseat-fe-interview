import styled from "styled-components";

// Shared components (copied from TableLayout.styles.js - no dependency)
export const PreviewCard = styled.section`
  min-height: 100vh;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;

  @media (max-width: 480px) {
    min-height: 100vh;
    border: none;
    padding: 0;
  }
`;

export const PreviewHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: end;

  @media (max-width: 768px) {
    justify-content: center;
    margin-bottom: 16px;
  }
`;

export const ButtonGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 480px) {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    justify-items: center;
  }

  @media (min-width: 481px) and (max-width: 768px) {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    justify-items: center;
  }

  @media (min-width: 769px) and (max-width: 1024px) {
    gap: 6px;
  }
`;

export const PreviewSubHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28px;
  width: 100%;

  @media (max-width: 768px) {
    margin-bottom: 16px;
  }
`;

export const CaptionContainer = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  width: 100%;

  @media (max-width: 768px) {
    gap: 6px;
  }
`;

export const CaptionRow = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;

  @media (max-width: 768px) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    justify-items: start;
    align-items: center;
    gap: 12px;
  }

  @media (min-width: 769px) and (max-width: 1024px) {
    gap: 8px;
  }
`;

export const PreviewCaption = styled.span`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  font-size: 14px;
  color: #6b7280;
  white-space: nowrap;

  svg {
    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    font-size: 12px;
    gap: 4px;
    width: 100%;
    justify-content: flex-start;

    svg {
      width: 20px;
      height: 20px;
    }
  }

  @media (min-width: 769px) and (max-width: 1024px) {
    font-size: 13px;
    gap: 5px;

    svg {
      width: 24px;
      height: 24px;
    }
  }
`;

export const PreviewBody = styled.div`
  min-height: 100vh;
  width: 100%;
  overflow: auto;
  flex: 1;
  background: #e0efff;
  border-radius: 12px;
  padding: 30px 16px;

  display: flex;
  flex-direction: ${(p) => (p.$isCenterStage ? "row" : "column")};
  gap: ${(p) => {
    if (p.$isCenterStage) return "24px";
    return p.$isFrontCenterStage || p.$isLongTables ? "32px" : "16px";
  }};
  align-items: ${(p) => {
    if (p.$isCenterStage) return "start";
    return p.$isFrontCenterStage || p.$isLongTables ? "center" : "flex-start";
  }};
  justify-content: ${(p) => (p.$isCenterStage ? "center" : "flex-start")};
  cursor: grab;
  user-select: none;
  touch-action: pan-x pan-y;
  overscroll-behavior: contain;

  @media (pointer: coarse) {
    cursor: auto;
    touch-action: auto;
  }
  scrollbar-width: thin;
  scrollbar-color: #007fff transparent;

  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
    background: transparent;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #007fff;
    border-radius: 999px;
  }

  &:active {
    cursor: grabbing;
  }
`;

export const LayoutScrollArea = styled.div`
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  height: 100%;
  max-width: 1500px;
  min-width: 0;
  gap: ${(p) => (p.$isCenterStage ? "24px" : "16px")};
  align-self: stretch;
  user-select: none;
  touch-action: pan-x pan-y;

  @media (pointer: coarse) {
    touch-action: auto;
  }
`;

export const StageArea = styled.div`
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  align-self: ${(p) => (p.$matchTablesWidth ? "stretch" : "center")};
`;

export const StageButton = styled.div`
  padding: ${(p) => {
    if (p.$isCenterStage) return "48px 10px";
    return "10px 48px";
  }};
  border-radius: ${(p) => {
    if (p.$isCenterStage) return "12px";
    return "12px";
  }};
  border: none;
  background: rgb(0, 153, 255);
  color: #f9fafb;
  font-size: ${(p) => {
    if (p.$isCenterStage) return "18px";
    return "18px";
  }};
  font-weight: 600;
  letter-spacing: ${(p) => {
    if (p.$isCenterStage) return "0.05em";
    return "0.05em";
  }};
  cursor: default;
  text-orientation: ${(p) => (p.$isCenterStage ? "upright" : "mixed")};
  height: ${(p) => (p.$isCenterStage ? "20px" : "100%")};
  width: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const TablesGrid = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  width: max-content;
  min-width: max-content;
  align-self: center;
`;

export const TablesRow = styled.div`
  width: max-content;
  min-width: max-content;
  display: grid;
  grid-template-columns: repeat(${(p) => p.$columns}, auto);
  gap: ${(p) => {
    if (p.$isCenterStage) return "16px";
    return "48px";
  }};
  margin: ${(p) => (p.$isCenterStage ? "0 auto" : "0")};
`;

export const RowBreak = styled.div`
  width: 100%;
  height: 40px;
`;

export const TableColumn = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const LongTablesContainer = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 24px;
  width: max-content;
  min-width: max-content;
`;

export const LongTablesWithHeadContainer = styled.div`
  display: flex;
  /* flex-direction: column; */
  align-items: center;
  gap: 24px;
  width: max-content;
  min-width: max-content;
`;

export const LongWithHeadGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
`;

export const LongTablesRow = styled.div`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$columns}, auto);
  gap: 32px;
  width: fit-content;
  min-width: fit-content;
`;

export const LongTable = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;
  min-height: 100px;
`;

export const LongTableWithHead = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px 20px 4px;
  min-height: 100px;
`;

export const LongTableSeatsGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 0 0 auto;
`;

export const LongTableHorizontal = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px 20px;
  min-width: 120px;
`;

export const LongTableSeatsGroupHorizontal = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 0 0 auto;
`;

export const LongTableSymbolHorizontal = styled.div`
  width: 100%;
  min-width: 100px;
  height: 32px;
  background: rgba(58, 121, 255, 0.15);
  border: 2px solid rgba(37, 99, 235, 0.4);
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  &:before {
    content: "โต๊ะ";
    font-size: 16px;
    font-weight: 600;
    color: #005fbf;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
  }
`;

export const LongTableSymbol = styled.div`
  width: 32px;
  height: 100%;
  background: rgba(58, 121, 255, 0.15);
  border: 2px solid rgba(37, 99, 235, 0.4);
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  &:before {
    content: "โต๊ะ";
    font-size: 16px;
    font-weight: 600;
    color: #005fbf;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(90deg);
    z-index: 1;
  }
`;

export const LongTableSymbolHead = styled.div`
  width: 32px;
  height: 100%;
  background: rgba(58, 121, 255, 0.15);
  border: 2px solid rgba(37, 99, 235, 0.4);
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  &:before {
    content: "โต๊ะ";
    font-size: 16px;
    font-weight: 600;
    color: #005fbf;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(90deg);
    z-index: 1;
  }
`;

export const LongTableSeat = styled.div`
  width: 32px;
  height: 32px;
  min-width: 34px;
  min-height: 34px;
  flex-shrink: 0;
  background: ${(p) => {
    if (p.$isHighlighted) return "#007fff";
    if (p.$isFilterHighlighted) return "rgb(254, 178, 34)";
    if (p.$isFull) return "#ffb4b4";
    return "#ffffff";
  }};
  color: ${(p) => {
    if (p.$isHighlighted) return "#ffffff";
    if (p.$isFilterHighlighted) return "#1f2937";
    if (p.$isFull) return "#1f2937";
    return "#007fff";
  }};
  border-radius: 10px;
  border: 2px solid
    ${(p) => {
      if (p.$isHighlighted) return "#007fff";
      if (p.$isFilterHighlighted) return "rgb(254, 178, 34)";
      if (p.$isFull) return "#ffb4b4";
      return "transparent";
    }};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    background: ${(p) => {
      if (p.$isHighlighted) return "#0066cc";
      if (p.$isFilterHighlighted) return "rgb(254, 178, 34)";
      if (p.$isFull) return "#ff9f9f";
      return "#0068d2";
    }};
    color: ${(p) => {
      if (p.$isHighlighted) return "#ffffff";
      if (p.$isFilterHighlighted) return "#1f2937";
      if (p.$isFull) return "#1f2937";
      return "#ffffff";
    }};
    border: 2px solid
      ${(p) => {
        if (p.$isHighlighted) return "#0066cc";
        if (p.$isFilterHighlighted) return "rgb(254, 178, 34)";
        if (p.$isFull) return "#ff9f9f";
        return "transparent";
      }};
  }
`;

export const PrimaryButton = styled.button`
  width: 70px;
  padding: 7px 14px;
  border: none;
  border-bottom: 2px solid ${(p) => (p.$isActive ? "#004d9b" : "transparent")};
  color: rgb(46, 46, 46);
  font-size: 0.75rem;
  font-weight: 400;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 6px;
  white-space: nowrap;
  transition: all 0.2s ease;
  background: #ffffff;
  border-radius: inherit !important;
  svg path {
    transition:
      fill 0.2s ease,
      stroke 0.2s ease;
  }

  &:hover {
    border-bottom-color: #004d9b;

    svg path[fill="#007fff"] {
      fill: #004d9b;
    }

    svg path[stroke="#007fff"] {
      stroke: #004d9b;
    }
  }

  &:active {
    border-bottom-color: #0066cc;
  }

  @media (max-width: 480px) {
    padding: 8px 4px;
    gap: 4px;

    svg {
      width: 24px;
      height: 24px;
    }
  }

  @media (min-width: 481px) and (max-width: 768px) {
    padding: 10px 8px;
    gap: 5px;

    svg {
      width: 28px;
      height: 28px;
    }
  }

  @media (min-width: 769px) and (max-width: 1024px) {
    padding: 6px 12px;
    font-size: 11px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    pointer-events: none;
    color: #9ca3af;
    border-bottom-color: transparent;
    width: 100%;
    svg path[fill="#007fff"] {
      fill: #9ca3af;
    }

    svg path[stroke="#007fff"],
    svg path[stroke="rgb(0, 127, 255)"] {
      stroke: #9ca3af;
    }

    &:hover {
      border-bottom-color: transparent;
    }
  }

  @media (hover: none) {
    &:active:not(:disabled) {
      border-bottom-color: #007fff;
    }
  }
`;

export const LogoContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 120px;
  height: 120px;
  margin-bottom: 6px;
  @media (max-width: 768px) {
    width: 100px;
    height: 100px;
  }
`;

export const LogoItem = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

export const TableGroupText = styled.div`
  display: flex;
  flex-direction: row;
  align-items: end;
  justify-content: space-between;
  gap: 4px;
  @media (max-width: 480px) {
    flex-direction: row;
    align-items: end;
    justify-content: center;
    gap: 4px;
  }
`;

export const GroupInfoText = styled.div`
  display: flex;
  flex-direction: row;
  align-items: start;
  justify-content: center;
  gap: 8px;
  @media (max-width: 480px) {
    flex-direction: column;
  }
`;

export const ColorDotText = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const ColorDot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${(props) => props.$color || "#000000"};
  flex-shrink: 0;
`;

export const ColorDotTextLabel = styled.span`
  font-size: 0.875rem;
  color: #4a4a4a;
`;

export const TitleContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

export const TitleItem = styled.h2`
  display: flex;
  color: #4a4a4a;
  font-size: 2rem;
  text-align: center;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0;
  @media (max-width: 768px) {
    font-size: 1.625rem;
    text-align: center;
  }
`;

export const TextItem = styled.p`
  display: flex;
  text-align: center;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  font-weight: 500;
  color: #4a4a4a;
  margin: 0;
  @media (max-width: 768px) {
    font-size: 1rem;
    text-align: center;
  }
`;

export const TextRight = styled.p`
  font-size: 0.875rem;
  color: #4a4a4a;
  margin: 0;
  text-align: end;
`;

export const ContainerSearchSection = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: start;
  gap: 12px;
  margin-bottom: 16px;
  @media (max-width: 820px) {
    flex-direction: column;
    gap: 8px;
  }
`;

export const SearchSection = styled.section.attrs({
  "data-no-drag": true,
})`
  width: 100%;
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 clamp(12px, 4vw, 32px);
  cursor: default;
  user-select: text;
  touch-action: auto;

  @media (max-width: 768px) {
    max-width: 100%;
    align-self: stretch;
  }

  @media (max-width: 480px) {
    padding: 0;
  }
`;

export const SearchForm = styled.form`
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  width: 100%;
  align-items: stretch;

  @media (max-width: 600px) {
    gap: 10px;
  }
`;

export const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  width: 100%;
`;

export const SearchSuggestions = styled.ul`
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  max-height: 260px;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 8px 0;
  margin: 0;
  list-style: none;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.15);
  z-index: 15;

  @media (max-width: 768px) {
    border-radius: 0;
  }
`;

export const SearchSuggestionItem = styled.li`
  padding: 10px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
  color: #111827;
  font-size: 14px;
  transition: background 0.2s ease;

  &:hover {
    background: #f3f4f6;
  }
`;

export const SearchSuggestionMeta = styled.span`
  font-size: 12px;
  color: #6b7280;
`;

export const SearchIcon = styled.div`
  position: absolute;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  pointer-events: none;
  z-index: 1;

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const SearchClearButton = styled.button`
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 0;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    color: #111827;
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
`;

export const SearchInput = styled.input`
  flex: 1;
  width: 100%;
  padding: 14px 44px 14px 40px;
  border: none;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  background: #ffffff;
  color: #111827;
  -webkit-text-fill-color: #111827;

  @media (max-width: 768px) {
    font-size: 16px;
  }

  &::placeholder {
    color: #9ca3af;
    -webkit-text-fill-color: #9ca3af;
    opacity: 1;
  }

  &:focus {
    outline: none;
    border-color: #2563eb;
  }
`;

export const SearchButton = styled.button`
  flex: 0 0 auto;
  min-width: fit-content;
  height: 52px;
  padding: 0 clamp(18px, 4vw, 28px);
  border-radius: 12px;
  border: none;
  background: #007fff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s ease,
    opacity 0.2s ease,
    transform 0.2s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 768px) {
    border-radius: 0;
  }

  &:hover:enabled {
    background: #004d9b;
  }

  &:disabled {
    background: #007fff;
    color: #ffffff;
    cursor: not-allowed;
    opacity: 0.6;
  }
  white-space: nowrap;
`;

export const ResultContainer = styled.div`
  width: 100%;
  box-sizing: border-box;
  background: rgb(255, 255, 255);
  border-radius: 18px;
  padding: 20px 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  overflow: visible;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);

  @media (max-width: 480px) {
    gap: 8px;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 95%;
  }
`;

export const TextResultContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  @media screen and (max-width: 480px) {
    gap: 8px;
  }
`;

export const TextBold = styled.span`
  font-weight: 700;
`;

export const TextResultSubtitle = styled.p`
  display: flex;
  align-items: center;
  justify-content: start;
  gap: 12px;
  width: 100%;
  font-size: clamp(1rem, 3.5vw, 1.25rem);
  font-weight: 400;
  color: #111827;
  margin: 0;
  text-align: center;
`;

export const TextResultGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
`;

export const TextResultTable = styled.h3`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  font-size: 48px;
  font-weight: 700;
  color: #007fff;
  margin: 0;
  text-align: center;
`;

export const TextResultTableName = styled.p`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  font-size: 14px;
  font-weight: 400;
  color: rgb(0, 0, 0);
  margin: 0;
  text-align: center;
`;

export const IconResultContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 4px;
  width: 100%;
`;

export const SearchError = styled.p`
  height: 21px;
  margin: 0px;
  font-size: 0.875rem;
  color: #b91c1c;
  text-align: left;
  width: 100%;
  padding: 0 12px;
`;

export const FilterSection = styled.section.attrs({
  "data-no-drag": true,
})`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 clamp(12px, 4vw, 32px);
  cursor: default;
  user-select: text;
  touch-action: auto;

  @media (max-width: 768px) {
    max-width: 100%;
    align-self: stretch;
  }

  @media (max-width: 480px) {
    padding: 0;
  }
`;

export const FilterSelectWrapper = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
`;

export const FilterSelect = styled.select`
  width: 100%;
  padding: 12px ${(p) => (p.$hasClearButton ? "44px" : "44px")} 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  background: #ffffff;
  color: #111827;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;

  &:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  &:hover {
    border-color: #9ca3af;
  }

  option {
    padding: 8px;
  }
`;

export const FilterChevronIcon = styled.div`
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  color: #9ca3af;
  pointer-events: none;
  z-index: 1;
  transition:
    transform 0.2s ease,
    color 0.2s ease;

  svg {
    width: 20px;
    height: 20px;
  }

  ${(p) =>
    p.$isOpen &&
    `
    transform: rotate(180deg);
  `}
`;

export const FilterClearButton = styled.button`
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 0;
  z-index: 1;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    color: #111827;
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
`;

// Constants
export const CANVAS_SIZE = 2500;
export const STAGE_BUTTON_WIDTH = 500;
export const STAGE_INITIAL_X = Math.floor((CANVAS_SIZE - STAGE_BUTTON_WIDTH) / 2);
const LEGACY_STAGE_BUTTON_WIDTH = 200;
const PREVIOUS_CANVAS_SIZE = 3500;
const LEGACY_STAGE_INITIAL_X = Math.floor((CANVAS_SIZE - LEGACY_STAGE_BUTTON_WIDTH) / 2);
const PREVIOUS_STAGE_INITIAL_X = Math.floor((PREVIOUS_CANVAS_SIZE - STAGE_BUTTON_WIDTH) / 2);
const PREVIOUS_LEGACY_STAGE_INITIAL_X = Math.floor((PREVIOUS_CANVAS_SIZE - LEGACY_STAGE_BUTTON_WIDTH) / 2);

export const resolveStagePositionX = (rawX) => {
  if (rawX == null || rawX === "") return STAGE_INITIAL_X;

  const numericX = Number(rawX);
  if (!Number.isFinite(numericX)) return STAGE_INITIAL_X;

  if (
    numericX === LEGACY_STAGE_INITIAL_X ||
    numericX === PREVIOUS_STAGE_INITIAL_X ||
    numericX === PREVIOUS_LEGACY_STAGE_INITIAL_X
  ) {
    return STAGE_INITIAL_X;
  }

  return numericX;
};

// Custom Layout specific styled components
export const SectionTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #1a2b5b;
`;

export const TwoColumnLayout = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;


export const FormColumn = styled.div`
  display: flex;
  gap: 16px;
  position: relative;
  /* flex-direction: column; */
  @media (max-width: 420px) {
    flex-direction: column;
    gap: 8px;
  }
`;
export const FormColumnContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  /* flex-direction: column; */
 
`;


export const FormColumnOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  border-radius: 14px;
  font-size: 20px;
  color: rgb(153, 0, 0);
  text-align: center;
  padding: 24px;
`;

export const ButtonContainer = styled.div`
  display: flex;
  justify-content: end;
`;

export const SectionTitleForm = styled.h4`
  margin: 0 0 8px 0;
  font-size: 1rem;
  font-weight: 600;
  color: #4a4a4a;
`;

export const GroupForm = styled.div`
  display: flex;
  flex-direction: column;
  align-items: end;
`;

export const SaveEventNote = styled.p`
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #dc2626;
`;

export const GroupFormCard = styled.div`
  width: 100%;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(${(p) => p.$columns || 3}, 1fr);
  gap: 12px;
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const GroupListContainer = styled.div`
  width: 100%;
  padding: 16px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const GroupListEmptyState = styled.div`
  width: 100%;
  padding: 32px 16px;
  background: #ffffff;
  border: 1px dashed #d1d5db;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #6b7280;
  font-size: 20px;
  text-align: center;
  min-height: 120px;
`;

export const ListContainer = styled.div`
  width: 100%;
  padding: 4px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background-color: rgb(255, 255, 255);
  height: 100%;
  height: 300px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const FormField = styled.div``;

export const CreateGroupButton = styled.button`
  width: 100px;
  padding: 10px 16px;
  border-radius: 12px;
  border: none;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #007fff !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode และ Mobile Dark Mode */
  color-scheme: light;

  &:hover {
    opacity: 0.95;
    background: #004d9b !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: #007fff !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background: #007fff !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;

    &:hover {
      background: #007fff !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }

    &:disabled {
      background: #007fff !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }
  }
`;
export const SavePositionButton = styled.button`
  width: 100%;
  padding: 10px 16px;
  border-radius: 12px;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  background:rgb(133, 1, 182) !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode และ Mobile Dark Mode */
  color-scheme: light;

  &:hover {
    opacity: 0.95;
    background:rgb(79, 0, 108) !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background:rgb(133, 1, 182) !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background:rgb(133, 1, 182) !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;

    &:hover {
      background:rgb(133, 1, 182) !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }

    &:disabled {
      background:rgb(133, 1, 182) !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }
  }
`;

// export const CreateGroupButton = styled.button`
//   padding: 10px 20px;
//   font-size: 1rem;
//   font-weight: 500;
//   color: #fff;
//   background: #007fff;
//   border: none;
//   border-radius: 8px;
//   cursor: pointer;
//   align-self: flex-start;
//   &:hover:not(:disabled) {
//     background: #0066cc;
//   }
//   &:disabled {
//     background: #9ca3af;
//     cursor: not-allowed;
//   }
// `;

export const AddGroupFormButton = styled.button`
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 500;
  color: #007fff;
  background: #f0f9ff;
  border: 1px solid #007fff;
  border-radius: 8px;
  cursor: pointer;
  &:hover {
    background: #e0f2fe;
  }
`;

export const PreviewColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
`;

export const SavePositionsBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 10px;
`;

export const SavePositionsHint = styled.span`
  font-size: 13px;
  color: #0369a1;
`;

export const SavePositionsButton = styled.button`
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 500;
  color: #fff;
  background: #007fff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #0066cc;
  }
  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
  }
`;

export const StageWrapper = styled.div`
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 4px;
`;

export const StageSaveIcon = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 6px;
  cursor: pointer;
  &:hover:not(:disabled) {
    background: #fff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.15);
  }
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

export const StageEditRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-width: 0;
`;

export const StageTitleInput = styled.input`
  flex: 1;
  min-width: 0;
  padding: 4px 8px;
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  background: rgb(0, 153, 255);
  border-bottom: 1px solid #ffffff;
  border-top: none;
  border-left: none;
  border-right: none;
  outline: none;
  &::placeholder {
    color: #9ca3af;
  }
  &:focus {
    border-color: #ffffff;
  }
`;

export const StageIconButton = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(0, 153, 255);
  border: none;
  cursor: pointer;
  flex-shrink: 0;
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
`;

export const StageDisplayRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  & > span {
    flex: 1;
    min-width: 0;
  }
`;

export const StageEditIcon = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background: inherit;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  color: #f9fafb;
  flex-shrink: 0;
  &:hover {
    padding: 4px;
    background: rgba(255, 255, 255, 0.5);
  }
`;

export const LoadingText = styled.p`
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  padding: 16px;
`;

export const CanvasGridOverlay = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  min-height: 100%;
  pointer-events: none;
  z-index: 0;
  background-image:
    linear-gradient(
      to right,
      transparent calc(50% - 1px),
      rgba(0, 127, 255, 0.35) 50%,
      transparent calc(50% + 1px)
    ),
    linear-gradient(
      to bottom,
      transparent calc(50% - 1px),
      rgba(0, 127, 255, 0.35) 50%,
      transparent calc(50% + 1px)
    ),
    linear-gradient(to right, rgba(0, 127, 255, 0.12) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 127, 255, 0.12) 1px, transparent 1px);
  background-size:
    100% 100%,
    100% 100%,
    24px 24px,
    24px 24px;
  background-position:
    0 0,
    0 0,
    0 0,
    0 0;
`;

export const CanvasInner = styled.div`
  width: ${CANVAS_SIZE}px;
  min-width: ${CANVAS_SIZE}px;
  height: ${CANVAS_SIZE}px;
  min-height: ${CANVAS_SIZE}px;
  margin: 0 auto;
  position: relative;
  z-index: 1;
`;

export const CanvasPlacement = styled.div`
  position: relative;
  width: ${CANVAS_SIZE}px;
  height: ${CANVAS_SIZE}px;
  min-width: ${CANVAS_SIZE}px;
  min-height: ${CANVAS_SIZE}px;
`;

export const GroupBlockWrapper = styled.div`
  border-radius: 8px;
  transition:
    box-shadow 0.2s ease,
    background 0.2s ease;
  ${({ $isHighlighted }) =>
    $isHighlighted &&
    `
    background: rgba(0, 127, 255, 0.12);
    box-shadow: 0 0 0 2px rgba(0, 127, 255, 0.5);
  `}
  &:active {
    cursor: grabbing;
  }
`;

export const GroupList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const GroupItem = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition:
    box-shadow 0.2s ease,
    background 0.2s ease;
  ${({ $isHighlighted }) =>
    $isHighlighted &&
    `border: 1px solid #007fff;
    
    // box-shadow: 0 0 0 2px rgba(0, 127, 255, 0.6);
  `}
`;

export const GroupItemInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const GroupItemType = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #4a4a4a;
`;

export const GroupTableType = styled.span`
  font-size: 10px;
  font-weight: 500;
  color: #4a4a4a;
`;

export const GroupItemStat = styled.span`
  font-size: 12px;
  color: #4a4a4a;
`;

export const DeleteBtn = styled.button`
  padding: 6px 12px;
  font-size: 12px;
  color: #dc2626;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 6px;
  cursor: pointer;
  &:hover {
    background: #fee2e2;
  }
`;

export const ZoomControls = styled.div`
  position: absolute;
  top: 16px;
  right: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
`;
export const DownloadControls = styled.div`
  position: absolute;
  top: 16px;
  left: 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 10;
  /* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); */
  border-radius: 12px;
  overflow: hidden;
  /* background: #fff; */
`;

export const StageToggleButton = styled.button`
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border: none;
  border-top: 1px solid #e5e7eb;
  background: #fff;
  color: #111827;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition:
    background 0.2s,
    opacity 0.2s;
  &:hover:not(:disabled) {
    background: #f8fafc;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const StageToggleText = styled.span`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
`;

export const StageToggleHint = styled.span`
  font-size: 11px;
  font-weight: 500;
  color: #6b7280;
`;

export const StageToggleTrack = styled.span`
  position: relative;
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: ${({ $checked }) => ($checked ? "#007fff" : "#d1d5db")};
  transition: background 0.2s ease;
  flex-shrink: 0;
`;

export const StageToggleThumb = styled.span`
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
  transform: translateX(${({ $checked }) => ($checked ? "18px" : "0")});
  transition: transform 0.2s ease;
`;

export const ExportPngBtn = styled.button`
  width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: none;
  border-top: 1px solid #e5e7eb;
  background: #fff;
  color: #007fff;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.2s;
  &:hover {
    background: #f0f9ff;
  }
  &:active {
    background: #e0f2fe;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const ZoomBtn = styled.button`
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: #fff;
  color: #374151;
  cursor: pointer;
  font-size: 20px;
  font-weight: 600;
  transition: background 0.2s;
  &:hover {
    background: #f3f4f6;
  }
  &:active {
    background: #e5e7eb;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
