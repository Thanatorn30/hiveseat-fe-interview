"use client";

import React from "react";
import styled from "styled-components";

function QrScannerCard() {
  return (
    <Card>
      <CardHeader>
        <Title>สแกนเช็คอิน</Title>
        <Subtitle>Point your camera at the guest&apos;s QR code</Subtitle>
      </CardHeader>
      <ScannerBox>
        <CameraIcon>📷</CameraIcon>
        <ScannerTitle>Camera Access Required</ScannerTitle>
        <ScannerText>
          Allow camera access to scan QR codes for quick guest check-in
        </ScannerText>
        <ScannerButton type="button">Enable Camera</ScannerButton>
      </ScannerBox>
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 18px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const CardHeader = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 11px;
  color: #6b7280;
`;

const ScannerBox = styled.div`
  margin-top: 4px;
  border-radius: 14px;
  border: 1px dashed #d1d5db;
  background: #f9fafb;
  padding: 40px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`;

const CameraIcon = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 999px;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
`;

const ScannerTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  color: #111827;
`;

const ScannerText = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
  text-align: center;
  max-width: 320px;
`;

const ScannerButton = styled.button`
  margin-top: 8px;
  padding: 8px 18px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: #f9fafb;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
`;

export default QrScannerCard;


