"use client";

import React, {
  useEffect,
  useState,
  useMemo,
  useRef,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import styled, { keyframes } from "styled-components";
import AppInput from "@/components/formComponent/AppInput";
import { allLayoutEvent } from "@/services/api/module/event-layout";
import { updateEvent } from "@/services/api/module/event";
import {
  allSeatBooking,
  deleteSeatBookingBulk,
} from "@/services/api/module/seat-booking";
import {
  updateGuestList,
  updateBulkGuestList,
  allGuestListById,
} from "@/services/api/module/guestList";
import {
  updateEventTableById,
  getEventTables,
  deleteEventTableBulk,
} from "@/services/api/module/event-table";
import {
  getEventTableGroupsAll,
  deleteEventTableGroup,
} from "@/services/api/module/event-table-groups";
import { getEventStages, deleteEventStage } from "@/services/api/module/event-stage";
import AlertComponent from "@/components/AlertComponent";
import RoundTableIcon from "./RoundTableIcon";
import { logger } from "@/utils/logger";
import { isTokenExpired } from "@/utils/token";

function EventDetailComponent({
  formik,
  onLayoutEventChange,
  initialEventData,
  eventNameChangeState,
  checkIsExpirationDate,
  isCloseInviteFeature,
  isInviteExpLocked = false,
  onEventUpdated,
  onInfoModal,
  onTokenExpired,
  maxGuestlimit,
  isCloseBackgroundFeature = true
}) {
  const router = useRouter();
  const [layoutEvent, setLayoutEvent] = useState([]);
  const [enableCapacityEdit, setEnableCapacityEdit] = useState(false);
  const [enableLayoutEdit, setEnableLayoutEdit] = useState(false);
  const [originalLayoutId, setOriginalLayoutId] = useState(null);
  const [originalCapacityPerSeat, setOriginalCapacityPerSeat] = useState(null);
  const prevLayoutValueRef = useRef(null);
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "confirm",
    onConfirm: null,
  });
  const [isCustomLayoutUpdating, setIsCustomLayoutUpdating] = useState(false);
  const [authAlert, setAuthAlert] = useState({
    open: false,
    title: "",
    description: "",
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [previewBackgroundImage, setPreviewBackgroundImage] = useState(null);

  // เก็บ formik ref เพื่อหลีกเลี่ยง dependency ใน useCallback/useEffect
  const formikRef = useRef(formik);
  formikRef.current = formik;

  // ดึงค่าจาก formik.values เพื่อใช้ใน useMemo
  const eventLayoutId = formik.values.eventLayoutId;
  const packageData = formik.values.package;
  const capacityPerSeat = formik.values.capacityPerSeat;
  const totalGuest = formik.values.totalGuest;
  const formikId = formik.values.id;

  // หา layout value จาก eventLayoutId
  const currentLayoutValue = useMemo(() => {
    const layout = layoutEvent.find((item) => item.id === eventLayoutId);
    return layout?.value || null;
  }, [layoutEvent, eventLayoutId]);

  // หา maxGuest จาก package (ใช้ useMemo แบบง่าย)
  const maxGuest = useMemo(() => {
    if (!packageData || !Array.isArray(packageData)) return null;
    return packageData[0]?.package?.maxGuest || null;
  }, [packageData]);

  // สร้าง label สำหรับ capacityPerSeat
  const guestlimit = maxGuestlimit;
  const guestUsed = formik?.values?.totalGuest;
  const eventNameChangeCount = Number(eventNameChangeState?.count ?? 0);
  const eventNameChangeLimit = Number(eventNameChangeState?.limit ?? 3);
  const isEventNameLocked = Boolean(eventNameChangeState?.isLocked);
  const eventNameNextAllowedAt = eventNameChangeState?.nextAllowedAt
    ? new Date(eventNameChangeState.nextAllowedAt)
    : null;
  const eventNameNextAllowedAtText = useMemo(() => {
    if (!eventNameNextAllowedAt || Number.isNaN(eventNameNextAllowedAt.getTime())) {
      return null;
    }
    return new Intl.DateTimeFormat("th-TH", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(eventNameNextAllowedAt);
  }, [eventNameNextAllowedAt]);


  const maxGuestPerEventLabel = useMemo(() => {
    const guest = totalGuest || 0;
    if (guestlimit) {
      return `ผู้ร่วมงานท้ังหมด ( ${guestlimit == "unlimit" || guestlimit == "unlimited"
        ? "ไม่เกิน 5,000 คน"
        : `${guestUsed}/${guestlimit} คน`
        } )`;
    }
    return "ผู้ร่วมงานท้ังหมด";
  }, [totalGuest, guestlimit]);

  const normalizeArrayResponse = useCallback((response) => {
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response)) return response;
    return [];
  }, []);

  const fetchLayoutEvent = useCallback(async () => {
    try {
      const response = await allLayoutEvent();
      if (response) {
        const layoutData = Array.isArray(response)
          ? response
          : response.data || response;
        setLayoutEvent(layoutData);
        if (typeof onLayoutEventChange === "function") {
          onLayoutEventChange(layoutData);
        }
      }
    } catch (error) {
      logger.error(error, "[EventDetail] Error fetching layout event");
    }
  }, [onLayoutEventChange]);

  // ตรวจสอบว่า package หมดอายุหรือไม่ (ต้องอยู่ก่อน handleCustomLayoutChange)
  const isPackageExpired = useMemo(() => {
    if (!checkIsExpirationDate) return false;
    try {
      const expirationDate = new Date(checkIsExpirationDate);
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      expirationDate.setHours(0, 0, 0, 0);
      return expirationDate <= currentDate;
    } catch (error) {
      console.error("Error parsing expiration date:", error);
      return false;
    }
  }, [checkIsExpirationDate]);

  const removeAllGuestAssignments = useCallback(async (eventId) => {
    if (!eventId) return;
    try {
      const [seatBookingsRes, guestsRes, tablesRes] = await Promise.all([
        allSeatBooking(eventId),
        allGuestListById(eventId),
        getEventTables(eventId),
      ]);
      const seatBookings = normalizeArrayResponse(seatBookingsRes);
      const guests = normalizeArrayResponse(guestsRes);
      const tables = normalizeArrayResponse(tablesRes);
      const guestById = new Map(guests.map((g) => [g.id, g]));
      const guestCountMap = new Map(
        guests.map((g) => [g.id, Number(g.count || g.pax || 1)])
      );
      const tableCountMap = new Map();
      for (const b of seatBookings) {
        const tid = b.eventTableId;
        const count = guestCountMap.get(b.guestListId) ?? Number(b.count) ?? 1;
        tableCountMap.set(tid, (tableCountMap.get(tid) || 0) + count);
      }
      const tableById = new Map(tables.map((table) => [table.id, table]));
      await Promise.allSettled(
        [...tableCountMap.entries()].map(async ([eventTableId, countToSubtract]) => {
          const tableData = tableById.get(eventTableId);
          if (!tableData) return;
          try {
            const currentUsed = Number(tableData.used || 0);
            const newUsed = Math.max(0, currentUsed - countToSubtract);
            await updateEventTableById(eventTableId, { used: Number(newUsed) });
          } catch (err) {
            logger.error(err, "EventDetailComponent removeAllGuestAssignments update table");
          }
        })
      );
      const guestIdsToUpdate = new Set(seatBookings.map((b) => b.guestListId));
      try {
        const seatBookingIds = seatBookings
          .map((b) => b?.id)
          .filter(Boolean)
          .map((id) => ({ id }));
        if (seatBookingIds.length > 0) {
          await deleteSeatBookingBulk(seatBookingIds);
        }
      } catch (err) {
        logger.error(err, "EventDetailComponent removeAllGuestAssignments delete booking");
      }
      const confirmedGuestsWithoutSeatBooking = guests.filter((guest) => {
        const isConfirmed = String(guest?.checkInStatus || "").toLowerCase() === "confirmed";
        return isConfirmed && !guestIdsToUpdate.has(guest?.id);
      });
      await Promise.allSettled([
        (async () => {
          try {
            const bulkPayload = seatBookings
              .map((seat) => {
                const guestId = seat?.guestListId;
                const eventTableId = seat?.eventTableId;
                const guestData = guestById.get(guestId);
                if (!guestData?.id || !guestData?.eventId || !eventTableId) return null;
                const isConfirmed =
                  String(guestData?.checkInStatus || "").toLowerCase() === "confirmed";
                return {
                  guestId: guestData.id,
                  eventTableId,
                  guest: {
                    id: guestData.id,
                    guestName: guestData.guestName || guestData.name || "",
                    count: Number(guestData.count || guestData.pax || 1),
                    checkInStatus: isConfirmed
                      ? "pending"
                      : (guestData.checkInStatus || "pending"),
                    assignedStatus: false,
                    dietaryNotes:
                      guestData.dietaryNotes || guestData.specialRequest || "",
                    importedFromExcel: guestData.importedFromExcel || false,
                    guestGroupId: guestData.guestGroupId || null,
                    eventId: guestData.eventId,
                  },
                };
              })
              .filter(Boolean);

            if (bulkPayload.length > 0) {
              await updateBulkGuestList(bulkPayload);
            }
          } catch (err) {
            logger.error(
              err,
              "EventDetailComponent removeAllGuestAssignments bulk update guest"
            );
          }
        })(),
        ...confirmedGuestsWithoutSeatBooking
          .filter((guest) => guest?.id)
          .map(async (guest) => {
            try {
              await updateGuestList({
                id: guest.id,
                checkInStatus: "pending",
              });
            } catch (err) {
              logger.error(
                err,
                "EventDetailComponent removeAllGuestAssignments update guest checkInStatus"
              );
            }
          }),
      ]);
      return tables;
    } catch (err) {
      logger.error(err, "EventDetailComponent removeAllGuestAssignments");
      throw err;
    }
  }, [normalizeArrayResponse]);

  const removeAllEventTables = useCallback(
    async (eventId, prefetchedTables = null, useBulkDelete = true) => {
      if (!eventId) return;
      try {
        const groupsRes = await getEventTableGroupsAll(eventId);
        const groups = normalizeArrayResponse(groupsRes);
        await Promise.allSettled(
          groups
            .filter((g) => g?.id)
            .map(async (g) => {
              try {
                await deleteEventTableGroup(g.id);
              } catch (err) {
                logger.error(err, "EventDetailComponent removeAllEventTables delete group");
              }
            })
        );
        if (!useBulkDelete) return;
        const tables =
          prefetchedTables !== null
            ? prefetchedTables
            : normalizeArrayResponse(await getEventTables(eventId));
        const tablePayload = tables
          .filter((t) => t?.id)
          .map((t) => ({ id: t.id }));
        if (tablePayload.length) {
          await deleteEventTableBulk(tablePayload);
        }
      } catch (err) {
        logger.error(err, "EventDetailComponent removeAllEventTables");
        throw err;
      }
    },
    [normalizeArrayResponse]
  );

  const applyCustomLayoutChange = useCallback(
    async (isCustomLayout) => {
      const eventId = initialEventData?.id;
      if (!eventId) {
        formik.setFieldValue("isCustomLayout", isCustomLayout);
        return;
      }
      const token =
        typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
      if (!token || isTokenExpired(token)) {
        typeof onTokenExpired === "function" && onTokenExpired();
        return;
      }
      setIsCustomLayoutUpdating(true);
      try {
        if (!isCustomLayout && eventId) {
          const stagesRes = await getEventStages(eventId);
          const stages = Array.isArray(stagesRes) ? stagesRes : stagesRes?.data || [];
          await Promise.all(stages.filter((s) => s?.id).map((s) => deleteEventStage(s.id)));
        }
        await updateEvent({
          id: eventId,
          isCustomLayout,
          totalGuest: 0,
          capacityPerSeat: 0,
          rowBreak: 0,
          seatPerColumn: 0,
          columns: 0,
        });
        formik.setFieldValue("isCustomLayout", isCustomLayout);
        formik.setFieldValue("totalGuest", 0);
        formik.setFieldValue("capacityPerSeat", 0);
        formik.setFieldValue("rowBreak", 0);
        formik.setFieldValue("seatPerColumn", 0);
        formik.setFieldValue("columns", 0);
        typeof onEventUpdated === "function" && onEventUpdated();
        typeof onInfoModal === "function" &&
          onInfoModal({ title: "บันทึกสำเร็จ", type: "success" });
      } catch (err) {
        logger.error(err, "EventDetailComponent update isCustomLayout");
        typeof onInfoModal === "function" &&
          onInfoModal({
            title: "บันทึกไม่สำเร็จ",
            description: err?.message || "ไม่สามารถอัปเดตได้",
            type: "error",
          });
      } finally {
        setIsCustomLayoutUpdating(false);
      }
    },
    [
      initialEventData?.id,
      formik,
      onEventUpdated,
      onInfoModal,
      onTokenExpired,
    ]
  );

  const handleCustomLayoutChange = useCallback(
    (nextChecked) => {
      if (isPackageExpired || isCustomLayoutUpdating) return;
      const token =
        typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
      if (!token || isTokenExpired(token)) {
        setAuthAlert({
          open: true,
          title: "กรุณาเข้าสู่ระบบ",
          description:
            !token
              ? "คุณต้องเข้าสู่ระบบก่อนดำเนินการ"
              : "Session หมดอายุ กรุณาเข้าสู่ระบบใหม่",
        });
        return;
      }
      const eventId = initialEventData?.id;
      const guestRemoveNote =
        eventId &&
        "รายชื่อที่จัดลงแล้วจะถูกล้างทั้งหมด\n\n";
      const runOnConfirm = async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        setIsCustomLayoutUpdating(true);
        try {
          if (eventId) {
            let eventTables = [];
            try {
              eventTables = await removeAllGuestAssignments(eventId);
            } catch (err) {
              typeof onInfoModal === "function" &&
                onInfoModal({
                  title: "ล้างรายชื่อไม่สำเร็จ",
                  description: err?.message || "ไม่สามารถล้างรายชื่อที่จัดลงได้",
                  type: "error",
                });
              return;
            }
            try {
              await removeAllEventTables(eventId, eventTables, nextChecked);
            } catch (err) {
              typeof onInfoModal === "function" &&
                onInfoModal({
                  title: "ลบโต๊ะไม่สำเร็จ",
                  description: err?.message || "ไม่สามารถลบโต๊ะได้",
                  type: "error",
                });
              return;
            }
          }
          await applyCustomLayoutChange(nextChecked);
        } finally {
          setIsCustomLayoutUpdating(false);
        }
      };
      if (nextChecked) {
        setConfirmModal({
          open: true,
          title: "ยืนยันการจัดรูปแบบ",
          description:
            `${guestRemoveNote || ""}`,
          type: "confirm",
          onConfirm: runOnConfirm,
        });
      } else {
        setConfirmModal({
          open: true,
          title: "ยืนยันการยกเลิกจัดรูปแบบ",
          description:
            `${guestRemoveNote || ""}ต้องการยกเลิกการจัดรูปแบบเองใช่หรือไม่\n\nจะเปลี่ยนกลับไปใช้รูปแบบการจัดที่นั่งแบบปกติ`,
          type: "confirm",
          onConfirm: runOnConfirm,
        });
      }
    },
    [
      isPackageExpired,
      isCustomLayoutUpdating,
      initialEventData?.id,
      applyCustomLayoutChange,
      removeAllGuestAssignments,
      removeAllEventTables,
      onInfoModal,
    ]
  );

  // คำนวณ isDisableButton: ปิดปุ่มถ้าไม่มีการเปลี่ยนแปลง หรือมี errors
  const errorsCount = Object.keys(formik.errors).length;
  const isCustomLayout = !!formik.values.isCustomLayout;
  const imageData = formik.values.imageData;
  const removeImage = formik.values.removeImage;
  const eventBackgroundImage = formik.values.eventBackgroundImage;
  const initialImageData = formik.initialValues?.imageData;
  const initialEventBackgroundImage = formik.initialValues?.eventBackgroundImage;
  const isNewImageFile =
    typeof File !== "undefined" && imageData instanceof File;
  const isNewBackgroundImageFile =
    typeof File !== "undefined" && eventBackgroundImage instanceof File;
  const isImageRemoved = !!removeImage;
  const isImageUrlChanged =
    typeof imageData === "string" &&
    typeof initialImageData === "string" &&
    imageData !== initialImageData;
  const isImageAddedFromEmpty =
    !initialImageData && !!imageData && !isNewImageFile ? true : isNewImageFile;
  const hasImageChanges =
    isImageRemoved || isNewImageFile || isImageUrlChanged || isImageAddedFromEmpty;
  const isBackgroundImageUrlChanged =
    typeof eventBackgroundImage === "string" &&
    typeof initialEventBackgroundImage === "string" &&
    eventBackgroundImage !== initialEventBackgroundImage;
  const isBackgroundImageRemoved =
    !!initialEventBackgroundImage && !eventBackgroundImage;
  const isBackgroundImageAddedFromEmpty =
    !initialEventBackgroundImage &&
      !!eventBackgroundImage &&
      !isNewBackgroundImageFile
      ? true
      : isNewBackgroundImageFile;
  const hasBackgroundImageChanges =
    isBackgroundImageRemoved ||
    isNewBackgroundImageFile ||
    isBackgroundImageUrlChanged ||
    isBackgroundImageAddedFromEmpty;

  // ถ้าเป็น custom layout ให้ถือว่ามีการเปลี่ยนแปลงเมื่อ
  // ฟิลด์หลักหรือรูปภาพมีการเปลี่ยนจากค่าเริ่มต้น
  const hasCustomLayoutChanges =
    isCustomLayout &&
    !!formik.initialValues &&
    (formik.initialValues.eventName !== formik.values.eventName ||
      formik.initialValues.eventDate !== formik.values.eventDate ||
      formik.initialValues.location !== formik.values.location ||
      formik.initialValues.inviteExp !== formik.values.inviteExp ||
      hasImageChanges ||
      hasBackgroundImageChanges);

  // กรณี isCustomLayout = true ใช้แค่ 3 ฟิลด์ด้านบนในการเปิด/ปิดปุ่ม
  // กรณี isCustomLayout = false ใช้ logic เดิม (formik.dirty)
  const hasChanges = isCustomLayout ? hasCustomLayoutChanges : formik.dirty;

  // กรณี isCustomLayout ให้เช็ค errors ของฟิลด์หลัก และรูปภาพ
  const hasRelevantErrors = isCustomLayout
    ? !!(
      formik.errors.eventName ||
      formik.errors.eventDate ||
      formik.errors.location ||
      formik.errors.imageData ||
      formik.errors.eventBackgroundImage
    )
    : errorsCount > 0;

  const isDisableButton = !hasChanges || isPackageExpired;

  // ปิดปุ่มบันทึกเมื่อ inviteExp มีค่าและติด validate เท่านั้น (ถ้าไม่เลือก inviteExp ไม่ปิดปุ่ม)
  const hasInviteExpValue = !!(
    formik.values.inviteExp != null && String(formik.values.inviteExp).trim() !== ""
  );
  const hasInviteExpError = hasInviteExpValue && !!formik.errors.inviteExp;

  // Memoize button text
  const buttonText = formikId ? "อัพเดท" : "บันทึก";

  useEffect(() => {
    fetchLayoutEvent();
  }, [fetchLayoutEvent]);

  // ดึงค่า imageData เดิม/ปัจจุบันเพื่อจัดการ preview และสถานะลบรูป
  const prevImageDataRef = useRef(imageData);

  // หากมีการเลือกรูปใหม่ ให้ยกเลิกสถานะ removeImage
  useEffect(() => {
    if (prevImageDataRef.current !== imageData) {
      prevImageDataRef.current = imageData;
      if (imageData && removeImage) {
        formikRef.current.setFieldValue("removeImage", false);
      }
    }
  }, [imageData, removeImage]);

  // เตรียม URL สำหรับแสดงตัวอย่างรูป (รองรับทั้ง URL เดิมและไฟล์ใหม่)
  useEffect(() => {
    if (!imageData) {
      setPreviewImage(null);
      return;
    }

    if (typeof imageData === "string") {
      setPreviewImage(imageData);
      return;
    }

    // กรณีไฟล์ใหม่ที่เพิ่งเลือก
    if (imageData instanceof File) {
      const objectUrl = URL.createObjectURL(imageData);
      setPreviewImage(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [imageData]);

  useEffect(() => {
    if (!eventBackgroundImage) {
      setPreviewBackgroundImage(null);
      return;
    }

    if (typeof eventBackgroundImage === "string") {
      setPreviewBackgroundImage(eventBackgroundImage);
      return;
    }

    if (eventBackgroundImage instanceof File) {
      const objectUrl = URL.createObjectURL(eventBackgroundImage);
      setPreviewBackgroundImage(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [eventBackgroundImage]);

  // ตรวจสอบว่า eventDate ไม่น้อยกว่าวันปัจจุบัน
  const eventDate = formik.values.eventDate;
  useEffect(() => {
    if (eventDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // reset เวลาให้นับเฉพาะวัน

      const selectedDate = new Date(eventDate);
      selectedDate.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        formikRef.current.setFieldError(
          "eventDate",
          "วันที่ต้องไม่น้อยกว่าวันปัจจุบัน"
        );
        // ทำให้ field ถูก touched เพื่อแสดง error message ทันที
        formikRef.current.setFieldTouched("eventDate", true);
      } else {
        // ลบ error ถ้าวันที่ถูกต้องและ error ที่มีอยู่เป็น error ที่เราตั้งไว้
        const currentError = formikRef.current.errors.eventDate;
        if (currentError === "วันที่ต้องไม่น้อยกว่าวันปัจจุบัน") {
          formikRef.current.setFieldError("eventDate", undefined);
        }
      }
    } else {
      // ถ้าไม่มี eventDate และมี error ที่เราตั้งไว้ ให้ลบออก
      const currentError = formikRef.current.errors.eventDate;
      if (currentError === "วันที่ต้องไม่น้อยกว่าวันปัจจุบัน") {
        formikRef.current.setFieldError("eventDate", undefined);
      }
    }
  }, [eventDate]);

  // ตรวจสอบ inviteExp เฉพาะเมื่อมีค่า; ไม่ validate ถ้าไม่เลือก
  // ต้องไม่น้อยกว่าวันปัจจุบัน และต้องไม่เกิน eventDate - แสดง error ทันทีที่เลือก
  const inviteExp = formik.values.inviteExp;
  const INVITE_EXP_ERRORS = [
    "วันหมดอายุคำเชิญต้องไม่น้อยกว่าวันปัจจุบัน",
    "วันหมดอายุคำเชิญต้องไม่เกินวันที่จัดอีเวนท์",
  ];
  useEffect(() => {
    if (inviteExp) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const inviteExpDate = new Date(inviteExp);
      inviteExpDate.setHours(0, 0, 0, 0);

      let errorMsg = null;
      if (inviteExpDate < today) {
        errorMsg = "วันหมดอายุคำเชิญต้องไม่น้อยกว่าวันปัจจุบัน";
      } else if (formik.values.eventDate) {
        const eventDateObj = new Date(formik.values.eventDate);
        eventDateObj.setHours(0, 0, 0, 0);
        if (inviteExpDate > eventDateObj) {
          errorMsg = "วันหมดอายุคำเชิญต้องไม่เกินวันที่จัดอีเวนท์";
        }
      }

      formikRef.current.setFieldError("inviteExp", errorMsg ?? undefined);
      if (errorMsg) {
        formikRef.current.setFieldTouched("inviteExp", true);
      }
    } else if (INVITE_EXP_ERRORS.includes(formikRef.current.errors.inviteExp)) {
      formikRef.current.setFieldError("inviteExp", undefined);
    }
  }, [inviteExp, formik.values.eventDate]);

  // ---------- Image validation (PNG/JPEG เท่านั้น, ขนาดไม่เกิน 2MB) ----------
  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2MB in bytes
  const MAX_EVENT_BACKGROUND_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
  const MAX_EVENT_BACKGROUND_IMAGE_DIMENSION = 2500; // px
  const handleImageChange = useCallback((file) => {
    const allowedTypes = ["image/png", "image/jpeg"];
    if (file) {
      // ตรวจสอบประเภทไฟล์
      if (!allowedTypes.includes(file.type)) {
        formikRef.current.setFieldError(
          "imageData",
          "รองรับเฉพาะไฟล์ PNG หรือ JPEG"
        );
        return;
      }
      // ตรวจสอบขนาดไฟล์ไม่เกิน 2MB
      if (file.size > MAX_FILE_SIZE) {
        formikRef.current.setFieldError("imageData", "ขนาดไฟล์ต้องไม่เกิน 2MB");
        return;
      }
    }
    formikRef.current.setFieldError("imageData", undefined);
    formikRef.current.setFieldValue("imageData", file);
    formikRef.current.setFieldValue("removeImage", false);
  }, []);

  const handleEventBackgroundImageChange = useCallback(async (file) => {
    const allowedTypes = ["image/png", "image/jpeg"];
    if (file) {
      if (!allowedTypes.includes(file.type)) {
        formikRef.current.setFieldError(
          "eventBackgroundImage",
          "รองรับเฉพาะไฟล์ PNG หรือ JPEG"
        );
        return;
      }
      if (file.size > MAX_EVENT_BACKGROUND_FILE_SIZE) {
        formikRef.current.setFieldError(
          "eventBackgroundImage",
          "ขนาดไฟล์ต้องไม่เกิน 5MB"
        );
        return;
      }

      const imageUrl = URL.createObjectURL(file);
      try {
        const imageDimensions = await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => {
            resolve({
              width: image.naturalWidth,
              height: image.naturalHeight,
            });
          };
          image.onerror = () => {
            reject(new Error("ไม่สามารถอ่านขนาดรูปภาพได้"));
          };
          image.src = imageUrl;
        });

        if (
          imageDimensions.width > MAX_EVENT_BACKGROUND_IMAGE_DIMENSION ||
          imageDimensions.height > MAX_EVENT_BACKGROUND_IMAGE_DIMENSION
        ) {
          formikRef.current.setFieldError(
            "eventBackgroundImage",
            "กรุณาอัปโหลดรูปที่มีขนาดไม่เกิน 2500 x 2500 พิกเซล"
          );
          return;
        }
      } catch (error) {
        formikRef.current.setFieldError(
          "eventBackgroundImage",
          error?.message || "ไม่สามารถตรวจสอบขนาดรูปภาพได้"
        );
        return;
      } finally {
        URL.revokeObjectURL(imageUrl);
      }
    }
    formikRef.current.setFieldError("eventBackgroundImage", undefined);
    formikRef.current.setFieldValue("eventBackgroundImage", file);
  }, []);

  // ดึงค่าจาก initialEventData
  const initialId = initialEventData?.id;
  const initialLayoutId = initialEventData?.eventLayoutId;
  const initialCapacity = initialEventData?.capacityPerSeat;

  // เก็บค่าเดิมของ eventLayoutId และ capacityPerSeat จาก initialEventData
  useEffect(() => {
    if (initialId) {
      if (initialLayoutId && originalLayoutId === null) {
        setOriginalLayoutId(initialLayoutId);
      }
      if (
        initialCapacity !== undefined &&
        initialCapacity !== null &&
        originalCapacityPerSeat === null
      ) {
        setOriginalCapacityPerSeat(initialCapacity);
      }
    }
  }, [
    initialId,
    initialLayoutId,
    initialCapacity,
    originalLayoutId,
    originalCapacityPerSeat,
  ]);

  // ดึงค่า columns จาก formik
  const columns = formik.values.columns;

  // เมื่อ layout เป็น center-stage ให้ล็อค columns ที่ 2
  // เมื่อ layout เป็น long-tables ให้ตั้งค่า capacityPerSeat เป็น 1
  useEffect(() => {
    if (prevLayoutValueRef.current !== currentLayoutValue) {
      prevLayoutValueRef.current = currentLayoutValue;
      if (currentLayoutValue === "center-stage" && columns !== 2) {
        formikRef.current.setFieldValue("columns", 2, false);
      }
      if (currentLayoutValue === "long-tables" && capacityPerSeat !== 1) {
        formikRef.current.setFieldValue("capacityPerSeat", 1, false);
      }
    }
  }, [currentLayoutValue, columns, capacityPerSeat]);

  // Handler สำหรับเช็ค token ก่อน submit
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      // เช็ค token ก่อน
      const token =
        typeof window !== "undefined"
          ? window.localStorage.getItem("token")
          : null;

      if (!token) {
        // ถ้าไม่มี token ให้แสดง alert
        setAuthAlert({
          open: true,
          title: "กรุณาเข้าสู่ระบบ",
          description: "คุณต้องเข้าสู่ระบบก่อนบันทึกข้อมูล",
        });
        return;
      }

      // ถ้ามี token ให้เรียก formik.submitForm เพื่อเรียก onSubmit โดยตรง
      formik.submitForm();
    },
    [formik]
  );

  return (
    <FormWrapper>
      {isCustomLayoutUpdating && (
        <LoadingOverlay>
          <LoadingBox>
            <LoadingSpinner />
            <LoadingOverlayText>กำลังปรับรูปแบบ...</LoadingOverlayText>
          </LoadingBox>
        </LoadingOverlay>
      )}
      <FormCard onSubmit={handleSubmit}>
        <Section>
          <SectionTitle>รายละเอียดอีเวนท์</SectionTitle>
          <Grid>
            <FieldGroup>
              <AppInput
                formik={formik}
                name="eventName"
                label={
                  <EventNameLabel>
                    ชื่ออีเวนท์
                    <EventNameCounter>
                      (แก้ไขชื่อ {eventNameChangeCount}/{eventNameChangeLimit} ครั้ง)
                    </EventNameCounter>
                  </EventNameLabel>
                }
                placeholder="ชื่ออีเวนท์ของคุณ"
                required
                disabled={isPackageExpired || isEventNameLocked}
              />
              {isEventNameLocked && eventNameNextAllowedAtText && (
                <EventNameLockMessage>
                  คุณใช้สิทธิ์แก้ไขชื่ออีเวนท์ครบแล้ว จะสามารถแก้ไขได้อีกครั้งวันที่{" "}
                  {eventNameNextAllowedAtText}
                </EventNameLockMessage>
              )}
            </FieldGroup>

            <AppInput
              formik={formik}
              name="eventDate"
              type="date"
              label="วันที่จัดอีเวนท์"
              placeholder="วัน/เดือน/ปี"
              required
              disabled={isPackageExpired}
            />

          </Grid>
          {!isCloseInviteFeature ? (
            <Grid>
              <AppInput
                formik={formik}
                name="location"
                label="สถานที่จัดอีเวนท์"
                placeholder="สถานที่จัดอีเวนท์ของคุณ"
                required
                disabled={isPackageExpired}
              />
              <AppInput
                formik={formik}
                name="inviteExp"
                type="date"
                label={
                  <>
                    วันหมดอายุของลิงค์เชิญ{" "}
                    <InviteExpLabelNote>(ตั้งค่าได้ครั้งเดียวเท่านั้น)</InviteExpLabelNote>
                  </>
                }
                placeholder="วัน/เดือน/ปี"
                disabled={isPackageExpired || isInviteExpLocked}
              />

            </Grid>
          ) : <AppInput
            formik={formik}
            name="location"
            label="สถานที่จัดอีเวนท์"
            placeholder="สถานที่จัดอีเวนท์ของคุณ"
            required
            disabled={isPackageExpired}
          />}
        </Section>

        <Section>
          <SectionTitle>รูปแบบการจัดที่นั่ง</SectionTitle>
          <CheckboxWrapper style={{ marginBottom: 12 }}>
            <Checkbox
              type="checkbox"
              id="isCustomLayout"
              checked={!!formik.values.isCustomLayout}
              disabled={isPackageExpired || isCustomLayoutUpdating}
              onChange={(e) => handleCustomLayoutChange(e.target.checked)}
            />
            <CheckboxLabel
              onClick={() =>
                handleCustomLayoutChange(!formik.values.isCustomLayout)
              }
              style={{
                cursor:
                  isPackageExpired || isCustomLayoutUpdating ? "default" : "pointer",
              }}
            >
              ใช้ custom layout (จัดผังแบบกำหนดเอง)
              {isCustomLayoutUpdating && (
                <span className="d-flex align-items-center gap-2" style={{ marginLeft: 8, fontSize: 13, color: "#6b7280" }}>
                  <Spinner />
                  กำลังดำเนินการ...
                </span>
              )}
            </CheckboxLabel>
          </CheckboxWrapper>
          {formik.values.isCustomLayout && (
            <CustomLayoutNote>
              โหมดจัดผังแบบกำหนดเอง — เพิ่มกลุ่มโต๊ะและลากวางบนพื้นที่จัดผังได้
            </CustomLayoutNote>
          )}
          {!formik.values.isCustomLayout && (
            <>
              <LayoutOptions>
                <AppInput
                  formik={formik}
                  name="eventLayoutId"
                  label="รูปแบบผังอีเวนท์"
                  placeholder="เลือกประเภทผังตำแหน่งที่นั่ง"
                  required
                  type="select"
                  data={layoutEvent}
                  disabled={
                    isPackageExpired ||
                    (initialEventData?.id &&
                      formik.values.eventLayoutId &&
                      !enableLayoutEdit)
                  }
                />
                {initialEventData?.id && formik.values.eventLayoutId && (
                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="enableLayoutEdit"
                      checked={enableLayoutEdit}
                      disabled={isPackageExpired}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        if (isChecked) {
                          e.preventDefault();
                          setConfirmModal({
                            open: true,
                            title: "ยืนยันการแก้ไข",
                            description:
                              "การแก้ไขผังที่นั่งจะทำให้รายชื่อที่จัดลงแล้วถูกล้างทั้งหมด\n\nคุณต้องการดำเนินการต่อหรือไม่?",
                            type: "confirm",
                            onConfirm: () => {
                              setEnableLayoutEdit(true);
                              setConfirmModal((prev) => ({ ...prev, open: false }));
                            },
                          });
                        } else {
                          // เมื่อ uncheck ให้ reset ค่ากลับเป็นค่าเดิมที่ได้จากการ fetch
                          if (originalLayoutId) {
                            formik.setFieldValue("eventLayoutId", originalLayoutId);
                          }
                          setEnableLayoutEdit(false);
                        }
                      }}
                    />
                    <CheckboxLabel htmlFor="enableLayoutEdit">
                      แก้ไขประเภทผังที่นั่ง
                    </CheckboxLabel>
                  </CheckboxWrapper>
                )}
              </LayoutOptions>
              <Grid $columns={3}>
                <AppInput
                  formik={formik}
                  name="totalGuest"
                  type="number"
                  label={maxGuestPerEventLabel}
                  placeholder="จำนวนผู้เข้าร่วมทั้งหมด"
                  required
                  disabled={isPackageExpired}
                />
                <LayoutOptions>
                  <AppInput
                    formik={formik}
                    name="capacityPerSeat"
                    type="number"
                    label={
                      currentLayoutValue === "long-tables"
                        ? "คนต่อ 1 ที่นั่ง"
                        : "จำนวนคน/โต๊ะ"
                    }
                    placeholder={
                      currentLayoutValue === "long-tables"
                        ? "1"
                        : "จำนวนที่นั่งต่อโต๊ะ"
                    }
                    value={
                      currentLayoutValue === "long-tables"
                        ? 1
                        : formik.values.capacityPerSeat ?? 1
                    }
                    disabled={
                      isPackageExpired ||
                      currentLayoutValue === "long-tables" ||
                      (initialEventData?.id &&
                        formik.values.capacityPerSeat &&
                        !enableCapacityEdit)
                    }
                    required
                  />
                  {initialEventData?.id &&
                    originalCapacityPerSeat !== null &&
                    originalCapacityPerSeat !== undefined &&
                    currentLayoutValue !== "long-tables" && (
                      <CheckboxWrapper>
                        <Checkbox
                          type="checkbox"
                          id="enableCapacityEdit"
                          checked={enableCapacityEdit}
                          disabled={isPackageExpired}
                          onChange={(e) => {
                            const isChecked = e.target.checked;
                            if (isChecked) {
                              e.preventDefault();
                              setConfirmModal({
                                open: true,
                                title: "ยืนยันการแก้ไขจำนวนที่นั่งต่อโต๊ะ",
                                description:
                                  "การแก้ไขจำนวนที่นั่งต่อโต๊ะจะทำให้รายชื่อที่จัดลงโต๊ะแล้วถูกล้างทั้งหมด\n\nคุณต้องการดำเนินการต่อหรือไม่?",
                                type: "confirm",
                                onConfirm: () => {
                                  setEnableCapacityEdit(true);
                                  setConfirmModal((prev) => ({
                                    ...prev,
                                    open: false,
                                  }));
                                },
                              });
                            } else {
                              // เมื่อ uncheck ให้ reset ค่ากลับเป็นค่าเดิมที่ได้จากการ fetch
                              if (originalCapacityPerSeat !== null) {
                                formik.setFieldValue(
                                  "capacityPerSeat",
                                  originalCapacityPerSeat
                                );
                              }
                              setEnableCapacityEdit(false);
                            }
                          }}
                        />
                        <CheckboxLabel htmlFor="enableCapacityEdit">
                          แก้ไขจำนวนที่นั่งต่อโต๊ะ
                        </CheckboxLabel>
                      </CheckboxWrapper>
                    )}
                </LayoutOptions>

                {/* <RoundTableIcon /> */}
                <LayoutOptions>
                  <AppInput
                    formik={formik}
                    name="rowBreak"
                    type="number"
                    label="แถวแนวนอนที่ต้องการแบ่ง"
                    placeholder="จำนวนแถวแนวที่ต้องการแบ่ง"
                    disabled={isPackageExpired || !formik.values.enableRowBreak}
                    required={formik.values.enableRowBreak}
                    value={formik.values.enableRowBreak ? formik.values.rowBreak : 0}
                  />
                  <CheckboxWrapper>
                    <Checkbox
                      type="checkbox"
                      id="enableRowBreak"
                      checked={formik.values.enableRowBreak || false}
                      disabled={isPackageExpired}
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        formik.setFieldValue("enableRowBreak", isChecked);
                        if (!isChecked) {
                          formik.setFieldValue("rowBreak", 0);
                          formik.setFieldError("rowBreak", undefined);
                        }
                      }}
                    />
                    <CheckboxLabel htmlFor="enableRowBreak">เปิดใช้งาน</CheckboxLabel>
                  </CheckboxWrapper>
                </LayoutOptions>
                <AppInput
                  formik={formik}
                  name="columns"
                  type="number"
                  label="จำนวนโซน"
                  placeholder="จำนวนโซน"
                  value={
                    currentLayoutValue === "center-stage" ? 2 : formik.values.columns
                  }
                  disabled={isPackageExpired || currentLayoutValue === "center-stage"}
                  required
                />

                <AppInput
                  formik={formik}
                  name="seatPerColumn"
                  type="number"
                  label={
                    currentLayoutValue === "long-tables"
                      ? "จำนวนคน/โต๊ะ"
                      : "จำนวนโต๊ะต่อโซน"
                  }
                  // label="Seats/Column"
                  placeholder={"จำนวนโต๊ะต่อโซน"}
                  required
                  disabled={isPackageExpired}
                />
              </Grid>
            </>
          )}
        </Section>

        <Section>
          <SectionTitle>อัพโหลดโลโก้อีเวนท์</SectionTitle>
          <input
            id="logo-upload-input"
            type="file"
            accept="image/png,image/jpeg"
            style={{ display: "none" }}
            disabled={isPackageExpired}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageChange(file);
              // Reset input value เพื่อให้สามารถเลือกไฟล์เดิมได้อีกครั้ง
              e.target.value = "";
            }}
          />

          {previewImage ? (
            <ImagePreviewCard>
              <PreviewHeader>
                <PreviewLabel>ตัวอย่างโลโก้</PreviewLabel>
                <RemoveIconButton
                  type="button"
                  disabled={isPackageExpired}
                  onClick={() => {
                    if (isPackageExpired) return;
                    formik.setFieldValue("imageData", null);
                    formik.setFieldValue("removeImage", true);
                  }}
                  title="ลบรูป"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zm3-4q.425 0 .713-.288T11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17m4 0q.425 0 .713-.288T15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17"
                    />
                  </svg>
                </RemoveIconButton>
              </PreviewHeader>
              <PreviewImage src={previewImage} alt="background preview" />
            </ImagePreviewCard>
          ) : (
            <DropzoneWrapper
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (isPackageExpired) return;
                const file = e.dataTransfer.files?.[0];
                if (file) handleImageChange(file);
              }}
              onClick={() => {
                if (isPackageExpired) return;
                document.getElementById("logo-upload-input")?.click();
              }}
              $disabled={isPackageExpired}
            >
              <CloudIcon>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={56}
                  height={56}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#007fff"
                    d="M18 15v3h-3v2h3v3h2v-3h3v-2h-3v-3zm-4.7 6H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v8.3c-.6-.2-1.3-.3-2-.3c-1.1 0-2.2.3-3.1.9L14.5 12L11 16.5l-2.5-3L5 18h8.1c-.1.3-.1.7-.1 1c0 .7.1 1.4.3 2"
                  ></path>
                </svg>
              </CloudIcon>
              <DropzoneText>อัพโหลดโลโก้อีเวนท์</DropzoneText>
              <UploadDescription>
                รองรับไฟล์ PNG, JPEG ขนาดไม่เกิน 2MB
              </UploadDescription>
            </DropzoneWrapper>
          )}

          {formik.errors.imageData && (
            <DropzoneError>{formik.errors.imageData}</DropzoneError>
          )}
        </Section>
        {formik.values.isCustomLayout && !isCloseBackgroundFeature && (
          <Section>
            <SectionTitleRow>
              <SectionTitle>อัพโหลดภาพพื้นหลัง</SectionTitle>
              <DownloadIconLink
                href="/assets/img/template-bg/backdrop.png"
                download="backdrop.png"
                title="ดาวน์โหลดภาพตัวอย่างพื้นหลัง"
                aria-label="ดาวน์โหลดภาพตัวอย่างพื้นหลัง"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#ffffff"
                    d="M11.625 15.513q-.175-.063-.325-.213l-3.6-3.6q-.3-.3-.288-.7t.288-.7q.3-.3.713-.312t.712.287L11 12.15V5q0-.425.288-.712T12 4t.713.288T13 5v7.15l1.875-1.875q.3-.3.713-.288t.712.313q.275.3.288.7t-.288.7l-3.6 3.6q-.15.15-.325.213t-.375.062t-.375-.062M6 20q-.825 0-1.412-.587T4 18v-2q0-.425.288-.712T5 15t.713.288T6 16v2h12v-2q0-.425.288-.712T19 15t.713.288T20 16v2q0 .825-.587 1.413T18 20z"
                  ></path>
                </svg>
                <span>ดาวน์โหลดเทมเพลต</span>
              </DownloadIconLink>
            </SectionTitleRow>
            <input
              id="event-background-upload-input"
              type="file"
              accept="image/png,image/jpeg"
              style={{ display: "none" }}
              disabled={isPackageExpired}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleEventBackgroundImageChange(file);
                e.target.value = "";
              }}
            />

            {previewBackgroundImage ? (
              <ImagePreviewCard>
                <PreviewHeader>
                  <PreviewLabel>ตัวอย่างภาพพื้นหลัง</PreviewLabel>
                  <RemoveIconButton
                    type="button"
                    disabled={isPackageExpired}
                    onClick={() => {
                      if (isPackageExpired) return;
                      formik.setFieldValue("eventBackgroundImage", null);
                      formik.setFieldError("eventBackgroundImage", undefined);
                    }}
                    title="ลบรูป"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="currentColor"
                        d="M7 21q-.825 0-1.412-.587T5 19V6q-.425 0-.712-.288T4 5t.288-.712T5 4h4q0-.425.288-.712T10 3h4q.425 0 .713.288T15 4h4q.425 0 .713.288T20 5t-.288.713T19 6v13q0 .825-.587 1.413T17 21zm3-4q.425 0 .713-.288T11 16V9q0-.425-.288-.712T10 8t-.712.288T9 9v7q0 .425.288.713T10 17m4 0q.425 0 .713-.288T15 16V9q0-.425-.288-.712T14 8t-.712.288T13 9v7q0 .425.288.713T14 17"
                      />
                    </svg>
                  </RemoveIconButton>
                </PreviewHeader>
                <PreviewImage src={previewBackgroundImage} alt="event background preview" />
              </ImagePreviewCard>
            ) : (
              <DropzoneWrapper
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (isPackageExpired) return;
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleEventBackgroundImageChange(file);
                }}
                onClick={() => {
                  if (isPackageExpired) return;
                  document.getElementById("event-background-upload-input")?.click();
                }}
                $disabled={isPackageExpired}
              >
                <CloudIcon>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={56}
                    height={56}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="#007fff"
                      d="M18 15v3h-3v2h3v3h2v-3h3v-2h-3v-3zm-4.7 6H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v8.3c-.6-.2-1.3-.3-2-.3c-1.1 0-2.2.3-3.1.9L14.5 12L11 16.5l-2.5-3L5 18h8.1c-.1.3-.1.7-.1 1c0 .7.1 1.4.3 2"
                    ></path>
                  </svg>
                </CloudIcon>
                <DropzoneText>อัพโหลดภาพพื้นหลังอีเวนท์</DropzoneText>
                <UploadDescription>
                  รองรับไฟล์ PNG, JPEG ขนาดไม่เกิน 2500 x 2500 และไม่เกิน 5MB
                </UploadDescription>
              </DropzoneWrapper>
            )}

            {formik.errors.eventBackgroundImage && (
              <DropzoneError>{formik.errors.eventBackgroundImage}</DropzoneError>
            )}
          </Section>
        )}
        <Actions>
          {isPackageExpired && (
            <ExpiredMessage>
              แพ็กเกจของคุณหมดอายุ
            </ExpiredMessage>
          )}
          <SaveButton
            type="submit"
            disabled={
              isDisableButton ||
              formik.isSubmitting ||
              hasRelevantErrors ||
              (!isCustomLayout && hasInviteExpError)
            }
          >
            {formik.isSubmitting ? (
              <div className="d-flex justify-content-center align-items-center gap-2">
                <span>กำลังบันทึก...</span>
                <Spinner />
              </div>
            ) : (
              buttonText
            )}
          </SaveButton>
        </Actions>
        <AlertComponent
          open={confirmModal.open}
          onClose={() => {
            setConfirmModal((prev) => ({ ...prev, open: false }));
          }}
          onConfirm={confirmModal.onConfirm || (() => { })}
          title={confirmModal.title}
          description={confirmModal.description}
          type={confirmModal.type}
          confirmButtonLabel="ยืนยัน"
          cancelButtonLabel="ยกเลิก"
        />
        <AlertComponent
          open={authAlert.open}
          onClose={() => {
            setAuthAlert((prev) => ({ ...prev, open: false }));
            router.push("/login");
          }}
          title={authAlert.title}
          description={authAlert.description}
          type="info"
        />
      </FormCard>
    </FormWrapper>
  );
}

