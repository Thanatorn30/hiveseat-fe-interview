import styled from "styled-components";

export const PageRoot = styled.div`
  margin: 0 auto;
  padding: 50px 24px 48px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-height: 100vh;
  overflow: auto;

  @media (max-width: 1024px) {
    padding: 50px 20px 28px;
  }
`;

export const SearchSection = styled.section.attrs({
  "data-no-drag": true,
})`
  width: 100%;
  max-width: 720px;
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 24px;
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
  z-index: 5;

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

export const SearchResultsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const SearchResultCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px 16px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const SearchResultName = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
  margin: 0;
`;

export const SearchResultMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const SearchResultMetaItem = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.95rem;
  color: #1f2937;
`;

export const SearchResultMetaLabel = styled.span`
  font-weight: 600;
  color: #111827;
`;

export const SearchResultMetaValue = styled.span`
  color: #374151;
  white-space: pre-wrap;
`;

// ------------

export const PreviewCard = styled.section`
  height: 100vh;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
`;

export const PreviewCardForUser = styled.section`
  width: 100%;
  max-width: 1224px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
  /* padding: 0 8px; */

  @media (min-width: 768px) {
    padding: 0 16px;
  }
`;

export const PreviewUserContent = styled.div`
  width: 100%;
  background: #ffffff;
  border-radius: 28px;
  /* border: 1px solid #e5e7eb; */
  /* box-shadow: 0 30px 60px rgba(15, 23, 42, 0.08); */
  /* padding: 48px 64px 56px; */
  display: flex;
  flex-direction: column;
  gap: 32px;

  @media (max-width: 1024px) {
    /* padding: 40px 48px; */
    border-radius: 24px;
    gap: 28px;
  }

  @media (max-width: 768px) {
    /* padding: 32px 28px; */
    border-radius: 20px;
    gap: 24px;
  }

  @media (max-width: 600px) {
    /* padding: 24px 16px; */
    border-radius: 18px;
    gap: 20px;
  }
`;

export const PreviewHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: end;
  margin-bottom: 28px;
`;

export const PreviewSubHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 28px;
`;

export const PreviewTitle = styled.h2`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
`;

export const PreviewCaption = styled.span`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 14px;
  color: #6b7280;
`;

export const PreviewBodyWrapper = styled.div`
  position: relative;
  width: 100%;
  flex: 1 1 auto;
  display: flex;
`;

export const PreviewBody = styled.div`
  height: 100%;
  width: 100%;
  overflow: auto;
  flex: 1;
  min-height: 0;
  background: rgb(255, 255, 255);
  /* background: rgb(244, 244, 244); */
  border-radius: 12px;
  /* padding: 16px 48px 18px; */
  display: flex;
  flex-direction: column;
  gap: ${(p) => {
    if (p.$isCenterStage) return "24px";
    return p.$isFrontCenterStage || p.$isLongTables ? "32px" : "16px";
  }};
  /* padding: 0 clamp(8px, 4vw, 48px) clamp(16px, 5vw, 40px); */
  align-items: center;
  justify-content: ${(p) => (p.$isCenterStage ? "center" : "flex-start")};
  user-select: none;
  touch-action: auto;
  overscroll-behavior: contain;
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
`;

export const ScrollHintOverlay = styled.div`
  width: 100%;
  /* height: 100vh; */
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 2;
  opacity: ${(p) => (p.$visible ? 1 : 0)};
  visibility: ${(p) => (p.$visible ? "visible" : "hidden")};
  background-color: rgba(34, 34, 34, 0.19);
  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
`;

export const ScrollHintCard = styled.div`
  padding: clamp(18px, 4vw, 28px) clamp(26px, 6vw, 42px);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 35px 80px rgba(15, 23, 42, 0.25);
  backdrop-filter: blur(14px);
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
  max-width: 90%;
`;

export const ScrollHintIcons = styled.div`
  display: flex;
  align-items: center;
  gap: clamp(12px, 4vw, 28px);
`;

export const ScrollHintIcon = styled.span`
  width: clamp(48px, 8vw, 60px);
  height: clamp(48px, 8vw, 60px);
  border-radius: 20px;
  background: rgba(0, 127, 255, 0.12);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #007fff;
  transform: ${(p) => (p.$flip ? "scaleX(-1)" : "none")};

  svg {
    width: clamp(28px, 6vw, 34px);
    height: clamp(28px, 6vw, 34px);
    stroke: currentColor;
  }
`;

export const ScrollHintTitle = styled.div`
  font-size: clamp(1rem, 3vw, 1.25rem);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #0f172a;
`;

export const ScrollHintCaption = styled.div`
  font-size: 0.85rem;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #6b7280;
