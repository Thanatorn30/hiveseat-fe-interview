import styled, { keyframes } from "styled-components";

export const Card = styled.section`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 14px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: 768px) {
    padding: 12px 14px 16px;
    border-radius: 12px;
  }
`;

export const TitleContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 4px;
`;

export const TitlesStyle = styled.h2`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 1.25rem;
  }
`;

export const SubtitleStyle = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;
  line-height: 1.4;
`;

export const Toolbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
`;

export const ToolbarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  flex: 1;

  @media (max-width: 768px) {
    flex-direction: row;
    width: 100%;
    gap: 8px;
  }
`;

export const ToolbarRight = styled.div`
  width: 100%;
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: stretch;
    flex-direction: column;
    gap: 8px;

    > * {
      width: 100%;
      justify-content: center;
    }
  }
`;

export const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: center;

  @media (max-width: 768px) {
    flex: 1;
    min-width: 0;
  }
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

export const SearchInput = styled.input`
  flex: 1;
  width: 100%;
  border-radius: 12px;
  padding: 14px ${(props) => (props.$hasValue ? "40px" : "16px")} 14px 34px;
  border: 1px solid #e5e7eb;
  font-size: 12px;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode */
  color-scheme: light;
  -webkit-appearance: none;
  appearance: none;
  background-color: #ffffff !important;
  background: #ffffff !important;
  color: #111827 !important;
  -webkit-text-fill-color: #111827 !important;

  &:focus {
    outline: none;
    border-color: #2563eb;
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
  }

  &::placeholder {
    color: #9ca3af !important;
    -webkit-text-fill-color: #9ca3af !important;
    opacity: 1;
  }

  /* ป้องกันการซูมอัตโนมัติเมื่อกด input บนมือถือ (iOS Safari) */
  @media (max-width: 768px) {
    font-size: 16px !important;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;

    &::placeholder {
      color: #9ca3af !important;
      -webkit-text-fill-color: #9ca3af !important;
      opacity: 1;
    }

    &:focus {
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #111827 !important;
      -webkit-text-fill-color: #111827 !important;
    }
  }
`;

export const ClearSearchButton = styled.button`
  position: absolute;
  right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #6b7280;
  z-index: 2;
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
  border-radius: 4px;

  &:hover {
    color: #111827;
    background-color: #f3f4f6;
  }

  &:active {
    background-color: #e5e7eb;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const Select = styled.select`
  width: 130px;
  padding: 7px 32px 7px 12px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  font-size: 12px;
  background: #ffffff;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 1024 1024'%3E%3Cpath fill='currentColor' d='M8.2 275.4c0-8.6 3.4-17.401 10-24.001c13.2-13.2 34.8-13.2 48 0l451.8 451.8l445.2-445.2c13.2-13.2 34.8-13.2 48 0s13.2 34.8 0 48L542 775.399c-13.2 13.2-34.8 13.2-48 0l-475.8-475.8c-6.8-6.8-10-15.4-10-24.199'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  cursor: pointer;
  text-align: left;

  &:focus {
    outline: none;
    border-color: #2563eb;
  }
`;

export const GhostButton = styled.div`
  color: rgb(101, 101, 101);
  text-decoration: underline;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px;
  &:hover {
    color: rgb(31, 37, 46);
  }

  cursor: pointer;
`;

export const PrimaryButton = styled.button`
  width: 145px;
  padding: 12px;
  background: #007fff;
  border-radius: 12px;
  border: none;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  white-space: nowrap;

  &:hover {
    background: #004d9b;
    border-color: #004d9b;
    color: rgb(255, 255, 255);
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
    padding: 10px 14px;
  }
`;

export const GuestTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;

  @media (max-width: 768px) {
    display: block;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
`;

export const TableHead = styled.thead``;

export const TableBody = styled.tbody``;

export const Th = styled.th`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  font-weight: 500;
  font-size: 1rem;
  color: #4a4a4a;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;

  @media (max-width: 768px) {
    padding: 8px 6px;
    font-size: 0.875rem;
    min-width: 80px;
  }
`;

export const SortableTh = styled(Th)`
  cursor: pointer;
  user-select: none;

  &:hover {
    background-color: #f9fafb;
  }
`;

export const Td = styled.td`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  color: #4a4a4a;
  font-size: 1rem;
  border-bottom: 1px solid #f3f4f6;

  @media (max-width: 768px) {
    padding: 8px 6px;
    font-size: 0.875rem;
    min-width: 80px;
  }
`;

