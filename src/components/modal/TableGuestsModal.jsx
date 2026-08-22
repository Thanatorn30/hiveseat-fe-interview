"use client";

import styled from "styled-components";

function TableGuestsModal({
  tableId,
  tableName,
  guests = [],
  onClose,
  isLongTables,
}) {
  if (!tableId) return null;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>{`${
            isLongTables ? "ที่นั่ง" : "โต๊ะที่ "
          } ${tableName}`}</ModalTitle>
        </ModalHeader>
        <ModalBody>
          {guests.length > 0 ? (
            guests.map((guest) => (
              <GuestRow key={guest.id}>
                <GuestMain>
                  <div className="d-flex align-items-center gap-2">
                    <GuestName>{guest.guestName || "N/A"}</GuestName>
                    <GuestMeta>
                      <span>จำนวน: {guest.count || 0} คน</span>
                    </GuestMeta>
                    {guest.checkInStatus && (
                      <StatusBadge $status={guest.checkInStatus}>
                        {guest.checkInStatus === "confirmed"
                          ? "เช็คอินแล้ว"
                          : guest.checkInStatus === "pending"
                          ? "รอเช็คอิน"
                          : guest.checkInStatus}
                      </StatusBadge>
                    )}
                  </div>
                  <GuestMeta>
                    {guest.dietaryNotes && guest.dietaryNotes !== "-" && (
                      <span>หมายเหตุ: {guest.dietaryNotes}</span>
                    )}
                  </GuestMeta>
                </GuestMain>
              </GuestRow>
            ))
          ) : (
            <EmptyText>ไม่มีรายชื่อผู้ร่วมงานในโต๊ะนี้</EmptyText>
          )}
        </ModalBody>
        <ModalFooter>
          <SecondaryButton type="button" onClick={onClose}>
            ปิด
          </SecondaryButton>
        </ModalFooter>
      </ModalCard>
    </ModalOverlay>
  );
}

export default TableGuestsModal;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
`;

export const ModalCard = styled.div`
  width: 640px;
  max-width: 95vw;
  max-height: 80vh;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const ModalTitle = styled.h3`
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
`;

export const ModalCloseButton = styled.button`
  border: none;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  padding: 4px 8px;

  &:hover {
    color: #111827;
  }
`;

export const ModalBody = styled.div`
  margin-top: 4px;
  padding: 4px 0;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const GuestRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 4px;
  border-radius: 8px;
  border-bottom: 1px solid #e5e7eb;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #f9fafb;
  }
`;

const GuestMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
`;

export const GuestName = styled.div`
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;
`;

export const GuestMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 0.875rem;
  color: #4a4a4a;
  align-items: center;
`;

const StatusBadge = styled.span`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
  background: ${(props) =>
    props.$status === "confirmed"
      ? "#d1fae5"
      : props.$status === "pending"
      ? "#fef3c7"
      : "#f3f4f6"};
  color: ${(props) =>
    props.$status === "confirmed"
      ? "#065f46"
      : props.$status === "pending"
      ? "#92400e"
      : "#374151"};
`;

const EmptyText = styled.div`
  padding: 8px 4px;
  font-size: 1rem;
  color: #4a4a4a;
  text-align: center;
`;

export const ModalFooter = styled.div`
  margin-top: 6px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

export const SecondaryButton = styled.button`
  padding: 7px 14px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 1rem;
  color: #007fff;
  cursor: pointer;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;
