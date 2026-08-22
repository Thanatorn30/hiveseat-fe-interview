"use client";

import styled from "styled-components";

function GuestStatModal({ type, guests = [], onClose, onOpenAssign }) {
  if (!type) return null;

  const title =
    type === "assigned"
      ? "Assigned Guests"
      : type === "unassigned"
      ? "Unassigned Guests"
      : "Total Guests";

  return (
    <ModalOverlay>
      <ModalCard>
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          <ModalCloseButton type="button" onClick={onClose}>
            ×
          </ModalCloseButton>
        </ModalHeader>
        <ModalBody>
          {guests.map((g) => (
            <GuestRow key={g.id}>
              <GuestMain>
                <GuestName>{g.name}</GuestName>
                <GuestMeta>
                  <span>Table: {g.tableNo}</span>
                  <span>Pax: {g.pax}</span>
                  {g.note && g.note !== "-" && <span>{g.note}</span>}
                </GuestMeta>
              </GuestMain>
              {type === "unassigned" ? (
                <AssignSmallButton type="button" onClick={() => onOpenAssign(g)}>
                  Assign
                </AssignSmallButton>
              ) : null}
            </GuestRow>
          ))}
          {guests.length === 0 && (
            <EmptyText>No guests in this group.</EmptyText>
          )}
        </ModalBody>
        <ModalFooter>
          <SecondaryButton type="button" onClick={onClose}>
            Close
          </SecondaryButton>
        </ModalFooter>
      </ModalCard>
    </ModalOverlay>
  );
}

export default GuestStatModal;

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
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ModalHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap:8px;
`;

export const ModalTitle = styled.h3`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

export const ModalCloseButton = styled.button`
  border: none;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
`;

export const ModalBody = styled.div`
  padding: 4px 0;
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
`;

const GuestRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 4px;
  border-radius: 8px;

  &:hover {
    background: #f9fafb;
  }
`;

const GuestMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const GuestName = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #111827;
`;

export const GuestMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 11px;
  color: #6b7280;
`;

const AssignSmallButton = styled.button`
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid #2563eb;
  background: #ffffff;
  color: #2563eb;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
`;

const EmptyText = styled.div`
  padding: 8px 4px;
  font-size: 12px;
  color: #6b7280;
`;

export const ModalFooter = styled.div`
  margin-top: 6px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

export const SecondaryButton = styled.button`
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  color: #007fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  &:hover {
    background: #1d4ed8;
    color: #ffffff;
  }
`;