const FormCard = styled.form`
  background: #ffffff !important;
  border-radius: 14px;
  border: 1px solid #cfcece;
  padding: 18px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 32px;

  color-scheme: light;

  @media (max-width: 480px) {
    padding: 0 0 24px 0;
    border-top: none;
    border-left: none;
    border-right: none;
    border-bottom: 1px solid #cfcece;
    border-radius: 0;
  }

  @media (prefers-color-scheme: dark) {
    background: #ffffff !important;
    color: #000000 !important;
    -webkit-text-fill-color: #000000 !important;
  }
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const SectionTitleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b !important;
  -webkit-text-fill-color: #1a2b5b !important;

  @media (prefers-color-scheme: dark) {
    color: #1a2b5b !important;
    -webkit-text-fill-color: #1a2b5b !important;
  }
`;

const DownloadSection = styled.div`
padding: 4px;
border-radius: 8px;
background: #f3f4f6;
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

const DownloadIconLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 8px;
  color: #ffffff;

  /* width: 36px;
  height: 36px;
  border-radius: 8px; */
  text-decoration: none;
  background: #007fff!important;

  /* transition: background 0.2s ease, transform 0.2s ease; */

  &:hover {
    background: #004d9b!important;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(
    ${(props) => props.$columns || 2},
    minmax(0, 1fr)
  );
  gap: 12px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const InviteExpLabelNote = styled.span`
  color: #dc2626 !important;
  -webkit-text-fill-color: #dc2626 !important;
  font-weight: 500;
