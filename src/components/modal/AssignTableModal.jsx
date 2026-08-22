"use client";

import styled from "styled-components";
import {
  ModalOverlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  ModalBody,
  GuestName,
  GuestMeta,
  ModalFooter,
  SecondaryButton,
} from "./GuestStatModal";

function AssignTableModal({
  open,
  guest,
  table,
  availableTables,
  onChangeTable,
  onAdd,
  onClose,
}) {
  if (!open || !guest) return null;

  return (
    <ModalOverlay>
      <ModalCard>
        <ModalHeader>
          <ModalTitle>Assign Table</ModalTitle>
          <ModalCloseButton type="button" onClick={onClose}>
            ×
          </ModalCloseButton>
        </ModalHeader>
        <ModalBody>
          <GuestName>{guest.name}</GuestName>
          <GuestMeta>
            <span>Current Table: {guest.tableNo || "-"}</span>
            <span>Pax: {guest.pax}</span>
          </GuestMeta>
          <TableSelect
            value={table}
            onChange={(e) => onChangeTable(e.target.value)}
          >
            {availableTables.length === 0 ? (
              <option value="">No available tables</option>
            ) : (
              availableTables.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))
            )}
          </TableSelect>
        </ModalBody>
        <ModalFooter>
          <SecondaryButton type="button" onClick={onClose}>
            Cancel
          </SecondaryButton>
          <PrimaryAssignButton
            type="button"
            onClick={onAdd}
            disabled={!table || availableTables.length === 0}
          >
            Add to table
          </PrimaryAssignButton>
        </ModalFooter>
      </ModalCard>
    </ModalOverlay>
  );
}

export default AssignTableModal;

const PrimaryAssignButton = styled.button`
  padding: 7px 16px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  font-size: 12px;
  font-weight: 500;
  color: #f9fafb;
  cursor: pointer;
`;

const TableSelect = styled.select`
  width: 100%;
  margin-top: 8px;
  padding: 7px 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  font-size: 13px;
`;

