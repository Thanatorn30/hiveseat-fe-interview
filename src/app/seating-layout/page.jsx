"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useFormik } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import { useAdmin } from "@/hooks/useAdmin";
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
import {
  createEventTable,
  updateEventTable,
} from "@/services/api/module/event-table";
import { createEventLogoImage } from "@/services/api/module/logoImage";
import { getQoutaSlotById } from "@/services/api/module/qoutaSlot";
import AlertComponent from "@/components/AlertComponent";
import BreadCrumb from "@/components/BreadCrumb";
import { logger } from "@/utils/logger";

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

export default function EventsPage() {
  const { admin, fetchAdmin } = useAdmin();
  const router = useRouter();
  const searchParams = useSearchParams();
  const quotaSlotIdFromQuery = searchParams?.get("quotaSlotId") || "";
  const isSubAdmin = admin?.role === "subadmin" || admin?.role === "subAdmin";
  const quotaSlotIdFromAdmin = useMemo(() => {
    const slotId = admin?.qoutaSlotId ?? admin?.quotaSlotId;
    if (!slotId) return "";
    if (typeof slotId === "object") {
      return slotId?.id || slotId?._id || "";
    }
    return String(slotId);
  }, [admin?.qoutaSlotId, admin?.quotaSlotId]);
  const effectiveQuotaSlotId = isSubAdmin
    ? quotaSlotIdFromAdmin
    : quotaSlotIdFromQuery;

  const [seatDetailData, setSeatDetailData] = useState({
    eventName: "",
    eventDate: "",
    location: "",
    eventLayoutId: "",
    totalGuest: 0,
    capacityPerSeat: 1,
    columns: 2,
    seatPerColumn: 2,
    tableNumberingStyle: "numbers",
    backgroundImage: null,
    eventBackgroundImage: null,
  });
  const [layoutEvent, setLayoutEvent] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [maxGuestLimit, setMaxGuestLimit] = useState(0);
  const [packageData, setPackageData] = useState(null);
  const [alertConfig, setAlertConfig] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onCloseAction: null,
  });
  const showAlert = ({
    title,
    description = "",
    type = "info",
    onCloseAction = null,
  }) => {
    setAlertConfig({
      open: true,
      title,
      description,
      type,
      onCloseAction,
    });
  };

  const handleCloseAlert = () => {
    const action = alertConfig.onCloseAction;
    setAlertConfig((prev) => ({ ...prev, open: false, onCloseAction: null }));
    if (action) {
      action();
    }
  };

  const handleFetchAdmin = useCallback(async () => {
    setIsInitialLoading(true);
    try {
      const adminData = await fetchAdmin();
      const defaultPackage = adminData?.adminPurchases?.[0]?.package ?? null;

      if (effectiveQuotaSlotId) {
        try {
          const quotaSlotResponse = await getQoutaSlotById(effectiveQuotaSlotId);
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
    } finally {
      setIsInitialLoading(false);
    }
  }, [fetchAdmin, effectiveQuotaSlotId]);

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
        return true;
      } else {
        showAlert({
          title: "สร้างโต๊ะไม่สำเร็จ",
          description: "",
          type: "error",
        });
      }
    } catch (error) {
      showAlert({
        title: "สร้างโต๊ะไม่สำเร็จ",
        description: "",
        type: "error",
      });
    }
  };
  const handleUpdateEventTable = async (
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
      const response = await updateEventTable(payload);
      if (response.message == "success") {
        showAlert({
          title: "อัปเดตโต๊ะสำเร็จ",
          description: "",
          type: "success",
        });
      } else {
        showAlert({
          title: "อัปเดตโต๊ะไม่สำเร็จ",
          description: response.message,
          type: "error",
        });
      }
    } catch (error) {
      showAlert({
        title: "อัปเดตโต๊ะไม่สำเร็จ",
        description: "",
        type: "error",
      });
    }
  };
  //------------ Event Table -----------

  //------------ Event -----------
  const handleCreateEvent = async (values) => {
    try {
      const createPayload = effectiveQuotaSlotId
        ? { ...values, quotaSlotId: effectiveQuotaSlotId }
        : values;
      const response = await createEvent(createPayload);
      if (response.message == "success") {
        // เอา id จาก response เพื่อสร้าง event tables
        const eventId = response.data?.id || response.id;
        if (eventId) {
          // ถ้ามีรูปให้สร้าง logo ก่อน (ไม่บล็อก flow สร้างโต๊ะ)
          if (values.imageData) {
            try {
              await createEventLogoImage(eventId, values.imageData);
            } catch (error) {
              logger.error(error, "Error creating event logo");
              showAlert({
                title: "อัปโหลดโลโก้ไม่สำเร็จ",
                description:
                  error?.message ||
                  "ไม่สามารถอัปโหลดโลโก้ได้ แต่ยังสร้างอีเวนท์สำเร็จ",
                type: "error",
              });
            }
          }

          // สร้างโต๊ะแบบ grid เฉพาะเมื่อไม่ใช้ custom layout
          if (!values.isCustomLayout) {
            await handleCreateEventTable(
              eventId,
              values.totalGuest,
              values.capacityPerSeat
            );
          }
        }

        showAlert({
          title: "สร้างอีเวนท์สำเร็จ",
          description: "",
          type: "success",
          onCloseAction: () => {
            formik.resetForm();
            if (eventId) {
              router.push(`/seating-layout/${eventId}`);
            }
          },
        });
      } else {
        showAlert({
          title: "สร้างอีเวนท์ไม่สำเร็จ",
          description: response.message,
          type: "error",
        });
      }
    } catch (error) {
      logger.error(error, "Error creating event");
      const errorMessage =
        error?.message ||
        "ไม่สามารถสร้างอีเวนท์ได้ กรุณาตรวจสอบการเชื่อมต่อกับเซิร์ฟเวอร์";
      showAlert({
        title: "สร้าอีเวนท์ไม่สำเร็จ",
        description: "",
        type: "error",
      });
    }
  };

  const handleUpdateEvent = async (values) => {
    const responseTable = await handleUpdateEventTable(
      values.id,
      values.totalGuest,
      values.capacityPerSeat
    );
    const responseEvent = await updateEvent(values);
    if (responseEvent.message == "success") {
      showAlert({
        title: "อัปเดตอีเวนท์สำเร็จ",
        description: "",
        type: "success",
      });
    } else {
      showAlert({
        title: "อัปเดตอีเวนท์ไม่สำเร็จ",
        description: responseEvent.message || "ไม่สามารถอัปเดตอีเวนท์ได้",
        type: "error",
      });
    }
  };
  //------------ Event -----------
  let limitGuest = null;
  if (!quotaSlotIdFromQuery) {
    const filterPackageAdmin = admin?.adminPurchases?.find(item => item.package?.isBigPackage === false);
    limitGuest = filterPackageAdmin?.maxGuest;
  }else{
    limitGuest = packageData?.maxGuest;
  }

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id: seatDetailData?.id ?? null,
      eventName: seatDetailData?.eventName ?? "",
      eventDate: formatDateForInput(seatDetailData?.eventDate) ?? "",
      inviteExp: formatDateForInput(seatDetailData?.inviteExp) ?? "",
      location: seatDetailData?.location ?? "",
      eventLayoutId: seatDetailData?.eventLayoutId ?? "",
      totalGuest: effectiveQuotaSlotId
        ? seatDetailData?.totalGuest ?? ""
        : seatDetailData?.totalGuest ?? 50,
      capacityPerSeat: seatDetailData?.capacityPerSeat
        ? seatDetailData?.capacityPerSeat
        : 1,
      columns: seatDetailData?.columns ?? 2,
      seatPerColumn: seatDetailData?.seatPerColumn ?? 2,
      rowBreak: seatDetailData?.rowBreak ?? 0,
      tableNumberingStyle: seatDetailData?.tableNumberingStyle ?? "numbers",
      backgroundImage: seatDetailData?.backgroundImage ?? null,
      eventBackgroundImage:
        seatDetailData?.eventBackgroundImage ?? seatDetailData?.backgroundImage ?? null,
      package: packageData ?? [],
      imageData: seatDetailData?.imageData ?? null,
      isCustomLayout: seatDetailData?.isCustomLayout ?? false,
    },
    validate: (values) => {
      const errors = {};

      // หา maxGuest จาก package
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

      // Validate inviteExp เฉพาะเมื่อมีค่าเท่านั้น; ไม่ validate ถ้าไม่เลือก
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

      // กรณี isCustomLayout = true validate เฉพาะ eventName, eventDate, inviteExp, location
      if (!values.isCustomLayout) {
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
        if (!values.eventLayoutId)
          errors.eventLayoutId = "กรุณาเลือกรูปแบบการจัดตำแหนงที่นั่ง";
        if (!values.seatPerColumn || values.seatPerColumn <= 0)
          errors.seatPerColumn = "กรุณาใส่ค่าจำนวนโต๊ะต่อคอลัมน์";
      }

      return errors;
    },
    onSubmit: async (values) => {
      // เช็คว่ามี id หรือไม่ ถ้ามี id แสดงว่าเป็น update ถ้าไม่มี id แสดงว่าเป็น create
      if (values?.id) {
        await handleUpdateEvent(values);
      } else {
        await handleCreateEvent(values);
      }
    },
  });

  // สร้าง preview URL จากไฟล์ที่เลือกใหม่
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);

  useEffect(() => {
    if (!formik.values.imageData) {
      setImagePreviewUrl(null);
      return;
    }

    // ถ้าเป็น File object ให้สร้าง object URL
    if (formik.values.imageData instanceof File) {
      const objectUrl = URL.createObjectURL(formik.values.imageData);
      setImagePreviewUrl(objectUrl);
      return () => {
        URL.revokeObjectURL(objectUrl);
      };
    }

    // ถ้าเป็น string (URL) ให้ใช้ตรงๆ
    if (typeof formik.values.imageData === "string") {
      setImagePreviewUrl(formik.values.imageData);
      return;
    }

    setImagePreviewUrl(null);
  }, [formik.values.imageData]);

  // ใช้ useMemo แทน useEffect เพื่อลดการ re-render
  // เพราะ useMemo จะคำนวณค่าใหม่เฉพาะเมื่อ dependencies เปลี่ยน
  // และไม่ทำให้เกิด side effect ที่ trigger re-render
  const seatDetailDataMemoized = useMemo(
    () => ({
      eventName: formik.values.eventName,
      eventDate: formik.values.eventDate,
      inviteExp: formik.values.inviteExp ?? seatDetailData?.inviteExp ?? "",
      location: formik.values.location,
      totalGuest: formik.values.totalGuest,
      capacityPerSeat: formik.values.capacityPerSeat,
      columns: formik.values.columns,
      seatPerColumn: formik.values.seatPerColumn,
      rowBreak: formik.values.rowBreak,
      eventLayoutId: formik.values.eventLayoutId,
      id: seatDetailData?.id ?? null,
      tableNumberingStyle: seatDetailData?.tableNumberingStyle ?? "numbers",
      backgroundImage: seatDetailData?.backgroundImage ?? null,
      eventBackgroundImage:
        formik.values.eventBackgroundImage ??
        seatDetailData?.eventBackgroundImage ??
        seatDetailData?.backgroundImage ??
        null,
      package: seatDetailData?.package ?? [],
      imageData: formik.values.imageData ?? seatDetailData?.imageData ?? null,
      imageLogos: seatDetailData?.imageLogos ?? null,
    }),
    [
      formik.values.eventName,
      formik.values.eventDate,
      formik.values.inviteExp,
      formik.values.location,
      formik.values.totalGuest,
      formik.values.capacityPerSeat,
      formik.values.columns,
      formik.values.seatPerColumn,
      formik.values.rowBreak,
      formik.values.eventLayoutId,
      formik.values.eventBackgroundImage,
      formik.values.imageData,
      seatDetailData?.id,
      seatDetailData?.tableNumberingStyle,
      seatDetailData?.eventBackgroundImage,
      seatDetailData?.backgroundImage,
      seatDetailData?.package,
      seatDetailData?.imageData,
      seatDetailData?.imageLogos,
    ]
  );

  // ใช้ useCallback เพื่อ memoize function และลดการ re-render
  const handleLayoutEventChange = useCallback((layoutData) => {
    setLayoutEvent(layoutData);
  }, []);

  // Breadcrumb items: Home > สร้างอีเวนท์ใหม่
  const breadcrumbItems = [{ label: "สร้างอีเวนท์ใหม่", href: "#" }];

  const checkPackageAdmin = admin?.adminPurchases?.[0]?.package?.stripePriceId;
  const isCloseInviteFeature = checkPackageAdmin === "free" || checkPackageAdmin === "freespacial";
  const checkIsExpirationDate = admin?.adminPurchases?.[0]?.expirationDate;

 


  return (
    <PageRoot>
      <BreadCrumb items={breadcrumbItems} />
      {isInitialLoading || isLoading ? (
        <LoadingState fullscreen message="กำลังโหลดข้อมูลงาน..." />
      ) : (
        <ContentGrid>
          {/* form */}
          <EventDetailComponent
            formik={formik}
            onLayoutEventChange={handleLayoutEventChange}
            initialEventData={seatDetailDataMemoized}
            checkIsExpirationDate={checkIsExpirationDate}
            isCloseInviteFeature={isCloseInviteFeature}
            maxGuestlimit={limitGuest}
          />
          {formik.values.isCustomLayout ? (
            <CustomLayoutPanel
              eventId={null}
              onInfoModal={(opts) =>
                setAlertConfig((prev) => ({
                  ...prev,
                  open: true,
                  title: opts.title ?? prev.title,
                  description: opts.description ?? prev.description,
                  type: opts.type ?? prev.type,
                }))
              }
              checkIsExpirationDate={checkIsExpirationDate}
              seatDetailData={seatDetailDataMemoized}
              imageData={
                imagePreviewUrl ||
                seatDetailDataMemoized?.imageLogos?.[0]?.imageData?.url ||
                null
              }
              maxGuest={limitGuest}
            />
          ) : (
            <TableLayout
              seatDetailData={seatDetailDataMemoized}
              eventLayoutId={formik.values.eventLayoutId}
              layoutEvent={layoutEvent}
              imageData={
                imagePreviewUrl ||
                seatDetailDataMemoized?.imageLogos?.[0]?.imageData?.url ||
                null
              }
            />
          )}
          {/* <EventLayoutPreview values={formik.values} /> */}
        </ContentGrid>
      )}
      <AlertComponent
        open={alertConfig.open}
        title={alertConfig.title}
        description={alertConfig.description}
        type={alertConfig.type}
        onClose={handleCloseAlert}
      />
    </PageRoot>
  );
}

export const PageRoot = styled.div`
  padding: 40px 0px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: #ffffff;
  min-height: 100vh;

  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
  /* @media (max-width: 820px) {
    padding: 24px 20px;
  } */
`;

const PageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #e5e7eb;
`;

const PageTitle = styled.h2`
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #000000;
`;

const PageSubtitle = styled.p`
  margin: 4px 0 0;
  font-size: 14px;
  color: #9ca3af;
`;

const ContentGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 16px;
  align-items: flex-start;
`;

const MOC_DATA_SEAT_DETAIL = {
  totalGuest: 600, // จำนวนแขกทั้งหมด
  capacityPerSeat: 10, // ความจุต่อโต๊ะ (ใช้คำนวณ totalTables หากไม่ส่งเอง)
  columns: 1, // จำนวนคอลัมน์ (ฝั่งซ้าย-ขวา)
  seatPerColumn: 10, // จำนวนโต๊ะต่อคอลัมน์ (เช่น 5 จะได้แถวละ 10 โต๊ะ)
};