`;

const EventNameLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const EventNameCounter = styled.span`
  color: #4b5563 !important;
  -webkit-text-fill-color: #4b5563 !important;
  font-size: 12px;
  font-weight: 500;
`;

const EventNameLockMessage = styled.div`
  margin-top: -2px;
  font-size: 12px;
  color: #dc2626 !important;
  -webkit-text-fill-color: #dc2626 !important;
`;

const LayoutOptions = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
`;

const LayoutOption = styled.button`
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid #1f2937;
  background: #ffffff;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;

  &[data-active="true"] {
    border-color: #0c0c0c;
    background: #0c0c0c;
  }
`;

const LayoutTitle = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: #e5e7eb;
`;

const LayoutSubtitle = styled.span`
  font-size: 11px;
  color: #9ca3af;
`;

const Actions = styled.div`
  padding-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const ExpiredMessage = styled.div`
  font-size: 0.875rem;
  font-weight: 500;
  color: #dc2626 !important;
  -webkit-text-fill-color: #dc2626 !important;
  text-align: center;
  padding: 8px;
  border-radius: 8px;

  @media (prefers-color-scheme: dark) {
    color: #dc2626 !important;
    -webkit-text-fill-color: #dc2626 !important;
  }
`;

const SaveButton = styled.button`
  width: 100%;
  padding: 10px 16px;
  border-radius: 12px;
  border: none;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #007fff !important;
  color: #ffffff !important;
  -webkit-text-fill-color: #ffffff !important;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode และ Mobile Dark Mode */
  color-scheme: light;

  &:hover {
    opacity: 0.95;
    background: #004d9b !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: #007fff !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background: #007fff !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;

    &:hover {
      background: #007fff !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }

    &:disabled {
      background: #007fff !important;
      color: #ffffff !important;
      -webkit-text-fill-color: #ffffff !important;
    }
  }
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid rgba(249, 250, 251, 0.3);
  border-top-color: #f9fafb;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;
`;

