"use client";

import React, {
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
  useDeferredValue,
} from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import EventDetailComponent from "@/components/events/EventDetailComponent";
import TableLayout from "@/components/seating/TableLayout";
import CustomLayoutPanel from "@/components/seating/CustomLayoutPanel";
import LoadingState from "@/components/LoadingState";
import {
  getEvent,
  createEvent,
  getEventById,
} from "@/services/api/module/event";
import { updateEvent } from "@/services/api/module/event";
import { isTokenExpired } from "@/utils/token";
import { useGuestPool } from "@/hooks/useGuestPool";
import { useAdmin } from "@/hooks/useAdmin";
import { logger } from "@/utils/logger";

import {
  createEventTable,
  updateEventTable,
  getEventTables,
} from "@/services/api/module/event-table";
import {
  createEventLogoImage,
  updateEventLogoImage,
  deleteEventLogoImage,
} from "@/services/api/module/logoImage";
import { getQoutaSlotById } from "@/services/api/module/qoutaSlot";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import AlertComponent from "@/components/AlertComponent";
import BreadCrumb from "@/components/BreadCrumb";
import { allGuestList } from "@/services/api/module/guestList";
import { updateSeatBookingBulk } from "@/services/api/module/seat-booking";

// Helper function เพื่อแปลง date จาก ISO format เป็น YYYY-MM-DD
const formatDateForInput = (dateString) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "";
    return date.toISOString().split("T")[0];
  } catch (error) {
    return "";
  }
};

const getDefaultTotalGuestFromLimit = (limitGuest, fallbackValue = 50) => {
  const normalizedLimit =
    limitGuest === "unlimit" || limitGuest === "unlimited"
      ? Infinity
      : typeof limitGuest === "number"
      ? limitGuest
      : limitGuest != null
      ? Number(limitGuest)
      : null;

  if (
    normalizedLimit != null &&
    normalizedLimit !== Infinity &&
    !Number.isNaN(normalizedLimit) &&
    normalizedLimit > 0
  ) {
    return normalizedLimit;
  }

  return fallbackValue;
};

const EVENT_NAME_CHANGE_LIMIT_FALLBACK = 3;
const EVENT_NAME_CHANGE_WINDOW_DAYS_FALLBACK = 30;
const EVENT_NAME_CHANGE_WINDOW_MS_FALLBACK =
  EVENT_NAME_CHANGE_WINDOW_DAYS_FALLBACK * 24 * 60 * 60 * 1000;

const toValidDate = (value) => {
  if (!value) return null;
  const dateValue = value instanceof Date ? value : new Date(value);
  return Number.isNaN(dateValue.getTime()) ? null : dateValue;
};

const formatThaiDateTime = (value) => {
  const dateValue = toValidDate(value);
  if (!dateValue) return null;
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(dateValue);
};

const resolveEventNameChangeState = (payload = {}, previousState = {}) => {
  const count = Number(payload?.eventNameChangeCount ?? previousState?.count ?? 0);
  const limit = Number(
    payload?.eventNameChangeLimit ??
      previousState?.limit ??
      EVENT_NAME_CHANGE_LIMIT_FALLBACK
  );
  const windowMs =
    Number(payload?.eventNameChangeWindowMs) || EVENT_NAME_CHANGE_WINDOW_MS_FALLBACK;
  const parsedNextAllowedAt = toValidDate(payload?.nextAllowedAt);
  const parsedWindowStartAt = toValidDate(
    payload?.eventNameWindowStartAt ?? previousState?.windowStartAt
  );
  const fallbackNextAllowedAt =
    parsedWindowStartAt && count >= limit
      ? new Date(parsedWindowStartAt.getTime() + windowMs)
      : null;
  const nextAllowedAt = parsedNextAllowedAt || fallbackNextAllowedAt;
  const isLocked = !!(nextAllowedAt && count >= limit && nextAllowedAt > new Date());

  return {
    count: Number.isNaN(count) ? 0 : count,
    limit: Number.isNaN(limit) ? EVENT_NAME_CHANGE_LIMIT_FALLBACK : limit,
    windowStartAt: parsedWindowStartAt,
    nextAllowedAt,
    isLocked,
  };
};