`;

export const LayoutScrollArea = styled.div`
  border-radius: 12px;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  height: 100%;
  max-width: 100%;
  min-width: 0;
  /* overflow: visible; */
  gap: ${(p) => (p.$isCenterStage ? "24px" : "16px")};
  /* padding: 16px; */
  align-self: stretch;
  user-select: none;
  touch-action: none;
`;

export const LayoutScrollAreaCenterStage = styled.div`
  border-radius: 20px;
  display: flex;
  flex: 1 1 auto;
  width: 100%;
  height: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 100vh;
  overflow-x: auto;
  overflow-y: auto;
  justify-content: flex-start;
  align-items: stretch;
  padding: 16px;
  gap: ${(p) => (p.$isCenterStage ? "24px" : "16px")};
  align-self: stretch;
  user-select: none;
  touch-action: pan-x;
  scroll-behavior: smooth;
  scrollbar-width: thin;

  background: #e0efff;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.4);
    border-radius: 999px;
  }
`;

export const StageTablesWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  width: max-content;
  min-width: 100%;
  align-self: flex-start;
  overflow: auto;
  height: 100vh;
  border-radius: 20px;
  background: #e0efff;
  padding: 30px 16px;
`;

export const StageArea = styled.div`
  display: flex;
  justify-content: center;
  width: ${(p) => (p.$matchTablesWidth ? "100%" : "fit-content")};
  max-width: 100%;
  align-self: ${(p) => (p.$matchTablesWidth ? "stretch" : "center")};
`;

export const StageButton = styled.div`
  padding: ${(p) => {
    if (p.$isCenterStage) return "48px 10px";
    return p.$isFrontCenterStage ? "10px 48px" : "6px 28px";
  }};
  border-radius: ${(p) => {
    if (p.$isCenterStage) return "12px";
    return p.$isFrontCenterStage ? "12px" : "999px";
  }};
  border: none;
  background: rgb(0, 153, 255);
  color: #f9fafb;
  font-size: ${(p) => {
    if (p.$isCenterStage) return "18px";
    return p.$isFrontCenterStage ? "18px" : "12px";
  }};
  font-weight: 600;
  letter-spacing: ${(p) => {
    if (p.$isCenterStage) return "0.05em";
    return p.$isFrontCenterStage ? "0.05em" : "normal";
  }};
  cursor: default;
  /* writing-mode: ${(p) =>
    p.$isCenterStage ? "vertical-rl" : "horizontal-tb"}; */
  text-orientation: ${(p) => (p.$isCenterStage ? "upright" : "mixed")};
  height: ${(p) => (p.$isCenterStage ? "20px" : "auto")};
  width: ${(p) => (p.$isCenterStage ? "160px" : "50%")};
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

export const RowBreak = styled.div`
  width: 100%;
  height: 32px;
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

// ------------ for center statge
export const TablesRowCenterStage = styled.div`
  width: 100%;
  min-width: max-content;
  display: grid;
  grid-template-columns: repeat(${(p) => p.$columns}, auto);
  gap: ${(p) => {
    if (p.$isCenterStage) return "16px";
    return p.$isFrontCenterStage ? "32px" : "16px";
  }};
  margin: ${(p) => (p.$isCenterStage ? "0 auto" : "0")};
`;

export const TableColumnLeft = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
  justify-content: end;
  flex-shrink: 0;
`;

export const TableColumnRight = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
  justify-content: start;
  flex-shrink: 0;
`;
// ------------

export const TableColumn = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const TableCell = styled.div`
  width: 42px;
  height: 42px;
  min-width: 34px;
  min-height: 34px;
  flex-shrink: 0;
  /* border: 1px solid #ffffff; */
  background: ${(p) => (p.$isHighlighted ? "#fde68a" : "#ffffff")};
  color: ${(p) => (p.$isHighlighted ? "#1f2937" : "#005fbf")};
  border-radius: 10px;
  border: 2px solid ${(p) => (p.$isHighlighted ? "#fbbf24" : "transparent")};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;
  box-shadow: ${(p) =>
    p.$isHighlighted
      ? "0 4px 12px rgba(251, 191, 36, 0.45)"
      : "0 1px 2px rgba(15, 23, 42, 0.12)"};

  &:hover {
    background: ${(p) => (p.$isHighlighted ? "#f8af0c" : "rgb(0, 153, 255)")};
    color: ${(p) => (p.$isHighlighted ? "#1f2937" : "#ffffff")};
    /* border: 1px solid #f3f4f6; */
    /* color: #0f172a; */
    box-shadow: ${(p) =>
      p.$isHighlighted
        ? "0 6px 14px rgba(251, 191, 36, 0.55)"
        : "0 2px 4px rgba(15, 23, 42, 0.18)"};
  }
`;