const FormWrapper = styled.div`
  position: relative;
`;

const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
  border-radius: 14px;
`;

const LoadingBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 24px 32px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.15);
`;

const LoadingSpinner = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  animation: ${spin} 0.8s linear infinite;
`;

const LoadingOverlayText = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
`;

const CheckboxWrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

const Checkbox = styled.input`
  width: 16px;
  height: 16px;
  cursor: pointer;

  /* iOS Dark Mode fix */
  accent-color: #004d9b;
  -webkit-appearance: checkbox;
  appearance: checkbox;
  background-color: #fff !important;

  @media (prefers-color-scheme: dark) {
    background-color: #fff !important;
  }
`;

const CheckboxLabel = styled.label`
  font-size: 12px;
  color: #374151 !important;
  -webkit-text-fill-color: #374151 !important;
  cursor: pointer;
  user-select: none;

  @media (prefers-color-scheme: dark) {
    color: #374151 !important;
    -webkit-text-fill-color: #374151 !important;
  }
`;

const CustomLayoutNote = styled.p`
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #6b7280 !important;
  -webkit-text-fill-color: #6b7280 !important;
`;

const UploadLabel = styled.label`
  font-size: 0.9rem;
  font-weight: 500;
  color: #374151 !important;
  -webkit-text-fill-color: #374151 !important;
  margin-bottom: 4px;

  @media (prefers-color-scheme: dark) {
    color: #374151 !important;
    -webkit-text-fill-color: #374151 !important;
  }
`;

