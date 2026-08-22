"use client";
import CardEventDetail from "@/components/CardEventDetail";
import CardEventEmptyState from "@/components/CardEventEmptyState";
import CombinedConsentModal from "@/components/common/CombinedConsentModal";
import LoadingState from "@/components/LoadingState";
import OverviewStats from "@/components/OverviewStats";
import AlertComponent from "@/components/AlertComponent";
import { useAdmin } from "@/hooks/useAdmin";
import { getEvent } from "@/services/api/module/event";
import { getQuotaSlots } from "@/services/api/module/qoutaSlot";
import { getSubAdminMe } from "@/services/api/module/subAdmin";
import { logger } from "@/utils/logger";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import CookieConsent from "react-cookie-consent";
import styled from "styled-components";
import { useRouter } from "next/navigation";

/**
 * Decode JWT token เพื่อดู role
 */
function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

/**
 * Format วันที่เป็นภาษาไทย
 */
function formatThaiDate(dateString) {
  try {
    const date = new Date(dateString);
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString("th-TH", options);
  } catch (error) {
    logger.error(error, "Error formatting date");
    return dateString;
  }
}

function normalizeQuotaSlots(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
}

export default function Home() {
  const [eventData, setEventData] = useState([]);
  const [isEventLoading, setIsEventLoading] = useState(true);
  const [quotaSlots, setQuotaSlots] = useState([]);
  const [isQuotaLoading, setIsQuotaLoading] = useState(false);
  const [quotaSlotsError, setQuotaSlotsError] = useState("");
  const [openPdpaModal, setOpenPdpaModal] = useState(false);
  const [expirationAlertOpen, setExpirationAlertOpen] = useState(false);
  const [expirationDate, setExpirationDate] = useState(null);
  const [isExpired, setIsExpired] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const { admin, isLoading, fetchAdmin, setAdmin } = useAdmin();
  const router = useRouter();

  const fetchEvent = async () => {
    setIsEventLoading(true);
    try {
      const response = await getEvent();

      if (Array.isArray(response)) {
        setEventData(response);
        return;
      }

      if (response?.message === "success" && Array.isArray(response?.data)) {
        setEventData(response.data);
        return;
      }

      if (response?.message) {
        logger.warn("fetchEvent message:", response.message);
      }

      // ถ้าไม่มีข้อมูล ให้ตั้งค่าเป็น array ว่าง
      setEventData([]);
    } catch (error) {
      // สำหรับ public route ไม่ต้องแสดง alert เมื่อไม่มี token หรือ API error
      // แค่ตั้งค่าเป็น array ว่าง
      logger.warn("fetchEvent error:", error?.message || "ไม่สามารถดึงข้อมูลกิจกรรมได้");
      setEventData([]);
    } finally {
      setIsEventLoading(false);
    }
  };

  const fetchQuotaSlots = useCallback(async () => {
    setIsQuotaLoading(true);
    setQuotaSlotsError("");
    try {
      const response = await getQuotaSlots();
      const slots = normalizeQuotaSlots(response);
      setQuotaSlots(slots);
    } catch (error) {
      logger.warn("fetchQuotaSlots error:", error?.message || "โหลดโควตาไม่สำเร็จ");
      setQuotaSlots([]);
      setQuotaSlotsError(error?.message || "ไม่สามารถโหลดข้อมูลโควตาได้");
    } finally {
      setIsQuotaLoading(false);
    }
  }, []);

  // Set mounted flag เพื่อให้แน่ใจว่า component mount บน client-side แล้ว
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Skip ถ้ายังไม่ mount (เพื่อหลีกเลี่ยง hydration mismatch)
    if (!isMounted) return;

    // เช็ค token ก่อนเรียก API
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;
    setHasToken(!!token);

    if (token) {
      fetchEvent();
      fetchQuotaSlots();

      // Decode token เพื่อดู role
      const decoded = decodeToken(token);
      const userRole = decoded?.role;

      // ถ้า role เป็น subadmin ให้เรียก getSubAdminMe() แทน fetchAdmin()
      if (userRole === "subadmin" || userRole === "subAdmin") {
        getSubAdminMe()
          .then((subAdminData) => {
            if (subAdminData?.data) {
              setAdmin(subAdminData.data);
            } else {
              setAdmin(subAdminData);
            }
          })
          .catch((error) => {
            logger.error(error, "Failed to fetch subadmin data");
          });
      } else {
        // ถ้าไม่ใช่ subadmin ให้เรียก fetchAdmin() ตามปกติ
        fetchAdmin();
      }
    } else {
      // ถ้าไม่มี token ให้ตั้งค่า loading เป็น false
      setIsEventLoading(false);
      setQuotaSlots([]);
      setQuotaSlotsError("");
      setIsQuotaLoading(false);
    }
  }, [fetchAdmin, fetchQuotaSlots, setAdmin, isMounted]);

  const eventQuota = admin?.adminPurchases?.[0]?.package?.eventQuota;
  const maxGuestData = admin?.adminPurchases?.[0]?.package?.maxGuest;
  const hasEvent = Array.isArray(eventData) && eventData.length > 0;

  // เช็ค expirationDate เมื่อ admin data โหลดเสร็จ
  useEffect(() => {
    // Skip ถ้ายังไม่ mount หรือยัง loading
    if (!isMounted || isLoading) return;

    if (!admin?.adminPurchases || !Array.isArray(admin.adminPurchases)) {
      return;
    }

    // หา adminPurchase ที่มี expirationDate
    const purchaseWithExpiration = admin.adminPurchases.find(
      (purchase) => purchase?.expirationDate || purchase?.expiresAt
    );

    if (purchaseWithExpiration) {
      const expirationDateStr =
        purchaseWithExpiration.expirationDate ||
        purchaseWithExpiration.expiresAt;

      if (expirationDateStr) {
        try {
          const expirationDateObj = new Date(expirationDateStr);
          const currentDate = new Date();
          // ตั้งเวลาเป็น 00:00:00 เพื่อเปรียบเทียบแค่วันที่
          expirationDateObj.setHours(0, 0, 0, 0);
          currentDate.setHours(0, 0, 0, 0);

          const daysUntilExpiration =
            (expirationDateObj.getTime() - currentDate.getTime()) /
            (1000 * 60 * 60 * 24);

          // เช็คว่าหมดอายุหรือไม่ (วันที่ปัจจุบัน >= expirationDate)
          const expired = currentDate >= expirationDateObj;
          setIsExpired(expired);

          // แสดง alert ถ้าหมดอายุ หรือเหลือเวลา <= 14 วัน
          if (expired || daysUntilExpiration <= 14) {
            setExpirationDate(expirationDateStr);
            setExpirationAlertOpen(true);
          }
        } catch (error) {
          logger.error(error, "Error parsing expiration date");
        }
      }
    }
  }, [admin, isMounted, isLoading]);

  const handleExpirationAlertClose = () => {
    setExpirationAlertOpen(false);
  };

  const handleGoToPackage = () => {
    setExpirationAlertOpen(false);
    router.push("/package");
  };

  const checkMegaEvent = process.env.NEXT_PUBLIC_STRIPE_PACKAGE_MEGA;
  const checkAdminStripePriceId = admin?.adminPurchases?.[0]?.package?.stripePriceId || null;

  return (
    <PageRoot>
      <PageHeader>
        <HeaderContent>
          <HeaderTitle>แดชบอร์ดรวมอีเวนท์</HeaderTitle>
          <HeaderDescription>จัดการอีเวนท์และตำแหน่งที่นั่ง</HeaderDescription>
        </HeaderContent>
      </PageHeader>
      {isEventLoading || isLoading ? (
        <LoadingState fullscreen message="กำลังโหลดข้อมูล..." />
      ) : (
        <>
          <StatsSection>
            <OverviewStats
              eventData={eventData}
              admin={admin}
              eventQuotaData={eventQuota}
              maxGuestData={maxGuestData}
              isToken={hasToken}
              isBigPackage={admin?.isBigPackage}
            />
          </StatsSection>
          <ContentSection>
            {hasEvent ? (
              <CardEventDetail
                admin={admin}
                eventData={eventData}
                maxGuestData={maxGuestData}
                eventQuota={eventQuota}
                adminPurchases={admin?.adminPurchases || []}
                quotaSlots={quotaSlots}
                isQuotaLoading={isQuotaLoading}
                quotaSlotsError={quotaSlotsError}
              />
            ) : (
              <CardEventEmptyState
                admin={admin}
                quotaSlots={quotaSlots}
                isQuotaLoading={isQuotaLoading}
                quotaSlotsError={quotaSlotsError}
                hasToken={hasToken}
              />
            )}
          </ContentSection>
        </>
      )}
      {/* <LoadingState
        isLoading={isLoading}
        message="Loading..."
      /> */}
      {!isLoading && (
        <CombinedConsentModal
          adminId={admin?.id}
          open={Boolean(admin) && !admin.isAcceptPdpa}
          onClose={() => setOpenPdpaModal(false)}
          onSuccess={async () => {
            // Fetch admin ใหม่หลังจาก update สำเร็จ
            await fetchAdmin();
          }}
        />
      )}

      <AlertComponent
        open={expirationAlertOpen && admin?.role !== "subadmin" && checkAdminStripePriceId === checkMegaEvent}
        title="แจ้งเตือนการต่ออายุแพ็กเกจ"
        description={
          isExpired
            ? "แพ็คเกจนี้หมดอายุ กรุณาต่ออายุการใช้งาน"
            : expirationDate
              ? `แพ็กเกจของคุณจะหมดอายุในวันที่ ${formatThaiDate(
                expirationDate
              )} กรุณาต่ออายุการใช้งานก่อนวันดังกล่าว`
              : "แพ็กเกจของคุณใกล้หมดอายุ กรุณาต่ออายุการใช้งาน"
        }
        type="confirm"
        onClose={handleExpirationAlertClose}
        onConfirm={handleGoToPackage}
        confirmButtonLabel="ต่ออายุแพ็กเกจ"
        cancelButtonLabel="ปิด"
      />
    </PageRoot>
  );
}
const CardLayout = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

