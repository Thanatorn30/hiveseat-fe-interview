"use client";

import React, { useEffect, useState, useMemo } from "react";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";
import { allGuestGroup } from "@/services/api/module/guestGroup";
import {useGuestPool} from "@/hooks/useGuestPool";

/**
 * @param {{
 *  open: boolean;
 *  formik: any;
 *  onClose: () => void;
 *  tableOptions?: Array<{ id: string; name: string }>;
 *  eventTables?: Array<{ id: string; capacity: number; used: number; seatName: string }>;
 *  isEditMode?: boolean;
 *  eventId?: string;
 *  onNotify?: (options: { type?: string; title?: string; description?: string; onConfirm?: () => void }) => void;
 * }} props
 */
function AddGuestModal({
  open,
  formik,
  onClose,
  tableOptions = [],
  eventTables = [],
  isEditMode = false,
  eventId,
  onNotify,
  editingGuest = null,
}) {
  const [guestGroupOptions, setGuestGroupOptions] = useState([]);
  const {handleFetchGuestGroup} = useGuestPool(eventId);
  const fetchGuestGroups = async () => {
    try {
      const response = await allGuestGroup(eventId);
      if (response.message == "success") {
        const groupsData = Array.isArray(response.data) ? response.data : [];
        const formattedOptions = groupsData.map((group) => ({
          id: group.id,
          name: group.name,
        }));
        setGuestGroupOptions(formattedOptions);
      }  else {
        setGuestGroupOptions([]);
      }
    } catch (error) {
      console.error("Error fetching guest groups", error);
      setGuestGroupOptions([]);
    }
  };


  useEffect(() => {
    if (open) {
      handleFetchGuestGroup(eventId);
      fetchGuestGroups(eventId)
    }
  }, [open]);

  // คำนวณ tableOptions ที่ disabled ตาม count ของ guest
  const filteredTableOptions = useMemo(() => {
    const guestCount = Number(formik?.values?.count) || 0;
    const editingGuestTableId =
      editingGuest?.eventSeats?.[0]?.eventTable?.id ||
      editingGuest?.eventSeats?.[0]?.eventTableId ||
      editingGuest?.tableNo ||
      editingGuest?.seatNumber ||
      editingGuest?.lastRemovedTableId ||
      "";
    const editingGuestCount = Number(
      editingGuest?.count ??
        editingGuest?.pax ??
        editingGuest?.eventSeats?.[0]?.count ??
        editingGuest?.eventSeats?.[0]?.pax ??
        editingGuest?.lastRemovedCount ??
        0
    );
    
    // ถ้ายังไม่กรอก count หรือไม่มี eventTables ให้ใช้ tableOptions เดิม
    if (!guestCount || eventTables.length === 0) {
      return tableOptions;
    }

    // สร้าง map ของ eventTables เพื่อเข้าถึง capacity และ used ตาม id
    const tableMap = new Map();
    eventTables.forEach((table) => {
      tableMap.set(table.id, {
        capacity: Number(table.capacity || 0),
        used: Number(table.used || 0),
      });
    });

    return tableOptions.map((option) => {
      const tableInfo = tableMap.get(option.id);
      if (!tableInfo) {
        // ถ้าไม่เจอข้อมูลใน eventTables ให้ใช้ disabled จาก option เดิม
        return option;
      }

      const { capacity, used } = tableInfo;
      let available = capacity - used;
      const isEditingCurrentTable =
        isEditMode &&
        editingGuestTableId &&
        String(option.id) === String(editingGuestTableId);

      if (isEditingCurrentTable) {
        available += editingGuestCount;
      }
      
      // ถ้า available seats น้อยกว่า guest count ให้ disabled
      const shouldDisable = available < guestCount;

      return {
        ...option,
        disabled: shouldDisable,
      };
    });
  }, [tableOptions, eventTables, formik?.values?.count, isEditMode, editingGuest]);

  // ตรวจสอบว่ามีการเปลี่ยนแปลงหรือไม่
  const hasChanges = useMemo(() => {
    if (!formik) return false;

    const values = formik.values || {};
    const initialValues = formik.initialValues || {};


    if (isEditMode) {
      // สำหรับ edit mode: เปรียบเทียบ values กับ initialValues
      return (
        values.guestName !== initialValues.guestName ||
        values.count !== initialValues.count ||
        values.guestGroupId !== initialValues.guestGroupId ||
        values.tableNo !== initialValues.tableNo ||
        values.dietaryNotes !== initialValues.dietaryNotes
      );
    } else {
      // สำหรับ create mode: ตรวจสอบว่ามีการกรอกข้อมูลที่ required หรือไม่
      return !!(values.guestName?.trim() && values.count);
    }
  }, [formik?.values, formik?.initialValues, isEditMode]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    formik.handleSubmit(e);
  };

  return (
    <Overlay>
      <ModalForm onSubmit={handleSubmit}>
        <Header>
          <Title>{isEditMode ? "แก้ไขรายชื่อ" : "เพิ่มรายชื่อ"}</Title>
          {/* <CloseIcon type="button" onClick={onClose}>
            ×
          </CloseIcon> */}
        </Header>
        <AppInput
          formik={formik}
          name="guestName"
          label="ชื่อ-นามสกุล"
          placeholder="ตัวอย่าง: นาย สมชาย สมหญิง"
          required
        />
        
        {guestGroupOptions.length > 0 && (
          <AppInput
            formik={formik}
            name="guestGroupId"
            label="กลุ่มผู้เข้าร่วม (ไม่จำเป็น)"
            type="select"
            placeholder="เลือกกลุ่มผู้เข้าร่วม"
            data={guestGroupOptions}
          />
        )}

        <AppInput
          formik={formik}
          name="count"
          label="จำนวนผู้เข้าร่วมรวม"
          type="number"
          placeholder="1"
          required

        />

        <AppInput
          formik={formik}
          name="tableNo"
          label="โต๊ะที่ (ไม่จำเป็น)"
          type="select"
          placeholder="เลือกโต๊ะ"
          data={filteredTableOptions}
        />

        <AppInput
          formik={formik}
          name="dietaryNotes"
          label="หมายเหตุพิเศษ"
          type="textarea"
          placeholder="ตัวอย่าง: อาหารกลางวัน, แพ้นมวัว"
        />

        <Footer>
         
          <PrimaryButton 
            type="submit" 
            disabled={formik?.isSubmitting || !hasChanges}
          >
            {formik?.isSubmitting ? (
              <>
                <Spinner />
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              isEditMode ? "อัพเดท" : "บันทึก"
            )}
          </PrimaryButton>
          <SecondaryButton type="button" onClick={onClose} disabled={formik?.isSubmitting}>
            ยกเลิก
          </SecondaryButton>
        </Footer>
      </ModalForm>
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
`;

const ModalForm = styled.form`
  width: 360px;
  max-width: 95vw;
  background: #ffffff;
  border-radius: 16px;
  padding: 18px 20px 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
  text-align: center;
`;

const CloseIcon = styled.button`
  border: none;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
`;

const SecondaryButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  color: #007fff;
  cursor: pointer;
  transition: opacity 0.2s ease;
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &:hover {
    border-color: #004d9b;
    color:#004d9b;
  }

`;

const PrimaryButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  background: #007fff;
  font-size: 1rem;
  font-weight: 500;
  color: #f9fafb;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.2s ease, background 0.2s ease;
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  &:not(:disabled):hover {
    background: #004d9b;
  }
`;

const Spinner = styled.div`
  width: 14px;
  height: 14px;
  border: 2px solid rgba(249, 250, 251, 0.3);
  border-top-color: #f9fafb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export default AddGuestModal;