export const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

export const Checkbox = styled.input`
  width: 14px;
  height: 14px;
  cursor: pointer;
  position: relative;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode */
  color-scheme: light;
  -webkit-appearance: none;
  appearance: none;
  accent-color: #007fff;
  background-color: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  transition: all 0.2s ease;

  /* Checked state */
  &:checked {
    background-color: #007fff;
    border-color: #007fff;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' d='M2 6l2 2 4-4'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
    background-size: 10px 10px;
  }

  /* Hover state */
  &:hover:not(:disabled) {
    border-color: #007fff;
  }

  /* Disabled state */
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  /* ป้องกันการซูมอัตโนมัติเมื่อกด checkbox บนมือถือ (iOS Safari) */
  @media (max-width: 768px) {
    width: 18px;
    height: 18px;
    font-size: 16px !important;

    &:checked {
      background-size: 12px 12px;
    }
  }

  /* iOS Dark Mode และ Desktop Dark Mode override - ไม่บังคับบนมือถือ */
  @media (prefers-color-scheme: dark) and (min-width: 769px) {
    color-scheme: light !important;
    accent-color: #2563eb !important;

    &:checked {
      background-color: #007fff !important;
      border-color: #007fff !important;
    }
  }
`;

export const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  @media (max-width: 768px) {
    gap: 4px;
  }
`;

export const EditButton = styled.button`
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 4px;
  &:hover {
    opacity: 0.7;
  }
`;

export const DeleteButton = styled.div`
  color: #dc2626;
  text-decoration: underline;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px;
  &:hover {
    color: rgb(139, 25, 25);
  }
`;

export const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 70px;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  background: ${(p) =>
    p["data-status"] ? "rgba(16, 185, 129, 0.12)" : "rgba(250, 21, 21, 0.16)"};
  color: ${(p) => (p["data-status"] ? "#16a34a" : "#a10707")};

  @media (max-width: 768px) {
    min-width: 60px;
    padding: 2px 8px;
    font-size: 0.875rem;
  }
`;

const CONFIRM_INVITE_COLORS = {
  pending: { bg: "#ffc544", color: "#ffffff" },
  confirmed: { bg: "#32e03e", color: "#ffffff" },
  cancelled: { bg: "#ff6161", color: "#ffffff" },
};

export const ConfirmInvitePill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 95px;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  background: ${(p) =>
    CONFIRM_INVITE_COLORS[p["data-status"]]?.bg ?? "rgba(0,0,0,0.08)"};
  color: ${(p) => CONFIRM_INVITE_COLORS[p["data-status"]]?.color ?? "#4a4a4a"};

  @media (max-width: 768px) {
    min-width: 60px;
    padding: 2px 8px;
    font-size: 0.75rem;
  }
`;

export const PaginationContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 12px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
`;

export const PaginationInfo = styled.div`
  font-size: 12px;
  color: #6b7280;

  @media (max-width: 768px) {
    text-align: center;
    width: 100%;
  }
`;

export const PaginationControls = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
    flex-direction: column;
    gap: 8px;
  }
`;

export const ItemsPerPageSelect = styled.select`
  padding: 7px 32px 7px 12px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  color: #4a4a4a;
  cursor: pointer;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 1024 1024'%3E%3Cpath fill='currentColor' d='M8.2 275.4c0-8.6 3.4-17.401 10-24.001c13.2-13.2 34.8-13.2 48 0l451.8 451.8l445.2-445.2c13.2-13.2 34.8-13.2 48 0s13.2 34.8 0 48L542 775.399c-13.2 13.2-34.8 13.2-48 0l-475.8-475.8c-6.8-6.8-10-15.4-10-24.199'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  text-align: left;

  &:focus {
    outline: none;
    border-color: #2563eb;
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 10px 32px 10px 12px;
  }
`;

export const PaginationButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
    gap: 4px;
  }
`;

export const PaginationButton = styled.button`
  min-width: 36px;
  height: 36px;
  padding: 0 12px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #1d4ed8;
    border-color: #1d4ed8;
    color: #ffffff;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  ${(p) =>
    p.$active &&
    `
    background: #007fff;
    border-color: #007fff;
    color: #ffffff;
    
    &:hover {
      background: #007fff;
      border-color: #007fff;
    }
  `}
`;

export const PaginationEllipsis = styled.span`
  min-width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #6b7280;
`;

