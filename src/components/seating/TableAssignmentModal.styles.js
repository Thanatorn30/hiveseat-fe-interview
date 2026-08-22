import styled, { keyframes } from "styled-components";

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
`;

export const ModalCard = styled.div`
  position: relative;
  width: 840px;
  max-width: 95vw;
  max-height: 90vh;
  height: auto;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  padding: 18px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const spin = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

export const SavingOverlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 5;
  background: rgba(255, 255, 255, 0.75);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border-radius: 16px;
`;

export const SavingSpinner = styled.div`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 3px solid #dbeafe;
  border-top-color: #007fff;
  animation: ${spin} 0.8s linear infinite;
`;

export const SavingText = styled.div`
  font-size: 0.95rem;
  color: #1f2937;
  font-weight: 500;
`;

export const ModalHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
`;

export const StatusBar = styled.section`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const StatusRow = styled.div`
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #4b5563;
`;

export const StatusText = styled.span`
  font-size: 1rem;
  color: #4a4a4a;
`;

export const ProgressTrack = styled.div`
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: #e5e7eb;
  overflow: hidden;
`;

export const ProgressFill = styled.div`
  height: 100%;
  background: #2563eb;
  border-radius: inherit;
  transition: width 0.25s ease;
`;

export const ModalGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  min-height: 260px;
  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    display: flex;
    flex-direction: column;
  }
`;

export const TabContainer = styled.div`
  display: none;
  @media (max-width: 768px) {
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    /* padding: 4px; */
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
`;

export const TabButton = styled.div.attrs((props) => ({
  // ไม่ส่ง active prop ไปยัง DOM
}))`
  display: none;
  @media (max-width: 768px) {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 16px;
    border: none;
    background: transparent;
    font-size: 1rem;
    font-weight: 500;
    color: #4a4a4a;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -2px;
    transition: all 0.2s ease;

    ${(props) =>
      props.$active &&
      `
      border-radius: 12px;
      background: #007fff;
      color: #ffffff;
    `}
  }
`;

export const TabBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: #6b7280;
  font-size: 12px;
  font-weight: 600;
`;

export const TabContent = styled.div.attrs((props) => ({
  // ไม่ส่ง active prop ไปยัง DOM
}))`
  display: flex;
  flex-direction: column;
  @media (max-width: 768px) {
    display: ${(props) => (props.$active ? "flex" : "none")};
    width: 100%;
  }
  @media (min-width: 769px) {
    display: flex !important;
  }
`;

export const ModalColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  @media (max-width: 768px) {
    width: 100%;
  }
`;

export const ColumnTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
`;

export const FilterRow = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
`;

export const FilterInput = styled.input`
  flex: 1;
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  font-size: 12px;
`;

export const GuestList = styled.div`
  margin-top: 4px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  padding: 6px 8px;
  height: 100%;
  max-height: 290px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  @media (max-width: 480px) {
    max-height: 250px;
  }
`;

export const EmptyGuestList = styled.div`
  margin-top: 4px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  padding: 6px 8px;
  height: 290px;
  max-height: 320px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  @media (max-width: 480px) {
    height: 250px;
  }
`;

export const GuestItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px;
  border-bottom: 1px solid #e5e7eb;

  &:last-child {
    border-bottom: none;
  }

  /* &:hover {
    background: #f9fafb;
  } */
`;

export const GuestLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const GuestCheckbox = styled.input`
  width: 14px;
  height: 14px;
`;

export const GuestInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
`;

export const GuestName = styled.span`
  font-size: 1rem;
  color: #4a4a4a;
`;

export const GuestBadges = styled.div`
  border-radius: 12px;
  font-size: 0.875rem;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;
`;

export const GuestTypeBadge = styled.span`
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
  background: rgba(139, 92, 246, 0.16);
  color: #7c3aed;
`;

export const GuestGroupBadge = styled.span`
  border-radius: 12px;
  align-self: flex-start;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 500;
  background: rgba(139, 92, 246, 0.16);
  color: #7c3aed;
`;

export const GuestAddButton = styled.button`
  padding: 6px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  background: #007fff;
  color: #ffffff;

  &:hover {
    opacity: 0.95;
    background: #0056b3;
    color: #ffffff;
  }

  &:disabled {
    background: #007fff;
    color: #ffffff;
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const AssignedList = styled.div`
  margin-top: 4px;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  padding: 6px 8px;
  height: 100%;
  max-height: 290px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 4px;
  @media (max-width: 480px) {
    max-height: 250px;
  }
`;

export const AssignedItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px;
  border-bottom: 1px solid #e5e7eb;

  &:last-child {
    border-bottom: none;
  }

  /* &:hover {
    background: #f9fafb;
  } */
`;

export const AssignedGuestInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
`;

export const AssignedGuestName = styled.span`
  font-size: 1rem;
  color: #4a4a4a;
  font-weight: 500;
`;

export const AssignedGuestCount = styled.span`
  font-size: 0.75rem;
  color: #4a4a4a;
`;

export const AssignedGuestNotes = styled.span`
  font-size: 0.75rem;
  color: #4a4a4a;
`;

export const EmptyAssigned = styled.div`
  padding: 8px 4px;
  font-size: 12px;
  color: #6b7280;
`;

export const RemoveButton = styled.button`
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

export const ModalFooter = styled.footer`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
`;

export const SecondaryButton = styled.button`
  padding: 6px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #ffffff;
  color: #007fff;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;

export const PrimaryButton = styled.button`
  padding: 6px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #007fff;
  color: #ffffff;

  &:hover {
    background: #004d9b;
    color: #ffffff;
  }

  &:disabled {
    border: 1px solid #007fff;
    background: #007fff;
    color: #ffffff;
    opacity: 0.6;
    cursor: not-allowed;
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