const CardContainer = styled.div`
  width: 100%;
  background: #ffffff;
  border-radius: 18px;
  border: 2px dashed rgba(148, 163, 184, 0.25);
  padding: 18px 18px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  font-size: 32px;
  font-weight: 500;
  color: rgba(148, 163, 184, 0.25);
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 200px;

  @media (max-width: 768px) {
    padding: 16px;
    font-size: 24px;
    min-height: 160px;
    border-radius: 14px;
  }

  &:hover {
    background: #f6f6f6;
  }

  @media (hover: none) {
    &:active {
      background: #f6f6f6;
    }
  }
`;

const PageRoot = styled.div`
padding: 40px 0px;
  height: auto;
  overflow: auto;
  border-radius: 14px;
  gap: 16px;
  display: flex;
  flex-direction: column;
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
  /* @media (max-width: 768px) {
    padding: 24px 20px;
  } */
`;

const PageHeader = styled.div`
 
  display: flex;
  align-items: center;
  justify-content: space-between;

 
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const HeaderTitle = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const HeaderDescription = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;
`;

const NewEventButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.35);
  text-decoration: none;
`;

const ButtonIcon = styled.span`
  font-size: 16px;
  line-height: 1;
`;

const StatsSection = styled.section`
  padding: 0px;

  @media (max-width: 768px) {
    padding: 0px;
  }
`;

const ContentSection = styled.section`
  padding: 0px;
`;
