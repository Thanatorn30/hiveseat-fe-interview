"use client";

import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import BreadCrumb from "@/components/BreadCrumb";
import GuestListComponent from "@/components/guest/GuestListComponent";
import AddGuestModal from "@/components/guest/AddGuestModal";
import { useGuestPool } from "@/hooks/useGuestPool";
import AlertComponent from "@/components/AlertComponent";
import { useParams } from "next/navigation";
import { getEventById } from "@/services/api/module/event";
import { getQoutaSlotById } from "@/services/api/module/qoutaSlot";
import { getAdminMe } from "@/services/api/module/admin";

const normalizeCountValue = (value) => {
  if (value === null || typeof value === "undefined" || value === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};


export default function GuestPoolPage() {
  const [openAdd, setOpenAdd] = useState(false);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    guestId: null,
  });
  const [infoModal, setInfoModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onConfirm: null,
  });
  const [isDeletingGuest, setIsDeletingGuest] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [eventName, setEventName] = useState("");
  const [eventInviteExp, setEventInviteExp] = useState(null);
  const [checkFeature, setCheckFeature] = useState(null);
  const params = useParams();
  const eventId = params.eventId;





  // ใช้ custom hook สำหรับจัดการ guest pool
  const {
    guests,
    tableOptions,
    eventTables,
    editingGuest,
    setEditingGuest,
    handleFetchTableOptions,
    handleFetchEventTables,
    handleFetchGuestList,
    handleAddGuest,
    handleUpdateGuest,
    handleDeleteGuest,
    handleImportExcel,
    isGuestLoading,
  } = useGuestPool(eventId);

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id: "",
      guestName: "",
      count: null,
      tableNo: "",
      checkInStatus: false,
      assignedStatus: false,
      dietaryNotes: "",
      importedFromExcel: false,
      eventId: "",
      guestGroupId: "",
    },
    validate: (values) => {
      const errors = {};
      if (!values.guestName || !values.guestName.trim()) {
        errors.guestName = "ชื่อผู้เข้าร่วมงานต้องไม่เกิน 150 ตัวอักษร";
      } else if (values.guestName.length > 50) {
        errors.guestName = "ชื่อผู้เข้าร่วมงานต้องไม่เกิน 150 ตัวอักษร";
      }

      if (!values.count || Number(values.count) < 1) {
        errors.count = "จำนวนคนต้องไม่น้อยกว่า 1 คน";
      } else if (values.count > 20) {
        errors.count = "จำนวนคนต้องไม่เกิน 20 คน";
      }

      if (values.dietaryNotes) {
        if (values.dietaryNotes.length > 255) {
          errors.dietaryNotes = "รายละเอียดอาหารต้องไม่เกิน 255 ตัวอักษร";
        }
      }

      return errors;
    },
    onSubmit: async (values) => {
      const normalizedCountValue = normalizeCountValue(values.count);
      const payload = {
        guestName: values.guestName,
        count: normalizedCountValue,
        tableNo: values.tableNo,
        checkInStatus: values.checkInStatus || "pending",
        assignedStatus: values.tableNo ? true : false,
        dietaryNotes: values.dietaryNotes,
        importedFromExcel: values.importedFromExcel ? true : false,
        eventId: eventId,
        guestGroupId: values.guestGroupId ? values.guestGroupId : null,
        pax: normalizedCountValue,
      };

      if (values.id && editingGuest) {
        // Edit mode
        payload.id = values.id;
        const initialCountValue = normalizeCountValue(
          editingGuest.lastRemovedCount ??
          editingGuest.count ??
          editingGuest.pax ??
          null
        );
        const currentCountValue = normalizedCountValue;
        const result = await handleUpdateGuest(payload);
        if (result.success) {
          setOpenAdd(false);
          formik.resetForm();
          setInfoModal({
            open: true,
            title: "อัปเดตสำเร็จ",
            description: "แก้ไขข้อมูลแขกเรียบร้อยแล้ว",
            type: "success",
            onConfirm: null,
          });
          setEditingGuest(null);
        } else {
          if (result.capacityError) {
            if (typeof formik.setFieldValue === "function") {
              formik.setFieldValue("tableNo", "");
            }
            if (typeof formik.setFieldTouched === "function") {
              formik.setFieldTouched("tableNo", false, false);
            }
            setEditingGuest((prev) => {
              if (!prev) return prev;
              const previousTableId =
                prev.eventSeats?.[0]?.eventTable?.id ||
                prev.eventSeats?.[0]?.eventTableId ||
                prev.tableNo ||
                prev.seatNumber ||
                prev.lastRemovedTableId ||
                "";
              const previousCount =
                prev.count ??
                prev.pax ??
                prev.eventSeats?.[0]?.count ??
                prev.eventSeats?.[0]?.pax ??
                prev.lastRemovedCount ??
                null;
              return {
                ...prev,
                tableNo: "",
                seatNumber: "",
                eventSeats: [],
                lastRemovedTableId: previousTableId,
                lastRemovedCount: previousCount,
              };
            });
            handleNotify({
              type: "error",
              title: "ไม่สามารถบันทึกผู้ร่วมงานลงโต๊ะ/ที่นั่งได้",
              description: result.capacityError,
            });
            return;
          }
          setInfoModal({
            open: true,
            title: "อัปเดตไม่สำเร็จ",
            description: result.error || "ไม่สามารถอัปเดตได้",
            type: "error",
            onConfirm: null,
          });
        }
      } else {
        // Create mode
        const result = await handleAddGuest(payload);
        if (!result.success) {
          if (result.capacityError) {
            if (typeof formik.setFieldValue === "function") {
              formik.setFieldValue("tableNo", "");
            }
            if (typeof formik.setFieldTouched === "function") {
              formik.setFieldTouched("tableNo", false, false);
            }
            handleNotify({
              type: "error",
              title: "ไม่สามารถบันทึกได้",
              description: result.capacityError,
            });
            return;
          }
          setOpenAdd(false);
          formik.resetForm();
          setInfoModal({
            open: true,
            title: "เพิ่มแขกไม่สำเร็จ",
            description: result.error || "ไม่สามารถเพิ่มแขกได้",
            type: "error",
            onConfirm: null,
          });
          return;
        }

        setOpenAdd(false);
        formik.resetForm();
        setInfoModal({
          open: true,
          title: "สำเร็จ",
          description: "เพิ่มรายชื่อสำเร็จ",
          type: "success",
        });
      }
    },
  });

  // handle edit guest click - open modal with guest data
  const handleEditGuestClick = (guest) => {
    setEditingGuest(guest);
    const resolvedCount =
      guest.count ??
      guest.pax ??
      guest.eventSeats?.[0]?.count ??
      guest.eventSeats?.[0]?.pax ??
      null;
    formik.setValues({
      id: guest.id || "",
      guestName: guest.guestName || guest.name || "",
      count: resolvedCount,
      tableNo:
        guest.eventSeats?.[0]?.eventTable?.id ||
        guest.tableNo ||
        guest.seatNumber ||
        "",
      checkInStatus: guest.checkInStatus || false,
      assignedStatus: guest.assignedStatus || false,
      dietaryNotes: guest.dietaryNotes || guest.note || "",
      importedFromExcel: guest.importedFromExcel || false,
      eventId: guest.eventId || eventId,
      guestGroupId: guest.guestGroupId || "",
    });
    setOpenAdd(true);
  };

  // Wrapper สำหรับ handleDeleteGuest เพื่อแสดง alert
  const handleDeleteGuestWithAlert = (id) => {
    setDeleteModal({
      open: true,
      guestId: id,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.guestId) {
      setDeleteModal({ open: false, guestId: null });
      return;
    }
    setInfoModal((prev) => ({ ...prev, open: false, onConfirm: null }));
    setIsDeletingGuest(true);

    const result = await handleDeleteGuest(deleteModal.guestId);
    setDeleteModal({ open: false, guestId: null });

    if (result.success) {
      await handleFetchGuestList(eventId);
      setInfoModal({
        open: true,
        title: "ลบสำเร็จ",
        description: "ลบรายชื่อออกจากรายการเรียบร้อยแล้ว",
        type: "success",
      });
      await handleFetchEventTables(eventId);
    } else {
      setInfoModal({
        open: true,
        title: "ลบไม่สำเร็จ",
        description: result.error || "ไม่สามารถลบแขกได้",
        type: "error",
      });
    }
    setIsDeletingGuest(false);
  };

  const handleCancelDelete = () => {
    setDeleteModal({ open: false, guestId: null });
  };

  const handleNotify = ({
    type = "info",
    title = "",
    description = "",
    onConfirm,
  }) => {
    setInfoModal({
      open: true,
      type,
      title: title || (type === "info" ? "แจ้งเตือน" : "ข้อผิดพลาด"),
      description,
      onConfirm: onConfirm || null,
    });
  };

  const handleCloseInfoModal = () => {
    setInfoModal((prev) => ({
      ...prev,
      open: false,
    }));
  };

  // Wrapper สำหรับ handleImportExcel เพื่อแสดง alert
  const handleImportExcelWithAlert = async (rows, options = {}) => {
    const result = await handleImportExcel(rows, options);
    if (result.success) {
      // สร้างรายชื่อรายการที่ไม่สำเร็จ
      let failedNamesText = "";
      if (result.failCount > 0 && result.errors && result.errors.length > 0) {
        const failedNames = result.errors
          .map((err) => err.guestName || err.row?.guestName || "")
          .filter((name) => name && name.trim() !== "");

        if (failedNames.length > 0) {
          failedNamesText = `\n\nรายการที่ไม่สำเร็จ:\n${failedNames.join(", ")}`;
        }
      }

      setInfoModal({
        open: true,
        title: "นำเข้ารายชื่อสำเร็จ",
        description: `นำเข้ารายชื่อสำเร็จ ${result.successCount} รายการ${result.failCount > 0 ? `, นำเข้าไม่สำเร็จ ${result.failCount} รายการ` : ""
          }${failedNamesText}`,
        type: "success",
        onConfirm: null,
      });
      await handleFetchGuestList(eventId);
      return;
    } else {
      setInfoModal({
        open: true,
        title: "นำเข้ารายชื่อไม่สำเร็จ",
        description: result.error || "ไม่สามารถ import ข้อมูลได้",
        type: "error",
        onConfirm: null,
      });
    }
  };

  useEffect(() => {
    if (eventId) {
      handleFetchGuestList(eventId);
    }
  }, [eventId, handleFetchGuestList]);

  // Set initial loading to false after first guestList load is complete
  useEffect(() => {
    // ถ้าไม่มี eventId ให้ปิด initial loading
    if (!eventId && isInitialLoading) {
      setIsInitialLoading(false);
      return;
    }

    // เมื่อ guestList loading เสร็จแล้ว (และเคยเริ่มต้นแล้ว) ให้ปิด initial loading
    if (!isGuestLoading && eventId && isInitialLoading) {
      setIsInitialLoading(false);
    }
  }, [isGuestLoading, eventId, isInitialLoading]);

  const fetchEventData = async () => {
    if (!eventId) return;

    try {
      const response = await getEventById(eventId);
      const eventData = Array.isArray(response?.data)
        ? response.data[0] || {}
        : response?.data || response || {};
      const quotaSlotIdFromEvent = eventData?.quotaSlotId || "";

      if (eventData.eventName) {
        setEventName(eventData.eventName);
      }
      if (quotaSlotIdFromEvent) {
        try {
          const quotaSlotResponse = await getQoutaSlotById(quotaSlotIdFromEvent);
          setCheckFeature(quotaSlotResponse?.data?.adminPurchase?.package);
        } catch (error) {
          console.error("Error fetching quota slot data", error);
        }
      } else {
        try {
          const adminResponse = await getAdminMe();
          const filteredAdminPurchases = Array.isArray(adminResponse?.adminPurchases)
            ? adminResponse.adminPurchases.find(
              (purchase) => purchase?.package?.isBigPackage === false
            )
            : [];
          setCheckFeature(filteredAdminPurchases?.package);
        } catch (error) {
          console.error("Error fetching admin data", error);
        }
      }
      if (eventData.inviteExp) {
        setEventInviteExp(eventData.inviteExp);
      } else {
        setEventInviteExp(null);
      }
    } catch (error) {
      console.error("Error fetching event data", error);
    }
  };

  useEffect(() => {
    handleFetchTableOptions(eventId);
    handleFetchEventTables(eventId);
  }, [handleFetchTableOptions, handleFetchEventTables]);

  useEffect(() => {
    if (eventId) {
      fetchEventData();
    }
  }, [eventId]);

  return (
    <PageRoot>
      <HeaderBlock>
        <HeaderContent>
          <Title>รายชื่อผู้ร่วมงาน</Title>
          <Subtitle>จัดการรายชื่อผู้เข้าร่วมอีเวนท์</Subtitle>
        </HeaderContent>
      </HeaderBlock>
      <BreadCrumb
        items={[
          {
            label: eventName,
            href: `/seating-layout/${eventId}`,
          },
          {
            label: "รายชื่อผู้ร่วมงาน",
            href: `/guest-pool/${eventId}`,
          },
        ]}
      />


      <GuestListComponent
        guestData={guests}
        eventId={eventId}
        eventInviteExp={eventInviteExp}
        onAddNew={() => {
          setEditingGuest(null);
          formik.resetForm();
          setOpenAdd(true);
        }}
        onEditGuest={handleEditGuestClick}
        onDeleteGuest={handleDeleteGuestWithAlert}
        onBulkDelete={async () => {
          await handleFetchGuestList(eventId);
          await handleFetchEventTables(eventId);
          await handleFetchTableOptions(eventId);
        }}
        onImportExcel={handleImportExcelWithAlert}
        showActionColumn={true}
        onNotify={handleNotify}
        isLoading={isInitialLoading || isGuestLoading}
        featureAvailable={checkFeature}
      />

      <AddGuestModal
        open={openAdd}
        formik={formik}
        tableOptions={tableOptions}
        eventTables={eventTables}
        isEditMode={!!editingGuest}
        eventId={eventId}
        onNotify={handleNotify}
        editingGuest={editingGuest}
        onClose={() => {
          setOpenAdd(false);
          setEditingGuest(null);
          formik.resetForm();
        }}
      />

      <AlertComponent
        open={deleteModal.open}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="ยืนยันการลบ"
        description="คุณต้องการลบรายชื่อนี้ออกจากรายการหรือไม่? การลบจะไม่สามารถย้อนกลับได้"
        type="confirm"
        cancelButtonLabel="ยกเลิก"
        confirmButtonLabel="ลบ"
        confirmLoading={isDeletingGuest}
      />
      <AlertComponent
        open={infoModal.open}
        onClose={handleCloseInfoModal}
        onConfirm={async () => {
          if (infoModal.onConfirm) {
            setInfoModal((prev) => ({ ...prev, open: false }));
            await infoModal.onConfirm();
          } else {
            handleCloseInfoModal();
          }
        }}
        title={infoModal.title}
        description={infoModal.description}
        type={infoModal.type}
        cancelButtonLabel="ยกเลิก"
        confirmButtonLabel="ยืนยัน"
      />
    </PageRoot>
  );
}

const PageRoot = styled.div`
  padding: 40px 0px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #ffffff;
  min-height: calc(100vh - 56px);
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const HeaderBlock = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 2.5rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 2rem;
  }
`;

const Subtitle = styled.p`
   margin: 0;
  font-size: 1rem;
  color: #6b7280;
  max-width: 520px;
`;
