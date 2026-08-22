"use client";

import React from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";

function EventLayoutPreview({ values }) {
  const router = useRouter();
  const totalGuests = Number(values?.totalGuests || 0);
  const guestsPerTable = Number(values?.guestsPerTable || 1);
  const columns = Math.max(Number(values?.columns || 1), 1);

  const safeGuestsPerTable = guestsPerTable > 0 ? guestsPerTable : 1;
  const totalTables =
    totalGuests > 0 ? Math.ceil(totalGuests / safeGuestsPerTable) : 0;

  const tables = Array.from({ length: totalTables }, (_, i) => i + 1);

  const handleManageSeating = () => {
    router.push("/seating-layout/manage-seat");
  };

  return (
    <PreviewCard>
      <PreviewHeader>
        <div>
          <PreviewTitle>Live Layout Preview</PreviewTitle>
          <PreviewCaption>
            {totalTables} tables for {totalGuests || 0} guests (
            {safeGuestsPerTable} per table)
          </PreviewCaption>
        </div>
        <SaveButton type="button" onClick={handleManageSeating}>Manage Seating</SaveButton>
      </PreviewHeader>

      <PreviewBody>
        <StageArea>
          <StageButton type="button">STAGE</StageButton>
        </StageArea>

        <TablesGrid $columns={columns}>
          {tables.map((num) => (
            <TableCell key={num}>{num}</TableCell>
          ))}
        </TablesGrid>
      </PreviewBody>

      <PreviewFooter>
        <FooterStat>
          <FooterLabel>Total Tables</FooterLabel>
          <FooterValue>{totalTables}</FooterValue>
        </FooterStat>
        <FooterStat>
          <FooterLabel>Capacity per Table</FooterLabel>
          <FooterValue>{safeGuestsPerTable}</FooterValue>
        </FooterStat>
        <FooterStat>
          <FooterLabel>Columns</FooterLabel>
          <FooterValue>{columns}</FooterValue>
        </FooterStat>
      </PreviewFooter>
    </PreviewCard>
  );
}

const PreviewCard = styled.section`
  height: 100%;
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #cfcece;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #000000;
`;

const SaveButton = styled.button`
  width: fit-content;
  padding: 10px 12px;
  border-radius: 12px;
  border: none;
  background: #2563eb;
  color: #f9fafb;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
`;
const PreviewHeader = styled.header`
  display: flex;
  justify-content: space-between;
  gap: 4px;
`;

const PreviewTitle = styled.h2`
  margin: 0;
  font-size: 13px;
  font-weight: 600;
`;

const PreviewCaption = styled.span`
  font-size: 11px;
  color: #9ca3af;
`;


const PreviewBody = styled.div`
  flex: 1;
  background: #334155;
  border-radius: 10px;
  border: 1px solid #111827;
  padding: 18px 18px 16px;
  display: flex;
  align-items: center;
  justify-content: start;
  flex-direction: column;
  gap: 16px;
`;

const StageArea = styled.div`
  display: flex;
  justify-content: center;
`;

const StageButton = styled.button`
  width: 150px;
  padding: 4px 22px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: #f9fafb;
  font-size: 16px;
  font-weight: 700;
`;

const TablesGrid = styled.div`
  width: fit-content;
  display: grid;
  grid-template-columns: repeat(${(p) => p.$columns}, minmax(0, 1fr));
  gap: 8px;
  justify-items: center;
`;

const TableCell = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 10px;
  border: 1px solid #ffffff;
  background: #334155;
  color: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
`;

const PreviewFooter = styled.footer`
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding-top: 4px;
`;

const FooterStat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 10px;
  color: #000000;
`;

const FooterLabel = styled.span``;

const FooterValue = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: #000000;
`;

export default EventLayoutPreview;
