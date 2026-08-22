"use client";

import React from "react";
import styled from "styled-components";

/**
 * @param {{
 *  guestName?: string;
 *  table?: string;
 *  seat?: string;
 *  time?: string;
 *  isCheckedIn?: boolean;
 *  onCheckIn?: () => void;
 * }} props
 */
function GuestCheckedInCard({
  guestName = "John Smith",
  table = "Table 5",
  seat = "Seat A3",
  time = "7:45 PM",
  isCheckedIn = false,
  onCheckIn,
}) {
  if (!guestName) return null;

  return (
    <Card $pending={!isCheckedIn}>
      <IconCircle $pending={!isCheckedIn}>{isCheckedIn ? "✔" : "⏱"}</IconCircle>
      <StatusTitle>
        {isCheckedIn ? "Guest Checked In" : "Guest Found - Not Checked In"}
      </StatusTitle>
      <GuestName>{guestName}</GuestName>
      <TableSeat>
        {table}, {seat}
      </TableSeat>
      {isCheckedIn ? (
        <TimeText>Checked in at {time}</TimeText>
      ) : (
        <PendingRow>
          <PendingHint>This guest has not been checked in yet.</PendingHint>
          <PrimaryButton type="button" onClick={onCheckIn}>
            Check In
          </PrimaryButton>
        </PendingRow>
      )}
    </Card>
  );
}

const Card = styled.section`
  background: ${(p) => (p.$pending ? "#eff6ff" : "#e0edff")};
  border-radius: 18px;
  border: 1px solid #bfdbfe;
  padding: 22px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
`;

const IconCircle = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 999px;
  background: ${(p) => (p.$pending ? "#9ca3af" : "#2563eb")};
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f9fafb;
  font-size: 22px;
`;

const StatusTitle = styled.div`
  margin-top: 4px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
`;

const GuestName = styled.div`
  font-size: 14px;
  color: #374151;
`;

const TableSeat = styled.div`
  font-size: 13px;
  color: #111827;
  font-weight: 500;
`;

const TimeText = styled.div`
  font-size: 11px;
  color: #6b7280;
`;

const PendingRow = styled.div`
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
`;

const PendingHint = styled.span`
  font-size: 11px;
  color: #6b7280;
`;

const PrimaryButton = styled.button`
  padding: 6px 14px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: #f9fafb;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
`;

export default GuestCheckedInCard;


