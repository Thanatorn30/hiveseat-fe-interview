"use client";

import React, { useEffect, useMemo, useState } from "react";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";

function getSlotId(slot) {
  return slot?.id ?? slot?._id ?? slot?.value ?? slot?.slotId ?? "";
}

function isSlotDisabled(slot) {
  const used = Number(slot?.used ?? 0);
  const credit = Number(slot?.credit ?? 0);
  if (!Number.isFinite(used) || !Number.isFinite(credit)) return false;
  return credit > 0 && used >= credit;
}


export default function SelectPackage({
  isOpen = false,
  onClose,
  onConfirm,
  title = "เลือกโควตาก่อนสร้างอีเวนท์",
  quotaSlots = [],
  isLoading = false,
  fetchError = "",
}) {
  const [selectedQuotaId, setSelectedQuotaId] = useState("");
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });
  const normalizedQuotaSlots = Array.isArray(quotaSlots) ? quotaSlots : [];

  useEffect(() => {
    if (!isOpen) return;
    // reset state ตอนเปิด modal
    setSelectedQuotaId("");
    setAlertState((prev) => ({ ...prev, open: false }));
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !fetchError) return;
    setAlertState({
      open: true,
      title: "โหลดโควตาไม่สำเร็จ",
      description: fetchError || "ไม่สามารถโหลดข้อมูลโควตาได้",
      type: "error",
    });
  }, [isOpen, fetchError]);

  useEffect(() => {
    if (!isOpen || isLoading) return;
    setSelectedQuotaId((prev) => {
      if (prev) {
        const currentSlot = normalizedQuotaSlots.find(
          (slot) => String(getSlotId(slot)) === String(prev)
        );
        if (currentSlot && !isSlotDisabled(currentSlot)) {
          return prev;
        }
      }
      const firstAvailableSlot = normalizedQuotaSlots.find(
        (slot) => !isSlotDisabled(slot)
      );
      const firstId = getSlotId(firstAvailableSlot || normalizedQuotaSlots[0]);
      return firstId ? String(firstId) : "";
    });
  }, [isOpen, isLoading, normalizedQuotaSlots]);

  const selectOptions = useMemo(() => {
    return normalizedQuotaSlots.map((slot) => {
      const id = getSlotId(slot);
      const packName = slot?.adminPurchase?.package?.name || "แพ็กเกจ";
      const exp = slot?.adminPurchase?.expirationDate;
      const expDate = exp ? new Date(exp) : null;
      const expDateStr =
        expDate && !Number.isNaN(expDate.getTime())
          ? expDate.toLocaleDateString("th-TH", {
              year: "numeric",
              month: "numeric",
              day: "numeric",
            })
          : null;
      const slotUsed = Number(slot?.used ?? 0);
      const slotCredit = Number(slot?.credit ?? 0);
      const isDisabled = isSlotDisabled(slot);
      const quotaSlotName = `${packName} จำนวนที่ใช้: ${slotUsed}/${slotCredit}${
        expDateStr ? ` (หมดอายุ: ${expDateStr})` : ""
      }`;
      return {
        id: String(id),
        name: isDisabled ? `${quotaSlotName} (เต็มแล้ว)` : quotaSlotName,
        disabled: isDisabled,
      };
    });
  }, [normalizedQuotaSlots]);

  const handleConfirm = () => {
    if (!selectedQuotaId) {
      setAlertState({
        open: true,
        title: "กรุณาเลือกโควตา",
        description: "ต้องเลือกโควตาก่อนดำเนินการต่อ",
        type: "warning",
      });
      return;
    }

    const selectedSlot = normalizedQuotaSlots.find(
      (slot) => String(getSlotId(slot)) === String(selectedQuotaId)
    );
    if (!selectedSlot || isSlotDisabled(selectedSlot)) {
      setAlertState({
        open: true,
        title: "โควตาเต็มแล้ว",
        description: "โควตาที่เลือกใช้งานครบแล้ว กรุณาเลือกโควตาอื่น",
        type: "warning",
      });
      return;
    }

    const hasAvailableSlot = normalizedQuotaSlots.some(
      (slot) => !isSlotDisabled(slot)
    );
    if (!hasAvailableSlot) {
      setAlertState({
        open: true,
        title: "ไม่มีโควตาที่ใช้งานได้",
        description: "โควตาทั้งหมดถูกใช้งานครบแล้ว",
        type: "warning",
      });
      return;
    }

    if (onConfirm) {
      onConfirm({
        quotaSlotId: selectedQuotaId,
        quotaSlot: selectedSlot || null,
      });
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <ModalOverlay>
        <ModalCard>
          <ModalHeader>
            <ModalTitle>{title}</ModalTitle>
          </ModalHeader>
          <ModalBody>
            {isLoading ? (
              <LoadingWrapper>
                <LoadingState message="กำลังโหลดข้อมูลโควตา..." />
              </LoadingWrapper>
            ) : (
              <AppInput
                name="quotaSlotId"
                type="select"
                label="เลือกโควตา"
                placeholder="เลือกโควตา"
                data={selectOptions}
                value={selectedQuotaId}
                onChange={(value) => setSelectedQuotaId(String(value))}
              />
            )}
          </ModalBody>
          <ModalFooter>
            <CancelButton type="button" onClick={onClose}>
              ยกเลิก
            </CancelButton>
            <ConfirmButton
              type="button"
              onClick={handleConfirm}
              disabled={isLoading || selectOptions.every((item) => item.disabled)}
            >
              ดำเนินการต่อ
            </ConfirmButton>
          </ModalFooter>
        </ModalCard>
      </ModalOverlay>

      <AlertComponent
        open={alertState.open}
        onClose={() => setAlertState((prev) => ({ ...prev, open: false }))}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />
    </>
  );
}

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(15, 23, 42, 0.35);
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 520px;
  background: #ffffff;
  border-radius: 14px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
`;

const ModalBody = styled.div`
  padding: 24px;
`;

const LoadingWrapper = styled.div`
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

const CancelButton = styled.button`
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
  color: #374151;
  font-size: 14px;
  cursor: pointer;
`;

const ConfirmButton = styled.button`
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  background: #007fff;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