export const LongTablesContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 24px;
  width: max-content;
  min-width: max-content;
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

export const LongTableSeatsGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 0 0 auto;
`;

export const LongTableSymbol = styled.div`
  width: 40px;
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
    font-size: 14px;
    font-weight: 600;
    color: #333333;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(90deg);
    z-index: 1;
  }
`;

export const LongTableSeat = styled.div`
  width: 42px;
  height: 42px;
  min-width: 34px;
  min-height: 34px;
  flex-shrink: 0;
  /* border: 1px solid #ffffff; */
  background: ${(p) => (p.$isHighlighted ? "#007fff" : "#ffffff")};
  color: ${(p) => (p.$isHighlighted ? "#ffffff" : "#007fff")};
  border-radius: 10px;
  /* border: 2px solid ${(p) =>
    p.$isHighlighted ? "#fbbf24" : "transparent"}; */
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;
  /* box-shadow: ${(p) =>
    p.$isHighlighted
      ? "0 4px 12px rgba(251, 191, 36, 0.45)"
      : "0 1px 2px rgba(15, 23, 42, 0.12)"}; */

  &:hover {
    /* background: ${(p) =>
      p.$isHighlighted ? "#f8af0c" : "rgb(0, 153, 255)"};
    color: ${(p) => (p.$isHighlighted ? "#1f2937" : "#ffffff")}; */
    /* border: 1px solid #f3f4f6; */
    /* color: #0f172a; */
    /* box-shadow: ${(p) =>
      p.$isHighlighted
        ? "0 6px 14px rgba(251, 191, 36, 0.55)"
        : "0 2px 4px rgba(15, 23, 42, 0.18)"}; */
  }
`;

export const CenterStageContainer = styled.div`
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 24px;
  width: 100%;
  min-width: max-content;
  align-self: flex-start;
`;

export const CenterStageSide = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: fit-content;
  overflow: visible;
`;

export const CenterStageArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0 16px;
`;

export const PreviewFooter = styled.footer`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 6px;
`;

export const FooterStat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10px;
  color: #6b7280;
`;

export const FooterLabel = styled.span``;

export const FooterValue = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: #111827;
`;

export const NormalButton = styled.button`
  padding: 2px 8px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 11px;
  color: #6b7280;
  cursor: pointer;
`;

export const PrimaryButton = styled.button`
  padding: 7px 14px;
  border-radius: 999px;
  border: none;
  background: #007fff;
  color: #f9fafb;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  &:hover {
    background: rgb(2, 85, 168);
  }
  &:disabled {
    opacity: 0.5;
    cursor: default;
    background: #007fff;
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

export const TitleContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-align: center;
  padding: 0 12px;
`;

export const TitleItem = styled.h1`
  color: #1a2b5b;
  display: flex;
  font-size: 2.5rem;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: 0;
  @media (max-width: 768px) {
    font-size: 2rem;
  }
`;

export const TextItem = styled.p`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: 500;
  color: #4a4a4a;
  margin: 0;
  @media (max-width: 768px) {
    font-size: 1.25rem;
  }
`;

export const ResultContainer = styled.div`
  width: 100%;
  box-sizing: border-box;
  background: rgb(255, 255, 255);
  border-radius: 18px;
  padding: 20px 28px;
  display: flex;
  /* flex-direction: column; */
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
  /* display: grid;
  align-items: start;
  justify-items: end;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 100%;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    justify-items: center;
    text-align: center;
  } */
  @media screen and (max-width: 480px) {
    gap: 8px;
  }
`;

export const TextResultTitle = styled.h3`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
  font-size: clamp(1.2rem, 4vw, 1.5rem);
  font-weight: 600;
  color: #111827;
  margin: 0;
  text-align: center;
`;

export const TextBold = styled.span`
  font-weight: 700;
`;

export const TextResultSubtitle = styled.p`
  display: flex;
  /* flex-direction: column; */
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
  /* @media (max-width: 480px) {
    flex-direction: row;
    align-items: center;
    justify-content: center;
  } */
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

export const ContainerSection = styled.footer`
  max-width: 1224px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

export const CheckInButton = styled.button`
  margin-top: 12px;
  padding: 7px 14px;
  border-radius: 12px !important;
  border: none;
  background: rgb(7, 195, 35);
  color: #f9fafb;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition: all 0.2s ease;
  &:hover {
    background: rgb(4, 135, 24);
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: rgb(7, 195, 35);
  }
  /* @media (max-width: 480px) {
    justify-content: center;
  } */
`;

export const CheckInSuccessButton = styled.div`
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: start;
  gap: 6px;
  width: 100%;
  font-size: 14px;
  font-weight: 600;
  color: #07c323;
  @media (max-width: 480px) {
    justify-content: center;
  }
`;
