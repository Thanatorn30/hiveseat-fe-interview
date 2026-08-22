"use client";

import React, { useEffect, useState } from "react";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import styled from "styled-components";

const VARIANT_MAP = {
  info: "primary",
  success: "success",
  error: "danger",
  confirm: "primary",
};

function AlertComponent({
  open = false,
  title = "",
  type,
  modalType,
  description = "",
  onClose = () => {},
  onConfirm = () => {},
  confirmButtonLabel = "ยืนยัน",
  cancelButtonLabel = "ยกเลิก",
  confirmLoading = false,
  autoClose = false,
  autoCloseDelay = 10000,
}) {
  const [mounted, setMounted] = useState(false);
  const resolvedType = type || modalType || "info";
  const isConfirm = resolvedType === "confirm";
  const isInfo = resolvedType === "info";
  const variant = VARIANT_MAP[resolvedType] || "primary";

  // ตรวจสอบว่า component mount แล้วหรือยัง (client-side only)
  useEffect(() => {
    setMounted(true);
  }, []);

  // ถ้ายังไม่ mount ให้ return null เพื่อหลีกเลี่ยง hydration mismatch
  if (!mounted) {
    return null;
  }

  // สำหรับ success, error, confirm ใช้ modal ตามเดิม
  return (
    <>
      <Modal
        animation
        show={open && mounted}
        onHide={onClose}
        centered
        enforceFocus={false}
        restoreFocus={false}
      >
        {resolvedType !== "confirm" && (
          <Modal.Header className="remove-border" closeButton></Modal.Header>
        )}
        <ModalHeader>
          <ToastIcon $type={resolvedType}>
            {resolvedType === "success" && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={48}
                height={48}
                viewBox="0 0 48 48"
              >
                <defs>
                  <mask id="SVGKkdZ2csA">
                    <g
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={4}
                    >
                      <path
                        fill="#fff"
                        stroke="#fff"
                        d="m24 4l5.253 3.832l6.503-.012l1.997 6.188l5.268 3.812L41 24l2.021 6.18l-5.268 3.812l-1.997 6.188l-6.503-.012L24 44l-5.253-3.832l-6.503.012l-1.997-6.188l-5.268-3.812L7 24l-2.021-6.18l5.268-3.812l1.997-6.188l6.503.012z"
                      ></path>
                      <path stroke="#000" d="m17 24l5 5l10-10"></path>
                    </g>
                  </mask>
                </defs>
                <path
                  fill="#0bcc39"
                  d="M0 0h48v48H0z"
                  mask="url(#SVGKkdZ2csA)"
                ></path>
              </svg>
            )}
            {resolvedType === "info" && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={48}
                height={48}
                viewBox="0 0 24 24"
              >
                <g fill="none">
                  <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                  <path
                    fill="#f3ab12"
                    d="m13.299 3.148l8.634 14.954a1.5 1.5 0 0 1-1.299 2.25H3.366a1.5 1.5 0 0 1-1.299-2.25l8.634-14.954c.577-1 2.02-1 2.598 0M12 15a1 1 0 1 0 0 2a1 1 0 0 0 0-2m0-7a1 1 0 0 0-.993.883L11 9v4a1 1 0 0 0 1.993.117L13 13V9a1 1 0 0 0-1-1"
                  ></path>
                </g>
              </svg>
            )}
            {resolvedType === "error" && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={48}
                height={48}
                viewBox="0 0 512 512"
              >
                <path
                  fill="#f02828fc"
                  fillRule="evenodd"
                  d="M256 42.667c117.803 0 213.334 95.53 213.334 213.333S373.803 469.334 256 469.334S42.667 373.803 42.667 256S138.197 42.667 256 42.667m48.918 134.25L256 225.836l-48.917-48.917l-30.165 30.165L225.835 256l-48.917 48.918l30.165 30.165L256 286.166l48.918 48.917l30.165-30.165L286.166 256l48.917-48.917z"
                ></path>
              </svg>
            )}
           
          </ToastIcon>
          <Modal.Title>{title}</Modal.Title>
          {description && <Modal.Body>{description}</Modal.Body>}
        </ModalHeader>
        <Modal.Footer className="remove-border d-flex gap-2 justify-content-center">
          {resolvedType === "confirm" ? (
            <div className="d-flex gap-1">
              <Button
                className="btn-confirm"
                variant={variant}
                onClick={onConfirm}
                disabled={confirmLoading}
              >
                {confirmLoading ? "กำลังลบ..." : confirmButtonLabel}
              </Button>
              <Button
                className="btn-confirm btn-cancel"
                variant="secondary"
                onClick={onClose}
                disabled={confirmLoading}
              >
                {cancelButtonLabel}
              </Button>
            </div>
          ) : (
            <></>
           
          )}
        </Modal.Footer>
        {/* <Modal.Footer className="remove-border"></Modal.Footer> */}
      </Modal>
      {/* )} */}
    </>
  );
}

const ModalHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const ToastContainer = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  min-width: 320px;
  max-width: 420px;
  background: ${({ $type }) => {
    switch ($type) {
      case "info":
        return "#007fff";
      case "success":
        return "#019336";
      case "error":
        return "#ef4444";
      default:
        return "#007fff";
    }
  }};
  color: #ffffff;
  border-radius: 12px;
  padding: 16px 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  animation: slideIn 0.3s ease-out;

  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @media (max-width: 768px) {
    top: 16px;
    right: 16px;
    left: 16px;
    max-width: none;
    min-width: auto;
  }
`;

const ToastContent = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ToastIcon = styled.div`
  width: auto;
  height: auto;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
`;

const ToastTitle = styled.div`
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
`;

const ToastDescription = styled.div`
  font-size: 13px;
  line-height: 1.5;
  opacity: 0.95;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: #ffffff;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.8;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }

  &:focus {
    outline: 2px solid rgba(255, 255, 255, 0.5);
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

export default AlertComponent;
