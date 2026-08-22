"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import { allGuestGroup } from "@/services/api/module/guestGroup";
import AppInput from "@/components/formComponent/AppInput";
import AlertComponent from "@/components/AlertComponent";

/**
 * @param {{
 *  open: boolean;
 *  onClose: () => void;
 *  selectedGuestIds: Array<string>;
 *  onAssign: (guestGroupId: string) => Promise<void>;
 *  eventId?: string;
 * }} props
 */
function BulkGroupAssignModal({
  open,
  onClose,
  selectedGuestIds = [],
  onAssign,
  eventId,
}) {
  const [guestGroups, setGuestGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [alertModal, setAlertModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  useEffect(() => {
    if (open && eventId) {
      fetchGuestGroups();
      setSelectedGroupId("");
      setAlertModal({
        open: false,
        title: "",
        description: "",
        type: "info",
      });
    } else if (!open) {
      // Reset state เมื่อปิด modal
      setSelectedGroupId("");
      setIsAssigning(false);
      setAlertModal({
        open: false,
        title: "",
        description: "",
        type: "info",
      });
    }
  }, [open, eventId]);

  const fetchGuestGroups = async () => {
    if (!eventId) {
      console.error("EventId is required to fetch guest groups");
      setGuestGroups([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await allGuestGroup(eventId);
      const groups = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
        ? response
        : [];
      setGuestGroups(groups);
    } catch (error) {
      console.error("Error fetching guest groups:", error);
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "ไม่สามารถดึงข้อมูลกลุ่มผู้ร่วมงานได้",
        type: "error",
      });
      setGuestGroups([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedGroupId) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "กรุณาเลือกกลุ่มผู้ร่วมงาน",
        type: "error",
      });
      return;
    }

    if (!selectedGuestIds || selectedGuestIds.length === 0) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "ไม่พบรายการที่เลือก กรุณาเลือกแขกที่ต้องการจัดกลุ่ม",
        type: "error",
      });
      return;
    }

    setIsAssigning(true);
    let assignSuccess = false;
    try {
      await onAssign(selectedGroupId);
      assignSuccess = true;
      // แสดง success message
      setAlertModal({
        open: true,
        title: "สำเร็จ",
        description: `จัดกลุ่มผู้ร่วมงานสำเร็จ ${selectedGuestIds.length} รายการ`,
        type: "success",
      });
      // ปิด modal หลังจากแสดง success message
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (error) {
      console.error("Error assigning group:", error);
      assignSuccess = false;
      setAlertModal({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: error?.message || "ไม่สามารถจัดกลุ่มผู้ร่วมงานได้",
        type: "error",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleClose = () => {
    // ถ้ากำลัง assign อยู่ ห้ามปิด modal
    if (isAssigning) {
      return;
    }
    
    // Reset state และปิด modal
    setSelectedGroupId("");
    setAlertModal({
      open: false,
      title: "",
      description: "",
      type: "info",
    });
    onClose();
  };

  const groupOptions = [
    ...guestGroups.map((group) => ({
      id: group.id,
      name: group.name || group.groupName,
    })),
  ];

  if (!open) return null;

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalCard onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>จัดกลุ่มผู้ร่วมงาน</ModalTitle>
          {/* <CloseButton onClick={handleClose}>×</CloseButton> */}
        </ModalHeader>
        <ModalContent>
          <InfoText>
            เลือกกลุ่มให้กับผู้ร่วมงานที่เลือก <strong>{selectedGuestIds?.length || 0}</strong> คน
          </InfoText>
          {isLoading ? (
            <LoadingText>กำลังโหลดกลุ่มผู้ร่วมงาน...</LoadingText>
          ) : (
            <SelectWrapper>
              <AppInput
                type="select"
                value={selectedGroupId}
                onChange={(value) => setSelectedGroupId(value)}
                data={groupOptions}
                placeholder="เลือกกลุ่มผู้ร่วมงาน"
              />
            </SelectWrapper>
          )}
        </ModalContent>
        <ModalFooter>
          <CancelButton type="button" onClick={handleClose} disabled={isAssigning}>
            ยกเลิก
          </CancelButton>
          <ConfirmButton
            type="button"
            onClick={handleAssign}
            disabled={!selectedGroupId || isAssigning || isLoading || !selectedGuestIds || selectedGuestIds.length === 0}
          >
            {isAssigning ? "กำลังจัดกลุ่ม..." : "ยืนยัน"}
          </ConfirmButton>
        </ModalFooter>
      </ModalCard>

      <AlertComponent
        open={alertModal.open}
        onClose={() => setAlertModal({ ...alertModal, open: false })}
        title={alertModal.title}
        description={alertModal.description}
        type={alertModal.type}
      />
    </ModalOverlay>
  );
}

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
`;

const ModalCard = styled.div`
  background: #ffffff;
  border-radius: 14px;
  width: 90%;
  max-width: 480px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  font-size: 28px;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: background 0.2s;

  &:hover {
    background: #f3f4f6;
  }
`;

const ModalContent = styled.div`
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const InfoText = styled.p`
  margin: 0;
  font-size: 14px;
  color: #374151;
  line-height: 1.5;

  strong {
    font-weight: 600;
    color: #111827;
  }
`;

const LoadingText = styled.p`
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  text-align: center;
  padding: 20px 0;
`;

const SelectWrapper = styled.div`
  width: 100%;
`;

const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
`;

const CancelButton = styled.button`
  padding: 8px 16px;
  border-radius: 6px;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 14px;
  font-weight: 500;
  color: #007fff;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    color: #004d9b;
    border-color: #004d9b;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const ConfirmButton = styled.button`
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  background: #007fff;
  font-size: 14px;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.2s;

  &:hover:not(:disabled) {
    background: #004d9b;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: #007fff;
  }
`;

export default BulkGroupAssignModal;

