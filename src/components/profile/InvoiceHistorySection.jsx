"use client";

import React, { useMemo } from "react";
import styled from "styled-components";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";

function InvoiceHistorySection({ paymentHistories = [], isLoading = false, error = "" }) {
  // Format payment histories for display
  const formattedInvoices = useMemo(() => {
    if (!Array.isArray(paymentHistories) || paymentHistories.length === 0) {
      return [];
    }

    return paymentHistories.map((history) => {
      // Format date
      let formattedDate = "N/A";
      if (history.createdAt) {
        const date = new Date(history.createdAt);
        formattedDate = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      } else if (history.date) {
        formattedDate = history.date;
      }

      // Format amount (amount is in cents, convert to currency)
      let formattedAmount = "0";
      if (history.amount) {
        const amountInCurrency = Number(history.amount) / 100;
        const currency = history.currency?.toUpperCase() || "THB";
        
        // If THB, show as ฿ with comma separator (no decimal)
        if (currency === "THB") {
          formattedAmount = `฿${Math.round(amountInCurrency).toLocaleString("en-US")}`;
        } else {
          formattedAmount = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
          }).format(amountInCurrency);
        }
      }

      // Format status
      const status = history.status === "succeeded" ? "Paid" : history.status || "Unknown";

      return {
        id: history.id,
        date: formattedDate,
        amount: formattedAmount,
        status: status,
        receipt: history.receipt || history.receiptUrl || null,
      };
    });
  }, [paymentHistories]);

  const handleDownload = (receiptUrl) => {
    if (receiptUrl) {
      window.open(receiptUrl, "_blank");
    }
  };

  return (
    <Card>
      <Header>
        <Title>ประวัติใบกำกับภาษี</Title>
        <Subtitle>ดาวน์โหลดใบกำกับภาษีของคุณ</Subtitle>
      </Header>

      {isLoading ? (
        <LoadingText>กำลังโหลด...</LoadingText>
      ) : error ? (
        <ErrorText>{error}</ErrorText>
      ) : formattedInvoices.length === 0 ? (
        <EmptyText>ไม่มีข้อมูลใบกำกับภาษี</EmptyText>
      ) : (
      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
                <Th align="left">วันที่</Th>
                <Th>จำนวน</Th>
                <Th>สถานะ</Th>
                <Th>การดำเนินการ</Th>
            </tr>
          </TableHead>
          <TableBody>
              {formattedInvoices.map((inv) => (
              <Tr key={inv.id}>
                <Td align="left">{inv.date}</Td>
                <Td>{inv.amount}</Td>
                <Td>
                  <StatusPill>{inv.status}</StatusPill>
                </Td>
                <Td>
                    <IconButton
                      type="button"
                      aria-label="ดาวน์โหลดใบกำกับภาษี"
                      onClick={() => handleDownload(inv.receipt)}
                      disabled={!inv.receipt}
                      title={inv.receipt ? "ดาวน์โหลดใบกำกับภาษี" : "ไม่มีใบกำกับภาษี"}
                    >
                    <DownloadOutlinedIcon fontSize="small" />
                  </IconButton>
                </Td>
              </Tr>
            ))}
          </TableBody>
        </Table>
      </TableWrapper>
      )}
    </Card>
  );
}

const Card = styled.section`
margin-bottom: 20px;
  max-height: 100vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
  @media (max-width: 820px) {
    font-size: 1rem;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #6b7280;
`;

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;

  @media (max-width: 768px) {
    overflow-x: visible;
    width: 100%;
    display: block;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 500px;
  table-layout: auto;

  @media (max-width: 768px) {
    width: auto;
    min-width: 100%;
    table-layout: auto;
    display: table;
  }
`;

const TableHead = styled.thead``;

const TableBody = styled.tbody``;

const Th = styled.th`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "center"};
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
  min-width: fit-content;

  @media (max-width: 768px) {
    padding: 10px 12px;
    font-size: 0.875rem;
    white-space: normal;
    word-wrap: break-word;
    min-width: fit-content;
  }
`;

const Td = styled.td`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "center"};
  color: #4a4a4a;
  font-size: 1rem;
  border-bottom: 1px solid #f3f4f6;
  word-wrap: break-word;
  word-break: break-word;
  min-width: 80px;
  white-space: nowrap;

  @media (max-width: 768px) {
    padding: 10px 12px;
    font-size: 0.875rem;
    min-width: fit-content;
    white-space: nowrap;
    max-width: none;
  }
`;

const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 500;
  background: rgba(16, 185, 129, 0.12);
  color: #059669;
  white-space: nowrap;
  flex-shrink: 0;
`;

const IconButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #4b5563;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: fit-content;

  &:hover:not(:disabled) {
    color: #111827;
  }

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const LoadingText = styled.p`
  margin: 16px 0;
  text-align: center;
  font-size: 12px;
  color: #6b7280;
`;

const ErrorText = styled.p`
  margin: 16px 0;
  text-align: center;
  font-size: 12px;
  color: #ef4444;
`;

const EmptyText = styled.p`
  margin: 16px 0;
  text-align: center;
  font-size: 12px;
  color: #6b7280;
`;

export default InvoiceHistorySection;