export default function EventsPage() {
  const { admin, fetchAdmin } = useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const quotaSlotIdFromQuery = searchParams?.get("quotaSlotId") || "";
  const [seatDetailData, setSeatDetailData] = useState({
    eventName: "",
    eventDate: "",
    location: "",
    eventLayoutId: "",
    totalGuest: 0,
    capacityPerSeat: null,
    columns: 2,
    seatPerColumn: 2,
    tableNumberingStyle: "numbers",
    backgroundImage: null,
    eventBackgroundImage: null,
  });
  const [layoutEvent, setLayoutEvent] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [maxGuestLimit, setMaxGuestLimit] = useState(0);
  const [packageData, setPackageData] = useState(null);
  const params = useParams();
  const eventId = params.eventId;
  const [infoModal, setInfoModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onConfirm: null,
    onClose: null,
  });
  const [expiredTokenAlertOpen, setExpiredTokenAlertOpen] = useState(false);
  const [eventNameChangeState, setEventNameChangeState] = useState(() =>
    resolveEventNameChangeState()
  );

  const fetchEvent = useCallback(async () => {
    if (!eventId) {
      setIsLoading(false);
      return;
    }

    // เช็ค token ก่อน fetch event
    const token =
      typeof window !== "undefined"
        ? window.localStorage.getItem("token")
        : null;

    if (!token) {
      setIsLoading(false);
      setExpiredTokenAlertOpen(true);
      return;
    }

    // เช็คว่า token หมดอายุหรือไม่
    if (isTokenExpired(token)) {
      setIsLoading(false);
      setExpiredTokenAlertOpen(true);
      return;
    }

    setIsLoading(true);
    try {
      const response = await getEventById(eventId);

      // แปลง response เป็น object (getEventById return data โดยตรง)
      const eventData = Array.isArray(response?.data)
        ? response.data[0] || {}
        : response?.data || response || {};

      if (eventData.eventDate) {
        eventData.eventDate = formatDateForInput(eventData.eventDate);
      }
      if (eventData.inviteExp) {
        eventData.inviteExp = formatDateForInput(eventData.inviteExp);
      }
      const logoImageData = eventData.imageLogos?.[0]?.imageData;
      if (logoImageData?.url) {
        const separator = logoImageData.url.includes("?") ? "&" : "?";
        logoImageData.url = `${logoImageData.url}${separator}v=${Date.now()}`;
      }
      if (typeof eventData?.eventBackgroundImage === "string" && eventData.eventBackgroundImage) {
        const separator = eventData.eventBackgroundImage.includes("?") ? "&" : "?";
        eventData.eventBackgroundImage = `${eventData.eventBackgroundImage}${separator}v=${Date.now()}`;
      } else if (typeof eventData?.backgroundImage === "string" && eventData.backgroundImage) {
        const separator = eventData.backgroundImage.includes("?") ? "&" : "?";
        eventData.backgroundImage = `${eventData.backgroundImage}${separator}v=${Date.now()}`;
      }

      const quotaSlotIdFromEvent =
        typeof eventData?.quotaSlotId === "object"
          ? eventData?.quotaSlotId?.id || eventData?.quotaSlotId?._id || ""
          : eventData?.quotaSlotId || "";

      if (quotaSlotIdFromEvent) {
        try {
          const quotaSlotResponse = await getQoutaSlotById(quotaSlotIdFromEvent);
          const quotaSlotData =
            quotaSlotResponse?.data ??
            quotaSlotResponse?.result ??
            quotaSlotResponse;
          const quotaPackage = quotaSlotData?.adminPurchase?.package ?? null;

          if (quotaPackage) {
            setPackageData(quotaPackage);
            setMaxGuestLimit(quotaPackage?.maxGuest);
          }
        } catch (error) {
          logger.warn(
            "Error fetching quota slot from event:",
            error?.message || "ไม่สามารถดึงข้อมูลโควตาได้"
          );
        }
      }



      setSeatDetailData(eventData);
      setEventNameChangeState((prev) =>
        resolveEventNameChangeState(eventData, prev)
      );
    } catch (error) {
      logger.error(error, "Error fetching event");
      setInfoModal({
        open: true,
        title: "ไม่สามารถดึงข้อมูลอีเวนท์ได้",
        description: error?.message || "ไม่สามารถดึงข้อมูลอีเวนท์ได้",
        type: "error",
        onConfirm: null,
      });
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  const handleFetchAdmin = useCallback(async () => {
    try {
      const adminData = await fetchAdmin();
      const defaultPackage = adminData?.adminPurchases?.[0]?.maxGuest ?? null;

      if (quotaSlotIdFromQuery) {
        try {
          const quotaSlotResponse = await getQoutaSlotById(quotaSlotIdFromQuery);
          const quotaSlotData =
            quotaSlotResponse?.data ??
            quotaSlotResponse?.result ??
            quotaSlotResponse;
          const quotaPackage = quotaSlotData?.adminPurchase?.package ?? null;

          if (quotaPackage) {
            setPackageData(quotaPackage);
            setMaxGuestLimit(quotaPackage?.maxGuest);
            return;
          }
        } catch (error) {
          logger.warn(
            "Error fetching quota slot by id:",
            error?.message || "ไม่สามารถดึงข้อมูลโควตาได้"
          );
        }
      }
      setPackageData(defaultPackage);
      setMaxGuestLimit(defaultPackage?.maxGuest);
    } catch (error) {
      logger.error(error, "Error fetching admin");
    }
  }, [fetchAdmin, quotaSlotIdFromQuery]);

  useEffect(() => {
    handleFetchAdmin();
  }, [handleFetchAdmin]);

  //------------ Event Table -----------

  const handleCreateEventTable = async (
    eventId,
    totalGuest,
    capacityPerSeat
  ) => {
    // คำนวณจำนวนโต๊ะที่ต้องสร้าง
    const totalTables = Math.ceil(totalGuest / capacityPerSeat);

    // สร้าง payload เป็น array ของ objects
    const payload = Array.from({ length: totalTables }, (_, index) => ({
      seatName: String(index + 1),
      used: 0,
      capacity: Number(capacityPerSeat),
      eventId: eventId,
    }));

    try {
      const response = await createEventTable(payload);
      if (response.message == "success") {
        setInfoModal({
          open: true,
          title: "สร้างโต๊ะสำเร็จ",
          description: "สร้างโต๊ะเรียบร้อยแล้ว",
          type: "success",
          onConfirm: null,
        });
        logger.log("response", response);
      } else {
        setInfoModal({
          open: true,
          title: "สร้างโต๊ะล้มเหลว",
          description: response.message,
          type: "error",
          onConfirm: null,
        });
      }
    } catch (error) {
      logger.error(error, "Error creating event table");
      setInfoModal({
        open: true,
        title: "สร้างโต๊ะล้มเหลว",
        description: error?.message || "Failed to create event tables",
        type: "error",
        onConfirm: null,
      });
    }
  };
  const handleUpdateEventTable = async (
    eventId,
    totalGuest,
    capacityPerSeat,
    { silent = false } = {}
  ) => {
    // คำนวณจำนวนโต๊ะที่ต้องสร้าง
    const totalTables = Math.ceil(totalGuest / capacityPerSeat);

    // ดึง eventTables เดิมเพื่อเก็บ seatName และ used เดิม
    // สำคัญ: ต้องเรียงลำดับให้ตรงกับที่ Backend จะดึงมา (Backend ไม่ได้เรียงลำดับ)
    let existingTables = [];
    try {
      const eventTablesResponse = await getEventTables(eventId);
      existingTables = Array.isArray(eventTablesResponse?.data)
        ? eventTablesResponse.data
        : Array.isArray(eventTablesResponse)
          ? eventTablesResponse
          : [];

      // เรียงตาม seatName (แปลงเป็นตัวเลขแล้วเรียง) เพื่อให้ตรงกับลำดับ
      // Backend จะอัปเดตตาม index ดังนั้นต้องให้ลำดับของ payload ตรงกับลำดับของ existingTables ที่เรียงแล้ว
      existingTables.sort((a, b) => {
        const seatNameA = Number(a?.seatName || a?.name || 0);
        const seatNameB = Number(b?.seatName || b?.name || 0);
        return seatNameA - seatNameB;
      });
    } catch (error) {
      logger.warn(
        "Warning: Failed to fetch existing tables, will create new seatNames",
        error
      );
    }

    // สร้าง payload โดยใช้ seatName และ used เดิมของ table ที่มีอยู่
    // และสร้าง seatName ใหม่เฉพาะสำหรับ table ที่เพิ่มเข้ามา
    // สำคัญ: ต้องเรียงลำดับให้ตรงกับที่ Backend จะดึงมา (Backend จะเรียง existingTables ก่อน update)
    const payload = Array.from({ length: totalTables }, (_, index) => {
      // ใช้ข้อมูลเดิมถ้ามี table อยู่ที่ตำแหน่งนี้
      const existingTable = existingTables[index];

      return {
        seatName:
          existingTable?.seatName || existingTable?.name || String(index + 1),
        used: existingTable?.used ?? 0, // เก็บ used เดิม
        capacity: Number(capacityPerSeat),
        eventId: eventId,
      };
    });

    try {
      const response = await updateEventTable(payload);

      // รองรับข้อความ success ทั้งภาษาไทยและอังกฤษ
      // เช็คทั้ง "success", "สำเร็จ" และ status code
      const message = response?.message || "";
      const messageLower = message.toLowerCase();
      const hasSuccessKeyword =
        messageLower.includes("success") || messageLower.includes("สำเร็จ");
      const hasErrorKeyword =
        messageLower.includes("error") ||
        messageLower.includes("ล้มเหลว") ||
        messageLower.includes("failed");
      const isSuccessStatus =
        response?.status === 200 ||
        (response?.status >= 200 && response?.status < 300) ||
        response?.data?.status === 200 ||
        (response?.data?.status >= 200 && response?.data?.status < 300);

      // ถ้ามีคำว่า "สำเร็จ" หรือ "success" และไม่มีคำว่า error/l้มเหลว และ status เป็น success
      const isSuccess =
        (hasSuccessKeyword && !hasErrorKeyword) || isSuccessStatus;

      if (isSuccess) {
        if (!silent) {
          setInfoModal({
            open: true,
            title: "สร้างโต๊ะสำเร็จ",
            description: response?.message || "อัพเดตโต๊ะเรียบร้อยแล้ว",
            type: "success",
            onConfirm: null,
          });
        }
        return response;
      }

      if (!silent) {
        setInfoModal({
          open: true,
          title: "อัพเดตโต๊ะล้มเหลว",
          description: response?.message || "อัพเดตโต๊ะล้มเหลว",
          type: "error",
          onConfirm: null,
        });
        return response;
      }

      throw new Error(response?.message || "อัพเดตโต๊ะล้มเหลว");
    } catch (error) {
      logger.error(error, "Error updating event table");
      if (!silent) {
        setInfoModal({
          open: true,
          title: "อัพเดตโต๊ะล้มเหลว",
          description: error?.message || "Failed to create event tables",
          type: "error",
          onConfirm: null,
        });
        return null;
      }
      throw error;
    }
  };
  //------------ Event Table -----------

  //------------ Event -----------
  const handleCreateEvent = async (values) => {
    try {
      const response = await createEvent(values);
      if (response.message == "success") {
        // เอา id จาก response เพื่อสร้าง event tables (เฉพาะโหมด grid ไม่ใช่ custom layout)
        const eventId = response.data?.id || response.id;
        if (eventId && !values.isCustomLayout) {
          await handleCreateEventTable(
            eventId,
            values.totalGuest,
            values.capacityPerSeat
          );
        }
        // alert("Event created successfully");
        setInfoModal({
          open: true,
          title: "สร้างอีเวนท์สำเร็จ",
          // description: "สร้างอีเวนท์เรียบร้อยแล้ว",
          type: "success",
          onConfirm: null,
        });
        formik.resetForm();
        fetchEvent();
      } else {
        setInfoModal({
          open: true,
          title: "สร้างอีเวนท์ล้มเหลว",
          description: response.message,
          type: "error",
          onConfirm: null,
        });
      }
    } catch (error) {
      logger.error(error, "Error creating event");
    }
  };

  const handleUpdateEvent = async (values) => {
    let logoError = null;
    let tableError = null;
    let affectedGuestsNames = []; // เก็บชื่อ guest ที่ถูกกระทบ

    let responseEvent = null;
    try {
      responseEvent = await updateEvent(values);
    } catch (error) {
      setInfoModal({
        open: true,
        title: "ไม่สามารถอัพเดตอีเวนท์ได้",
        description: error?.message || "ไม่สามารถอัพเดตอีเวนท์ได้",
        type: "error",
        onConfirm: null,
      });
      return;
    }

    if (responseEvent.status == 400) {
      setInfoModal({
        open: true,
        title: "ไม่สามารถอัพเดตอีเวนท์ได้",
        description: responseEvent.message,
        type: "error",
        onConfirm: null,
      });
      return;
    }

    if (responseEvent?.status === 429) {
      const nextState = resolveEventNameChangeState(responseEvent, {
        ...eventNameChangeState,
        windowStartAt: seatDetailData?.eventNameWindowStartAt,
      });
      setEventNameChangeState(nextState);

      const nextAllowedDateTime = formatThaiDateTime(nextState.nextAllowedAt);
      const description = nextAllowedDateTime
        ? `${responseEvent.message}\n\nแก้ไขชื่อได้อีกครั้งวันที่ ${nextAllowedDateTime}`
        : responseEvent.message;

      setInfoModal({
        open: true,
        title: "ครบจำนวนครั้งที่แก้ไขชื่ออีเวนท์",
        description,
        type: "error",
        onConfirm: null,
      });

      const previousEventName = seatDetailData?.eventName ?? "";
      formikRef.current.setFieldValue("eventName", previousEventName, false);
      formikRef.current.setFieldTouched("eventName", false, false);
      return;
    }
    // อัปเดตโต๊ะเฉพาะเมื่อค่าจำนวนแขกหรือคนต่อโต๊ะเปลี่ยน (เปรียบเทียบแบบตัวเลขเพื่อตัดปัญหา string/number)
    const prevTotalGuest = Number(seatDetailData?.totalGuest ?? 0);
    const prevCapacityPerSeat = Number(seatDetailData?.capacityPerSeat ?? 0);
    const shouldUpdateTable =
      Number(values.totalGuest) !== prevTotalGuest ||
      Number(values.capacityPerSeat) !== prevCapacityPerSeat;

    if (shouldUpdateTable) {
      try {
        // คำนวณจำนวนโต๊ะเก่าและใหม่
        const prevTotalTables = Math.ceil(prevTotalGuest / prevCapacityPerSeat);
        const newTotalTables = Math.ceil(
          Number(values.totalGuest) / Number(values.capacityPerSeat)
        );

        // ตรวจสอบว่า capacityPerSeat เปลี่ยนหรือไม่
        const capacityChanged =
          Number(values.capacityPerSeat) !== prevCapacityPerSeat;

        // ถ้า capacityPerSeat เปลี่ยน ให้เอาทุก guest ออกจาก table และตั้ง assignedStatus = false
        if (capacityChanged) {
          try {
            const guestListResponse = await allGuestList(values.id);
            const guestList = Array.isArray(guestListResponse?.data)
              ? guestListResponse.data
              : Array.isArray(guestListResponse)
                ? guestListResponse
                : [];

            // หา guest ทั้งหมดที่ถูก assign อยู่
            const payload = [];

            guestList.forEach((guest) => {
              if (!guest || !guest.id || !guest.eventId) return;

              // ตรวจสอบว่า guest มี eventSeats (ถูก assign) หรือไม่
              const hasAssignedSeats =
                Array.isArray(guest.eventSeats) && guest.eventSeats.length > 0;

              if (hasAssignedSeats) {
                const guestName =
                  guest.guestName || guest.name || "ไม่ระบุชื่อ";
                affectedGuestsNames.push(guestName);

                // สร้าง payload สำหรับแต่ละ eventSeat ที่ guest ถูก assign
                guest.eventSeats.forEach((seat) => {
                  payload.push({
                    guestId: guest.id,
                    eventTableId: seat.eventTableId,
                    guest: {
                      id: guest.id,
                      guestName: guest.guestName || guest.name || "",
                      count: Number(guest.count || guest.pax || 1),
                      checkInStatus: guest.checkInStatus || "pending",
                      assignedStatus: false, // ตั้งเป็น false เพื่อคืน guest กลับมา
                      dietaryNotes:
                        guest.dietaryNotes || guest.specialRequest || "",
                      importedFromExcel: guest.importedFromExcel || false,
                      guestGroupId: guest.guestGroupId || null,
                      eventId: guest.eventId,
                    },
                  });
                });
              }
            });

            // ถ้ามี guest ที่ถูกกระทบ ให้ update
            if (payload.length > 0) {
              await updateSeatBookingBulk(payload);
            }
          } catch (error) {
            logger.warn(
              "Warning: Failed to unassign guests when capacityPerSeat changed",
              error
            );
            // ไม่ throw error เพื่อไม่ให้กระทบการ update event และ table
          }
        }

        // ถ้าจำนวนโต๊ะลดลง (มีการลบ table) ให้ตรวจสอบ guest ที่ถูกกระทบ
        if (newTotalTables < prevTotalTables && !capacityChanged) {
          try {
            // ดึง eventTables เก่าก่อน update
            const eventTablesResponse = await getEventTables(values.id);
            const eventTables = Array.isArray(eventTablesResponse?.data)
              ? eventTablesResponse.data
              : Array.isArray(eventTablesResponse)
                ? eventTablesResponse
                : [];

            // หา table ที่จะถูกลบ (table ที่มี seatName เกินจำนวนโต๊ะใหม่)
            // เรียงตาม seatName ก่อน
            eventTables.sort((a, b) => {
              const seatNameA = Number(a?.seatName || a?.name || 0);
              const seatNameB = Number(b?.seatName || b?.name || 0);
              return seatNameA - seatNameB;
            });

            // table ที่จะถูกลบคือ table ที่มี index >= newTotalTables (หรือ seatName > newTotalTables)
            const tablesToBeDeleted = eventTables.filter((table, index) => {
              return index >= newTotalTables;
            });

            const deletedTableIds = tablesToBeDeleted
              .map((table) => table.id)
              .filter(Boolean);

            // ถ้ามี table ที่จะถูกลบ ให้หา guest ที่ถูก assign ที่ table เหล่านั้น
            if (deletedTableIds.length > 0) {
              const guestListResponse = await allGuestList(values.id);
              const guestList = Array.isArray(guestListResponse?.data)
                ? guestListResponse.data
                : Array.isArray(guestListResponse)
                  ? guestListResponse
                  : [];

              // หา guest ที่ถูก assign ที่ table ที่จะถูกลบ
              const payload = [];

              guestList.forEach((guest) => {
                if (!guest || !guest.id || !guest.eventId) return;

                // ตรวจสอบว่า guest ถูก assign ที่ table ที่จะถูกลบหรือไม่
                const affectedSeats = Array.isArray(guest.eventSeats)
                  ? guest.eventSeats.filter((seat) =>
                    deletedTableIds.includes(seat.eventTableId)
                  )
                  : [];

                if (affectedSeats.length > 0) {
                  const guestName =
                    guest.guestName || guest.name || "ไม่ระบุชื่อ";
                  affectedGuestsNames.push(guestName);

                  // สร้าง payload สำหรับแต่ละ eventSeat ที่เกี่ยวข้องกับ table ที่จะถูกลบ
                  affectedSeats.forEach((seat) => {
                    payload.push({
                      guestId: guest.id,
                      eventTableId: seat.eventTableId,
                      guest: {
                        id: guest.id,
                        guestName: guest.guestName || guest.name || "",
                        count: Number(guest.count || guest.pax || 1),
                        checkInStatus: guest.checkInStatus || "pending",
                        assignedStatus: false,
                        dietaryNotes:
                          guest.dietaryNotes || guest.specialRequest || "",
                        importedFromExcel: guest.importedFromExcel || false,
                        guestGroupId: guest.guestGroupId || null,
                        eventId: guest.eventId,
                      },
                    });
                  });
                }
              });

              // ถ้ามี guest ที่ถูกกระทบ ให้ update
              if (payload.length > 0) {
                await updateSeatBookingBulk(payload);
              }
            }
          } catch (error) {
            logger.warn("Warning: Failed to check affected guests", error);
            // ไม่ throw error เพื่อไม่ให้กระทบการ update event และ table
          }
        }

        await handleUpdateEventTable(
          values.id,
          values.totalGuest,
          values.capacityPerSeat,
          { silent: true }
        );
      } catch (error) {
        tableError = error;
      }
    }

    // จัดการโลโก้หลังอัปเดต event/table แล้ว (ให้แจ้งเตือนแค่ครั้งเดียว)
    const currentLogoId = seatDetailData?.imageLogos?.[0]?.id || null;
    try {
      if (values?.removeImage && currentLogoId) {
        await deleteEventLogoImage(currentLogoId);
      } else if (values?.imageData) {
        if (currentLogoId) {
          await updateEventLogoImage(currentLogoId, values.imageData);
        } else {
          await createEventLogoImage(values.id, values.imageData);
        }
      }
    } catch (error) {
      logoError = error;
    }

    const eventSuccess = responseEvent?.message === "success";
    const logoSuccess = !logoError;
    const tableSuccess = !tableError;
    const isSuccess = eventSuccess && logoSuccess && tableSuccess;

    // สร้าง description สำหรับ alert
    let description = "";
    if (affectedGuestsNames.length > 0) {
      const affectedNames = affectedGuestsNames.slice(0, 5).join(", "); // แสดงแค่ 5 คนแรก
      const moreCount =
        affectedGuestsNames.length > 5
          ? ` และอีก ${affectedGuestsNames.length - 5} คน`
          : "";

      // ตรวจสอบว่า capacityPerSeat เปลี่ยนหรือไม่
      const capacityChanged =
        Number(values.capacityPerSeat) !==
        Number(seatDetailData?.capacityPerSeat ?? 0);

      if (capacityChanged) {
        description = `หมายเหตุ: จำนวนคนต่อโต๊ะเปลี่ยน ทำให้ผู้เข้าร่วมต่อไปนี้ถูกยกเลิกการจองโต๊ะ: ${affectedNames}${moreCount}`;
      } else {
        description = `หมายเหตุ: จำนวนโต๊ะลดลง ทำให้ผู้เข้าร่วมต่อไปนี้ถูกยกเลิกการจองโต๊ะ: ${affectedNames}${moreCount}`;
      }
    }

    setInfoModal({
      open: true,
      title: "อัพเดตอีเวนท์สำเร็จ",
      description: description,
      type: affectedGuestsNames.length > 0 ? "info" : "success",
      onConfirm: null,
    });
    // รีเซ็ต initialValues หลังบันทึกสำเร็จ เพื่อไม่ให้ state dirty ค้าง
    formikRef.current.resetForm({
      values: {
        ...values,
        package: packageDataRef.current ?? [],
        removeImage: false,
      },
    });
    fetchEvent();
  };
  //------------ Event -----------


  const limitGuest = maxGuestLimit ?? packageData;


  // ใช้ ref เพื่อเก็บ seatDetailData.id ที่โหลดครั้งล่าสุด
  const lastLoadedEventIdRef = useRef(null);

  useEffect(() => {
    if (eventId) {
      fetchEvent();
    }
  }, [eventId, fetchEvent]);

  const formik = useFormik({
    enableReinitialize: false, // ปิด enableReinitialize เพื่อป้องกัน re-render ตอนพิมพ์
    validateOnChange: false, // ปิด validate ทุกครั้งที่พิมพ์
    validateOnBlur: true, // validate เฉพาะตอน blur
    initialValues: {
      id: seatDetailData?.id ?? null,
      eventName: seatDetailData?.eventName ?? "",
      eventDate: formatDateForInput(seatDetailData?.eventDate) ?? "",
      inviteExp: formatDateForInput(seatDetailData?.inviteExp) ?? "",
      location: seatDetailData?.location ?? "",
      eventLayoutId: seatDetailData?.eventLayoutId ?? "",
      totalGuest: quotaSlotIdFromQuery
        ? getDefaultTotalGuestFromLimit(
            limitGuest,
            seatDetailData?.totalGuest ?? 50
          )
        : seatDetailData?.totalGuest ?? 50,
      capacityPerSeat: seatDetailData?.capacityPerSeat,
      columns: seatDetailData?.columns ?? 2,
      seatPerColumn: seatDetailData?.seatPerColumn ?? 2,
      rowBreak: seatDetailData?.rowBreak ?? 0,
      enableRowBreak: seatDetailData?.rowBreak > 0 ? true : false,
      tableNumberingStyle: seatDetailData?.tableNumberingStyle ?? "numbers",
      backgroundImage: seatDetailData?.backgroundImage ?? null,
      eventBackgroundImage:
        seatDetailData?.eventBackgroundImage ?? seatDetailData?.backgroundImage ?? null,
      package: packageData ?? [],
      imageData: seatDetailData?.imageLogos?.[0]?.imageData?.url ?? null,
      removeImage: false,
      isCustomLayout: seatDetailData?.isCustomLayout ?? false,
    },
    validate: (values) => {
      const errors = {};

      if (!values.eventName) {
        errors.eventName = "กรุณาระบุชื่ออีเวนท์";
      } else if (values.eventName.length > 150) {
        errors.eventName = "ชื่ออีเวนท์ต้องไม่เกิน 150 ตัวอักษร";
      }

      if (!values.eventDate) {
        errors.eventDate = "กรุณาระบุวันที่จัดอีเวนท์";
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // reset เวลาให้นับเฉพาะวัน

        const selectedDate = new Date(values.eventDate);
        selectedDate.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
          errors.eventDate = "วันที่ต้องไม่น้อยกว่าวันปัจจุบัน";
        }
      }

      // Validate inviteExp เฉพาะเมื่อมีค่า; ไม่ validate ถ้าไม่เลือก
      // ต้องไม่น้อยกว่าวันปัจจุบัน และต้องไม่เกิน eventDate
      if (values.inviteExp != null && String(values.inviteExp).trim() !== "") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const inviteExpDate = new Date(values.inviteExp);
        inviteExpDate.setHours(0, 0, 0, 0);

        if (inviteExpDate < today) {
          errors.inviteExp = "วันหมดอายุคำเชิญต้องไม่น้อยกว่าวันปัจจุบัน";
        } else if (values.eventDate) {
          const eventDateObj = new Date(values.eventDate);
          eventDateObj.setHours(0, 0, 0, 0);
          if (inviteExpDate > eventDateObj) {
            errors.inviteExp = "วันหมดอายุคำเชิญต้องไม่เกินวันที่จัดอีเวนท์";
          }
        }
      }

      if (!values.location) {
        errors.location = "กรุณาระบุสถานที่จัดอีเวนท์";
      } else if (values.location.length > 255) {
        errors.location = "สถานที่อีเวนท์ต้องไม่เกิน 255 ตัวอักษร";
      }

      // if (!values.totalGuest || values.totalGuest <= 0) {
      //   errors.totalGuest = `จำนวนคนต้องมากกว่า 0 และไม่เกิน ${maxGuestLimit} คน`;
      // } else if (values.totalGuest > limitGuest) {
      //   errors.totalGuest = `จำนวนคนต้องไม่เกิน ${limitGuest} คน`;
      // }
      // Validate totalGuest
      const totalGuest = Number(values.totalGuest);

      // แปลง limitGuest เป็นตัวเลข (รองรับกรณี "unlimit" หรือ "unlimited")
      const limitGuestNumber =
        limitGuest === "unlimit" || limitGuest === "unlimited"
          ? Infinity
          : typeof limitGuest === "number"
            ? limitGuest
            : limitGuest != null
              ? Number(limitGuest)
              : null;

      if (!values.totalGuest || isNaN(totalGuest) || totalGuest <= 0) {
        if (
          limitGuestNumber !== null &&
          limitGuestNumber !== Infinity &&
          !isNaN(limitGuestNumber)
        ) {
          errors.totalGuest = `จำนวนคนต้องมากกว่า 0 และไม่เกิน ${limitGuestNumber} คน`;
        } else {
          errors.totalGuest = "จำเป็นต้องกรอกจำนวนคนที่มากกว่า 0";
        }
      } else if (
        limitGuestNumber !== null &&
        limitGuestNumber !== Infinity &&
        !isNaN(limitGuestNumber) &&
        totalGuest > limitGuestNumber
      ) {
        errors.totalGuest = `จำนวนคนต้องไม่เกิน ${limitGuestNumber} คน`;
      }

      if (!values.capacityPerSeat || values.capacityPerSeat <= 0) {
        errors.capacityPerSeat = "กรุณาใส่ค่าจำนวนคนต่อโต๊ะ";
      }

      if (values.enableRowBreak) {
        if (!values.rowBreak || values.rowBreak <= 0) {
          errors.rowBreak = "กรุณาใส่ค่ามากกว่า 0";
        } else if (values.rowBreak > 100) {
          errors.rowBreak = "ต้องไม่เกิน 100";
        }
      }

      if (!values.columns || values.columns <= 0)
        errors.columns = "กรุณาใส่ค่าจำนวนคอลัมน์";
      if (!values.eventLayoutId && !values.isCustomLayout)
        errors.eventLayoutId = "กรุณาเลือกรูปแบบการจัดตำแหนงที่นั่ง";
      if (!values.seatPerColumn || values.seatPerColumn <= 0)
        errors.seatPerColumn = "กรุณาใส่ค่าจำนวนโต๊ะต่อคอลัมน์";

      // โหมด Custom Layout + Edit ไม่บังคับฟิลด์การจัดที่นั่งหลัก
      if (values.isCustomLayout && values.id) {
        delete errors.eventLayoutId;
        delete errors.totalGuest;
        delete errors.columns;
        delete errors.seatPerColumn;
        delete errors.capacityPerSeat;
        delete errors.rowBreak;
      }

      return errors;
    },
    onSubmit: async (values) => {
      // เช็คแพ็กเกจหมดอายุ: ถ้าวันปัจจุบัน >= admin.adminPurchases[0].expirationDate ให้ submit ไม่ได้
      const expirationDateStr =
        admin?.adminPurchases?.[0]?.expirationDate ||
        admin?.adminPurchases?.[0]?.expiresAt;
      if (expirationDateStr) {
        try {
          const expirationDate = new Date(expirationDateStr);
          expirationDate.setHours(0, 0, 0, 0);
          const currentDate = new Date();
          currentDate.setHours(0, 0, 0, 0);
          if (currentDate >= expirationDate) {
            setInfoModal({
              open: true,
              title: "แพ็กเกจหมดอายุ",
              description:
                "แพ็กเกจของคุณหมดอายุแล้ว กรุณาต่ออายุก่อนจึงจะสามารถบันทึกการแก้ไขได้",
              type: "error",
              onConfirm: null,
            });
            return;
          }
        } catch (e) {
          // ถ้า parse วันที่ไม่สำเร็จ ให้ข้ามการเช็คนี้
        }
      }

      // เช็คว่ามี id หรือไม่ ถ้ามี id แสดงว่าเป็น update ถ้าไม่มี id แสดงว่าเป็น create
      if (values?.id) {
        const isCustomLayout = !!values.isCustomLayout;
        const initialImageData = formik.initialValues.imageData;
        const currentImageData = values.imageData;
        const initialEventBackgroundImage =
          formik.initialValues.eventBackgroundImage;
        const currentEventBackgroundImage = values.eventBackgroundImage;
        const hasImageChanged =
          values.removeImage !== formik.initialValues.removeImage ||
          (typeof File !== "undefined" && currentImageData instanceof File) ||
          currentImageData !== initialImageData;
        const hasEventBackgroundImageChanged =
          (typeof File !== "undefined" && currentEventBackgroundImage instanceof File) ||
          currentEventBackgroundImage !== initialEventBackgroundImage;

        // โหมด custom layout (edit) ให้พิจารณาฟิลด์หลักและการเปลี่ยนรูป
        // เพื่อให้กดอัปเดตได้เมื่ออัปโหลด/ลบรูปโลโก้
        const hasCustomLayoutEditChanges =
          values.eventName !== formik.initialValues.eventName ||
          values.eventDate !== formik.initialValues.eventDate ||
          values.location !== formik.initialValues.location ||
          values.inviteExp !== formik.initialValues.inviteExp ||
          hasImageChanged ||
          hasEventBackgroundImageChanged;

        // โหมดปกติใช้ logic เดิม
        const hasDefaultChanges =
          values.eventName !== formik.initialValues.eventName ||
          values.eventDate !== formik.initialValues.eventDate ||
          values.inviteExp !== formik.initialValues.inviteExp ||
          values.location !== formik.initialValues.location ||
          values.eventLayoutId !== formik.initialValues.eventLayoutId ||
          Number(values.totalGuest) !==
            Number(formik.initialValues.totalGuest) ||
          Number(values.capacityPerSeat) !==
            Number(formik.initialValues.capacityPerSeat) ||
          Number(values.columns) !== Number(formik.initialValues.columns) ||
          Number(values.seatPerColumn) !==
            Number(formik.initialValues.seatPerColumn) ||
          Number(values.rowBreak) !== Number(formik.initialValues.rowBreak) ||
          values.enableRowBreak !== formik.initialValues.enableRowBreak ||
          values.tableNumberingStyle !==
            formik.initialValues.tableNumberingStyle ||
          values.backgroundImage !== formik.initialValues.backgroundImage ||
          values.eventBackgroundImage !==
            formik.initialValues.eventBackgroundImage ||
          values.imageData !== formik.initialValues.imageData ||
          values.removeImage !== formik.initialValues.removeImage ||
          !!values.isCustomLayout !== !!formik.initialValues.isCustomLayout;

        const hasChanges = isCustomLayout
          ? hasCustomLayoutEditChanges
          : hasDefaultChanges;

        if (hasChanges) {
          await handleUpdateEvent(values);
        } else {
          setInfoModal({
            open: true,
            title: "ไม่มีการเปลี่ยนแปลง",
            type: "info",
            onConfirm: null,
          });
        }
      } else {
        await handleCreateEvent(values);
      }
    },
  });

  // เก็บ formik ref เพื่อใช้ใน useEffect โดยไม่ต้องใส่ใน dependencies
  const formikRef = useRef(formik);
  formikRef.current = formik;

  // เก็บ seatDetailData และ packageData ใน ref เพื่อใช้อัปเดต formik
  const seatDetailDataRef = useRef(seatDetailData);
  const packageDataRef = useRef(packageData);
  seatDetailDataRef.current = seatDetailData;
  packageDataRef.current = packageData;

  // อัปเดต formik values เฉพาะเมื่อ seatDetailData.id เปลี่ยน (โหลด event ใหม่)
  useEffect(() => {
    const currentEventId = seatDetailData?.id;
    
    // อัปเดตเฉพาะเมื่อ event id เปลี่ยนจากครั้งก่อน
    if (currentEventId && currentEventId !== lastLoadedEventIdRef.current) {
      lastLoadedEventIdRef.current = currentEventId;
      
      const data = seatDetailDataRef.current;
      const pkg = packageDataRef.current;
      
      // อัปเดต formik values ด้วย resetForm เพื่อให้ถือว่าเป็น initialValues ใหม่
      formikRef.current.resetForm({
        values: {
          id: data?.id ?? null,
          eventName: data?.eventName ?? "",
          eventDate: formatDateForInput(data?.eventDate) ?? "",
          inviteExp: formatDateForInput(data?.inviteExp) ?? "",
          location: data?.location ?? "",
          eventLayoutId: data?.eventLayoutId ?? "",
          totalGuest: quotaSlotIdFromQuery
            ? getDefaultTotalGuestFromLimit(limitGuest, data?.totalGuest ?? 50)
            : data?.totalGuest ?? 50,
          capacityPerSeat: data?.capacityPerSeat,
          columns: data?.columns ?? 2,
          seatPerColumn: data?.seatPerColumn ?? 2,
          rowBreak: data?.rowBreak ?? 0,
          enableRowBreak: data?.rowBreak > 0 ? true : false,
          tableNumberingStyle: data?.tableNumberingStyle ?? "numbers",
          backgroundImage: data?.backgroundImage ?? null,
          eventBackgroundImage:
            data?.eventBackgroundImage ?? data?.backgroundImage ?? null,
          package: pkg ?? [],
          imageData: data?.imageLogos?.[0]?.imageData?.url ?? null,
          removeImage: false,
          isCustomLayout: data?.isCustomLayout ?? false,
        },
      });
    }
  }, [seatDetailData?.id, quotaSlotIdFromQuery, limitGuest]);

  const handleCloseInfoModal = () => {
    let onCloseCallback = null;
    setInfoModal((prev) => {
      onCloseCallback = prev.onClose;
      return {
        ...prev,
        open: false,
        onClose: null,
      };
    });
    if (typeof onCloseCallback === "function") {
      onCloseCallback();
    }
  };

  const handleExpiredTokenAlertClose = () => {
    setExpiredTokenAlertOpen(false);
    router.push("/login");
  };

  const handleInfoModal = useCallback((opts) => {
    setInfoModal((prev) => ({
      ...prev,
      ...opts,
      open: true,
      onClose: opts?.onClose ?? null,
    }));
  }, []);

  const handleTokenExpired = useCallback(() => {
    setExpiredTokenAlertOpen(true);
  }, []);

  // ใช้ useDeferredValue เพื่อ defer การ update ของ TableLayout (React 18)
  // ทำให้ input ไม่ lag เพราะ TableLayout จะ update ทีหลัง
  const deferredValues = useDeferredValue(formik.values);

  // Memoize seatDetailData สำหรับ TableLayout
  const tableLayoutSeatData = useMemo(() => {
    // หา layout value จาก eventLayoutId
    const layout = layoutEvent.find(
      (item) => item.id === deferredValues.eventLayoutId
    );
    const layoutValue = layout?.value;

    return {
      ...seatDetailData,
      totalGuest: deferredValues.totalGuest ?? seatDetailData?.totalGuest ?? 0,
      capacityPerSeat:
        layoutValue === "long-tables"
          ? 1
          : deferredValues.capacityPerSeat ??
          seatDetailData?.capacityPerSeat ??
          1,
      columns: deferredValues.columns ?? seatDetailData?.columns ?? 2,
      seatPerColumn:
        deferredValues.seatPerColumn ?? seatDetailData?.seatPerColumn ?? 2,
      rowBreak: deferredValues.rowBreak ?? seatDetailData?.rowBreak ?? 0,
    };
  }, [
    seatDetailData,
    deferredValues.totalGuest,
    deferredValues.capacityPerSeat,
    deferredValues.columns,
    deferredValues.seatPerColumn,
    deferredValues.rowBreak,
    deferredValues.eventLayoutId,
    layoutEvent,
  ]);

  const deferredEventLayoutId = deferredValues.eventLayoutId;

  // สร้าง breadcrumb items: Home > eventName
  const breadcrumbItems = useMemo(() => {
    const eventName = seatDetailData?.eventName || "อีเวนท์ใหม่";
    return [{ label: eventName, href: "#" }];
  }, [seatDetailData?.eventName]);

  // ตรวจสอบว่า totalGuest มีการเปลี่ยนแปลงหรือไม่
  const isTotalGuestDirty = useMemo(() => {
    return (
      Number(formik.values.totalGuest) !==
      Number(formik.initialValues.totalGuest)
    );
  }, [formik.values.totalGuest, formik.initialValues.totalGuest]);

  const adminPackageData = admin?.adminPurchases?.[0]?.package;
  const isCheckInFeature = adminPackageData?.isCheckIn;
  const isPreviewFeature = adminPackageData?.isPreview;

  const checkIsExpirationDate = admin?.adminPurchases?.[0]?.expirationDate;

  // หา layout object จาก eventLayoutId ที่ผู้ใช้เลือก
  const selectedLayout = layoutEvent.find(
    (item) => item.id === deferredEventLayoutId
  );
  const isLongTableCheck = selectedLayout?.value === "long-tables";

  const checkPackageAdmin = admin?.adminPurchases?.[0]?.package?.stripePriceId;
  const isCloseInviteFeature = checkPackageAdmin === "free" || checkPackageAdmin === "freespacial";
  const isCloseBackgroundFeature = checkPackageAdmin === "free" || checkPackageAdmin === "freespacial";
  const isInviteExpLocked = !!(
    seatDetailData?.inviteExp != null &&
    String(seatDetailData.inviteExp).trim() !== ""
  );


  return (
    <PageRoot>
      <BreadCrumb items={breadcrumbItems} />
      {isLoading ? (
        <LoadingState fullscreen message="กำลังโหลดข้อมูลงาน..." />
      ) : (
        <ContentGrid>
          {/* form */}
          <EventDetailComponent
            formik={formik}
            onLayoutEventChange={setLayoutEvent}
            initialEventData={seatDetailData}
            eventNameChangeState={eventNameChangeState}
            checkIsExpirationDate={checkIsExpirationDate}
            isCloseInviteFeature={isCloseInviteFeature}
            isInviteExpLocked={isInviteExpLocked}
            onEventUpdated={fetchEvent}
            onInfoModal={handleInfoModal}
            onTokenExpired={handleTokenExpired}
            maxGuestlimit={limitGuest}
            isCloseBackgroundFeature={isCloseBackgroundFeature}
          />
          {(formik.values.isCustomLayout || seatDetailData?.isCustomLayout) ? (
            <CustomLayoutPanel
              eventId={seatDetailData?.id ?? eventId}
              layoutCanvasWidth={seatDetailData?.layoutCanvasWidth}
              layoutCanvasHeight={seatDetailData?.layoutCanvasHeight}
              onInfoModal={handleInfoModal}
              isCheckInFeature={isCheckInFeature}
              isPreviewFeature={isPreviewFeature}
              checkIsExpirationDate={checkIsExpirationDate}
              seatDetailData={seatDetailData}
              imageData={seatDetailData?.imageLogos?.[0]?.imageData?.url ?? null}
              onTokenExpired={handleTokenExpired}
              maxGuest={limitGuest}
              totalGuest={tableLayoutSeatData?.totalGuest}
              eventBackgroundImage={seatDetailData?.eventBackgroundImage ?? null}
            />
          ) : (
            <TableLayout
              isLongTableCheck={isLongTableCheck}
              seatDetailData={tableLayoutSeatData}
              eventLayoutId={deferredEventLayoutId}
              layoutEvent={layoutEvent}
              imageData={seatDetailData?.imageLogos?.[0]?.imageData?.url ?? null}
              isFormDirty={isTotalGuestDirty}
              isCheckInFeature={isCheckInFeature}
              isPreviewFeature={isPreviewFeature}
              checkIsExpirationDate={checkIsExpirationDate}
            />
          )}
          {/* <EventLayoutPreview values={formik.values} /> */}
        </ContentGrid>
      )}
      <AlertComponent
        open={infoModal.open}
        onClose={handleCloseInfoModal}
        title={infoModal.title}
        description={infoModal.description}
        type={infoModal.type}
        autoClose={infoModal.type === "info" || infoModal.type === "success"}
        autoCloseDelay={3000}
      />
      <AlertComponent
        open={expiredTokenAlertOpen}
        title="เซสชันหมดอายุ"
        description="เซสชันของคุณหมดอายุแล้ว กรุณาเข้าสู่ระบบอีกครั้ง"
        type="info"
        onClose={handleExpiredTokenAlertClose}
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
  min-height: 100vh;
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
`;

const PageHeader = (props) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      color: "#e5e7eb",
    }}
    {...props}
  />
);

const PageTitle = (props) => (
  <h1
    style={{
      margin: 0,
      fontSize: 18,
      fontWeight: 600,
      color: "#000000",
    }}
    {...props}
  />
);

const PageSubtitle = (props) => (
  <p
    style={{
      margin: "4px 0 0",
      fontSize: 12,
      color: "#9ca3af",
    }}
    {...props}
  />
);

const ContentGrid = (props) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: "repeat(1, minmax(0, 1fr))",
      gap: 16,
      alignItems: "flex-start",
    }}
    {...props}
  />
);

const MOC_DATA_SEAT_DETAIL = {
  totalGuest: 600, // จำนวนแขกทั้งหมด
  capacityPerSeat: 10, // ความจุต่อโต๊ะ (ใช้คำนวณ totalTables หากไม่ส่งเอง)
  columns: 1, // จำนวนคอลัมน์ (ฝั่งซ้าย-ขวา)
  seatPerColumn: 10, // จำนวนโต๊ะต่อคอลัมน์ (เช่น 5 จะได้แถวละ 10 โต๊ะ)
};
