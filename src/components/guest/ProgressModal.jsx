"use client";

import React from "react";
import styled from "styled-components";

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
`;

const ModalCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 24px;
  min-width: 400px;
  max-width: 500px;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
`;

const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0 0 16px 0;
`;

const ProgressContainer = styled.div`
  margin-bottom: 16px;
`;

const ProgressBarContainer = styled.div`
  width: 100%;
  height: 8px;
  background: #e5e7eb;
  border-radius: 9999px;
  overflow: hidden;
  margin-bottom: 12px;
`;

const ProgressBarFill = styled.div`
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%);
  border-radius: 9999px;
  transition: width 0.3s ease;
  width: ${(props) => props.percentage}%;
`;

const ProgressInfo = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
`;

const ProgressText = styled.span`
  font-size: 14px;
  color: #6b7280;
`;

const ProgressPercentage = styled.span`
  font-size: 16px;
  font-weight: 600;
  color: #3b82f6;
`;

const ProgressStats = styled.div`
  display: flex;
  gap: 16px;
  margin-top: 12px;
`;

const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StatLabel = styled.span`
  font-size: 12px;
  color: #6b7280;
`;

const StatValue = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${(props) => (props.$isError ? "#dc2626" : "#10b981")};
`;

/**
 * @param {{ open: boolean; type: 'delete' | 'import'; processed: number; total: number; successCount?: number; failCount?: number }} props
 */
function ProgressModal({ open, type, processed, total, successCount = 0, failCount = 0 }) {
  if (!open) return null;

  const percentage = total > 0 ? Math.round((processed / total) * 100) : 0;
  const title = type === "delete" ? "กำลังลบรายการ..." : "กำลังนำเข้าข้อมูล...";

  return (
    <ModalOverlay>
      <ModalCard>
        <ModalTitle>{title}</ModalTitle>
        <ProgressContainer>
          <ProgressInfo>
            <ProgressText>
              {processed} / {total} รายการ
            </ProgressText>
            <ProgressPercentage>{percentage}%</ProgressPercentage>
          </ProgressInfo>
          <ProgressBarContainer>
            <ProgressBarFill percentage={percentage} />
          </ProgressBarContainer>
          {(successCount > 0 || failCount > 0) && (
            <ProgressStats>
              <StatItem>
                <StatLabel>สำเร็จ</StatLabel>
                <StatValue>{successCount}</StatValue>
              </StatItem>
              {failCount > 0 && (
                <StatItem>
                  <StatLabel>ไม่สำเร็จ</StatLabel>
                  <StatValue $isError>{failCount}</StatValue>
                </StatItem>
              )}
            </ProgressStats>
          )}
        </ProgressContainer>
      </ModalCard>
    </ModalOverlay>
  );
}

export default ProgressModal;