export const CheckInStatus = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const CheckInButton = styled.button`
  padding: 6px 12px;
  border-radius: 6px;
  border: 1px solid #2563eb;
  background: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  color: #2563eb;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #2563eb;
    color: #ffffff;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  @media (max-width: 768px) {
    min-width: 60px;
    padding: 2px 8px;
    font-size: 0.875rem;
  }
`;

export const CheckInPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  background: ${(p) =>
    p.$checked ? "rgba(16, 185, 129, 0.12)" : "rgba(250, 21, 21, 0.16)"};
  color: ${(p) => (p.$checked ? "#16a34a" : "#a10707")};
  @media (max-width: 768px) {
    min-width: 60px;
    padding: 2px 8px;
    font-size: 0.875rem;
  }
`;

export const MoreActionsContainer = styled.div`
  position: relative;
`;

export const MoreActionsIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #007fff;
  transition: color 0.2s ease;

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const MoreActionsButton = styled.button`
  width: 145px;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  color: #007fff;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    border-color: #004d9b;
    color: #004d9b;

    ${MoreActionsIcon} {
      color: #004d9b;
    }
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
    padding: 10px 12px;
  }
`;

export const DropdownOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 998;
`;

export const DropdownMenu = styled.div`
  position: absolute;
  top: calc(100% + 4px);
  right: 0;
  min-width: 200px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  z-index: 999;
  overflow: hidden;

  @media (max-width: 768px) {
    right: auto;
    left: 0;
    min-width: 180px;
  }
`;

export const DropdownHeader = styled.div`
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
`;

export const DropdownItem = styled.button`
  width: 100%;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #4a4a4a;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: background 0.15s;

  &:hover:not(:disabled) {
    background: #f9fafb;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const DropdownIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const ExportIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgb(255, 255, 255);
  flex-shrink: 0;

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const DropdownDivider = styled.div`
  height: 1px;
  background: #e5e7eb;
  margin: 4px 0;
`;

export const SelectContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  width: auto;
  position: relative;
  flex-shrink: 0;

  @media (max-width: 768px) {
    flex-direction: column;
    flex-shrink: 0;
  }
`;

export const ClearButton = styled.div`
  text-align: center;
  width: 80px;
  font-size: 12px;
  color: #007fff;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
`;

export const SortableHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;

export const SortIcon = styled.span`
  font-size: 12px;
  color: #2563eb;
  font-weight: bold;
  transition: color 0.2s;
`;

export const SortIconInactive = styled.span`
  font-size: 12px;
  color: #9ca3af;
  font-weight: normal;
  transition: color 0.2s;

  &:hover {
    color: #6b7280;
  }
`;

export const ExportButton = styled.div`
  padding: 12px;
  border-radius: 12px;
  border: none;
  background: #007fff;
  color: #f9fafb;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  &:hover {
    background: #004d9b;
    color: #ffffff;
  }

  @media (max-width: 768px) {
    width: 100%;
    justify-content: center;
    padding: 10px 14px;
  }
`;

export const FilterButton = styled.div`
  height: 48px;
  display: flex;
  align-items: center;
  gap: 8px;
  /* padding: 7px 14px; */
  /* border-radius: 999px; */
  /* border: 1px solid #e5e7eb; */
  background: #ffffff;
  color: #374151;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
  position: relative;
  white-space: nowrap;
  flex-shrink: 0;

  /* &:hover {
    border-color:rgb(255, 255, 255);
    background: #007fff;
  }

  ${({ $hasActiveFilters }) =>
    $hasActiveFilters &&
    `
    border-color: #2563eb;
    background: #eff6ff;
    color: #2563eb;
  `} */

  @media (max-width: 768px) {
    /* padding: 10px 14px; */
    height: auto;
    gap: 4px;
    flex-shrink: 0;
  }
`;

export const FilterButtonIcon = styled.span`
  display: inline-flex;
  align-items: center;
  font-size: 16px;
`;

export const FilterButtonBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
`;

export const FilterDropdown = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 240px;
  max-width: 320px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 400px;
  overflow-y: auto;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode */
  color-scheme: light;
  background-color: #ffffff !important;
  background: #ffffff !important;

  @media (max-width: 768px) {
    right: 0;
    left: auto;
    min-width: 200px;
    max-width: calc(100vw - 24px);
    max-height: 300px;
    /* ป้องกันไม่ให้ dropdown ถูกตัดออกจาก viewport */
    transform: translateX(0);
  }

  @media (max-width: 480px) {
    right: 0;
    left: auto;
    min-width: 180px;
    max-width: calc(100vw - 16px);
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    background-color: #ffffff !important;
    background: #ffffff !important;
    color-scheme: light !important;
    border-color: #e5e7eb !important;
  }
`;

