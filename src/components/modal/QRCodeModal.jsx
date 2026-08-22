"use client";

import React, { useRef, useState, useEffect } from "react";
import styled from "styled-components";
import {
  ModalOverlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  SecondaryButton,
} from "./GuestStatModal";
import AlertComponent from "../AlertComponent";

function QRCodeModal({ open, eventId, onClose }) {
  const qrCodeRef = useRef(null);
  const [isCopied, setIsCopied] = useState(false);
  const timeoutRef = useRef(null);
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    type: "info",
    description: "",
  });
  // ใช้ NEXT_PUBLIC_BASE_URL สำหรับ client-side หรือ fallback เป็น window.location.origin
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const qrUrl = `${baseUrl}/events/search/${eventId}`;

  const handleSaveQRCode = async () => {
    try {
      // Fetch QR code image from API
      const response = await fetch(qrCodeImageUrl);
      if (!response.ok) {
        throw new Error("Failed to fetch QR code");
      }

      // Convert response to blob
      const blob = await response.blob();

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = `qrcode-${eventId || "event"}.png`;
      link.href = url;

      // Trigger download
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error saving QR code:", error);
      setAlertState({
        open: true,
        title: "เกิดข้อผิดพลาด",
        type: "error",
        description: "ไม่สามารถบันทึก QR Code ได้ กรุณาลองใหม่อีกครั้ง",
      });
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrUrl).then(() => {
      setIsCopied(true);
      // Clear timeout เดิมถ้ามี
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      // Reset icon หลังจาก 2 วินาที
      timeoutRef.current = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    });
  };

  // Reset state เมื่อ modal ปิด
  useEffect(() => {
    if (!open) {
      setIsCopied(false);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    }
    // Cleanup เมื่อ component unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [open]);

  if (!open) return null;

  // ใช้ QR code API service
  const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(
    qrUrl
  )}`;

  return (
    <ModalOverlay onClick={onClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>QR Code สำหรับดูผังงาน</ModalTitle>
          <ModalSubtitle>
            สามารถนำ QR Code ไปสแกนเพื่อดูผังงาน
          </ModalSubtitle>
        </ModalHeader>
        <ModalBody>
          <QRCodeContainer ref={qrCodeRef}>
            <QRCodeImage src={qrCodeImageUrl} alt="QR Code" />
          </QRCodeContainer>
          <ModalSubtitle>หรือ</ModalSubtitle>
          <LinkContainer>
            {/* <LinkLabel>ลิงค์ดูผังงาน:</LinkLabel> */}
            <LinkWrapper>
              <LinkText href={qrUrl} target="_blank" rel="noopener noreferrer">
                {qrUrl}
              </LinkText>
              <CopyButton type="button" onClick={handleCopyLink}>
                {isCopied ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={16}
                    height={16}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#0bcc39"
                      d="M21 7L9 19l-5.5-5.5l1.41-1.41L9 16.17L19.59 5.59z"
                    ></path>
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={16}
                    height={16}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect
                      x="9"
                      y="9"
                      width="13"
                      height="13"
                      rx="2"
                      ry="2"
                    ></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                )}
              </CopyButton>
            </LinkWrapper>
          </LinkContainer>
        </ModalBody>
        <ModalFooter>
        <SaveButton type="button" onClick={handleSaveQRCode}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            บันทึก QR Code
          </SaveButton>
          <SecondaryButton type="button" onClick={onClose}>
            ปิด
          </SecondaryButton>
         
        </ModalFooter>
      </ModalCard>

      <AlertComponent
        open={alertState.open}
        onClose={() => setAlertState({ ...alertState, open: false })}
        title={alertState.title}
        type={alertState.type}
        description={alertState.description}
      />
    </ModalOverlay>
  );
}

export default QRCodeModal;

const QRCodeContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  /* padding: 20px; */
  background: #ffffff;
  border-radius: 12px;
  /* margin-bottom: 16px; */
`;

const QRCodeImage = styled.img`
  width: 300px;
  height: 300px;
  max-width: 100%;
  object-fit: contain;
  border-radius: 8px;
  background: #ffffff;
  padding: 12px;
`;

const LinkContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const LinkLabel = styled.div`
  font-size: 0.875rem;
  font-weight: 500;
  color: #4a4a4a;
`;

const ModalSubtitle = styled.p`
  margin: 0;
  font-size: 0.875rem;
  font-weight: 500;
  color: #4a4a4a;
`;

const LinkWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  /* background: #f9fafb; */
  border-radius: 8px;
  border: 1px solid #e5e7eb;
`;

const LinkText = styled.a`
  flex: 1;
  font-size: 12px;
  color: #2563eb;
  text-decoration: none;
  word-break: break-all;

  &:hover {
    text-decoration: underline;
  }
`;

const CopyButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 4px;
  flex-shrink: 0;
  background-color: inherit;
`;

const SaveButton = styled.button`
  padding: 6px 12px;
  border-radius: 12px;
  border: none;
  background: #007fff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: background 0.2s;

  &:hover {
    background: #1d4ed8;
  }
`;