const UploadDescription = styled.p`
  font-size: 1rem;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;
  margin: 0 0 8px 0;
  text-align: center;
  @media (prefers-color-scheme: dark) {
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
  }
`;

const DropzoneWrapper = styled.div`
  border: 2px dashed #007fff;
  border-radius: 12px;
  padding: 32px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  /* background: #ffffff; */
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;

  &:hover {
    border-color: #004d9b;
    background: #f8faff;
  }

  ${({ $disabled }) =>
    $disabled &&
    "pointer-events: none; opacity: 0.6; cursor: not-allowed;"}
`;

const CloudIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: #ffffff;
  border-radius: 12px;
  margin-bottom: 4px;
`;

const DropzoneText = styled.span`
  font-size: 1rem;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #4a4a4a !important;
  font-weight: 400;

  @media (prefers-color-scheme: dark) {
    color: #4a4a4a !important;
    -webkit-text-fill-color: #4a4a4a !important;
  }
`;

const DropzoneOr = styled.span`
  font-size: 13px;
  color: #9ca3af;
`;

const BrowseLink = styled.button`
  background: none;
  border: none;
  color: #4f7df3;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
`;

const DropzoneError = styled.span`
  font-size: 12px;
  color: #ef4444 !important;
  -webkit-text-fill-color: #ef4444 !important;
  margin-top: 4px;

  @media (prefers-color-scheme: dark) {
    color: #ef4444 !important;
    -webkit-text-fill-color: #ef4444 !important;
  }
`;

const ImagePreviewCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: #ffffff;
  margin-top: 12px;
`;

const PreviewHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const RemoveIconButton = styled.button`
  background: none;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  transition: background 0.2s ease, color 0.2s ease;

  &:hover {
    background: #fee2e2;
    color: #dc2626;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const PreviewLabel = styled.span`
  font-size: 12px;
  color: #4b5563 !important;
  -webkit-text-fill-color: #4b5563 !important;
  font-weight: 500;

  @media (prefers-color-scheme: dark) {
    color: #4b5563 !important;
    -webkit-text-fill-color: #4b5563 !important;
  }
`;

const PreviewImage = styled.img`
  width: 100%;
  max-height: 200px;
  object-fit: contain;
  border-radius: 8px;
  background: #ffffff;
`;

export default React.memo(EventDetailComponent);