export const FilterDropdownSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 8px 0;

  &:not(:last-child) {
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 4px;
    padding-bottom: 12px;
  }
`;

export const FilterDropdownSectionTitle = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 8px;
  margin-bottom: 4px;

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
  }
`;

export const FilterDropdownItem = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s ease;
  font-size: 13px;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;

  &:hover {
    background: #f3f4f6;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color: #111827 !important;
    -webkit-text-fill-color: #4a4a4a !important;

    &:hover {
      background: #f3f4f6 !important;
    }
  }
`;

export const FilterCheckbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  flex-shrink: 0;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode */
  color-scheme: light;
  -webkit-appearance: none;
  appearance: none;

  /* Style สำหรับ unchecked state */
  border: 2px solid #007fff;
  background-color: #ffffff;
  border-radius: 4px;

  /* Style สำหรับ checked state */
  &:checked {
    background-color: #007fff;
    border-color: #007fff;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='none' stroke='%23ffffff' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' d='M2 6l2 2 4-4'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: center;
    background-size: 12px 12px;
  }

  /* ป้องกันการซูมอัตโนมัติเมื่อกด checkbox บนมือถือ (iOS Safari) */
  @media (max-width: 768px) {
    width: 18px;
    height: 18px;
    font-size: 16px !important;

    &:checked {
      background-size: 14px 14px;
    }
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    border-color: #007fff !important;
    background-color: #ffffff !important;

    &:checked {
      background-color: #007fff !important;
      border-color: #007fff !important;
    }
  }
`;

export const FilterRadio = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;
  accent-color: #2563eb;
`;

export const FilterDropdownFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: 8px;
  margin-top: 4px;
  @media (max-width: 768px) {
    padding: 0px;
    margin-top: 0px;
  }
`;

export const GroupFilterContainer = styled.div`
  position: relative;
  z-index: 1001;
`;

export const ActionButtonContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const inviteSpin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

export const InviteButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 0;
  transition:
    background 0.2s ease,
    transform 0.1s ease,
    opacity 0.2s ease;

  &:hover:not(:disabled) {
    background: #e5e7eb;
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  svg {
    display: block;
  }

  span {
    font-size: 0.75rem;
    color: #4b5563;
    white-space: nowrap;
  }
`;

export const InviteSpinner = styled.div`
  width: 18px;
  height: 18px;
  border-radius: 999px;
  border: 2px solid #d1d5db;
  border-top-color: #1a2b5b;
  animation: ${inviteSpin} 0.6s linear infinite;
`;

export const InfoTooltipWrapper = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 4px;
  cursor: pointer;
  touch-action: manipulation;

  @media (max-width: 768px) {
    margin-left: 2px;
    min-width: 36px;
    min-height: 36px;
  }
`;

export const InfoIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #9ca3af;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;

  &:hover {
    background: #6b7280;
  }

  @media (max-width: 768px) {
    width: 18px;
    height: 18px;
    font-size: 11px;
  }
`;

export const InfoTooltip = styled.div`
  position: absolute;
  bottom: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  background: #1f2937;
  color: #fff;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 400;
  white-space: nowrap;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.2s,
    visibility 0.2s;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);

  &::after {
    content: "";
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 6px solid transparent;
    border-top-color: #1f2937;
  }

  ${InfoTooltipWrapper}:hover &,
  ${InfoTooltipWrapper}:focus &,
  ${InfoTooltipWrapper}:focus-within &,
  ${InfoTooltipWrapper}:active & {
    opacity: 1;
    visibility: visible;
  }

  ${(p) =>
    p.$forceShow &&
    `
    opacity: 1;
    visibility: visible;
  `}

  @media (max-width: 768px) {
    white-space: normal;
    max-width: min(220px, calc(100vw - 32px));
    font-size: 11px;
    padding: 6px 10px;
    left: 50%;
    transform: translateX(-50%);

    /* แสดงด้านล่างบน mobile เพื่อหลีกเลี่ยง overflow ด้านบน */
    bottom: auto;
    top: calc(100% + 8px);

    &::after {
      top: auto;
      bottom: 100%;
      border-top-color: transparent;
      border-bottom-color: #1f2937;
    }
  }
`;
