"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import PackageCard from "@/components/package/PackageCard";
import AlertComponent from "@/components/AlertComponent";
import { createPaymentIntent } from "@/services/api/module/payments";
import { useAdmin } from "@/hooks/useAdmin";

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
 * เช็คว่า token หมดอายุหรือไม่
 */
function isTokenExpired(token) {
  try {
    const decoded = decodeToken(token);
    if (!decoded || !decoded.exp) {
      return true; // ถ้าไม่มี exp field ถือว่าหมดอายุ
    }
    // exp เป็น Unix timestamp (วินาที) ต้องแปลงเป็น milliseconds
    const expirationTime = decoded.exp * 1000;
    const currentTime = Date.now();
    return currentTime >= expirationTime;
  } catch (error) {
    return true; // ถ้า decode ไม่ได้ ถือว่าหมดอายุ
  }
}

export default function PackageList({ packagesData, activeTab = "individual" }) {
  const [processingId, setProcessingId] = useState(null);
  const [authAlertOpen, setAuthAlertOpen] = useState(false);
  const [expiredTokenAlertOpen, setExpiredTokenAlertOpen] = useState(false);
  const [errorAlertOpen, setErrorAlertOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubAdmin, setIsSubAdmin] = useState(false);
  const { admin, fetchAdmin } = useAdmin();

  const router = useRouter();

  useEffect(() => {
    fetchAdmin();
    
    // ตรวจสอบ role จาก token
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    if (token) {
      const decoded = decodeToken(token);
      const userRole = decoded?.role;
      setIsSubAdmin(userRole === "subadmin" || userRole === "subAdmin");
    }
  }, [fetchAdmin]);

  const handleSelectPackage = useCallback(
    async (pkg) => {
      if (!pkg?.id) {
        setErrorMessage("ไม่พบรหัสแพ็กเกจ");
        setErrorAlertOpen(true);
        return;
      }

      // ตรวจสอบสิทธิ์ก่อนเลือกแพ็กเกจ
      const token =
        typeof window !== "undefined"
          ? window.localStorage.getItem("token")
          : null;

      // กรณีไม่มี token
      if (!token) {
        setAuthAlertOpen(true);
        return;
      }

      // กรณีมี token แต่หมดอายุ
      if (isTokenExpired(token)) {
        setExpiredTokenAlertOpen(true);
        return;
      }

      setProcessingId(pkg.id);

      try {
        const priceValue = Number(pkg.price);
        if (!Number.isFinite(priceValue)) {
          throw new Error("ราคาแพ็กเกจไม่ถูกต้อง");
        }

        if (priceValue === 0) {
          router.push("/package/success");
          return;
        }

        const payload = {
          packageId: pkg.id,
        };

        const response = await createPaymentIntent(payload);
        const data = response?.data ?? response ?? {};
        const clientSecret = data.clientSecret || data.client_secret;
        const paymentIntentId =
          data.paymentIntentId || data.payment_intent_id || data.id;

        if (!clientSecret || !paymentIntentId) {
          throw new Error("ไม่สามารถสร้าง PaymentIntent ได้");
        }

        const search = new URLSearchParams({
          paymentIntentId,
          clientSecret,
          packageId: pkg.id,
        }).toString();

        router.push(`/package/checkout?${search}`);
      } catch (error) {
        console.error("handleSelectPackage error", error);
        setErrorMessage(error?.message || "ไม่สามารถเริ่มการชำระเงินได้");
        setErrorAlertOpen(true);
      } finally {
        setProcessingId(null);
      }
    },
    [router]
  );

  // const AdminPurchasesData = admin?.adminPurchases;
  const adminPurchases = admin?.adminPurchases || [];
  const checkIsBigPackage = admin?.adminPurchases?.[0]?.package.isBigPackage;

  // แยกตาม tab: สำหรับบุคคล = isBigPackage ไม่ใช่ true, สำหรับผู้จัดงาน = isBigPackage === true
  // เรียง packages ตาม indexItem จากน้อยไปมาก
  const sortedPackages = useMemo(() => {
    const byVisibility = packagesData.map((item) => item);
    const byTab =
      activeTab === "organizer"
        ? byVisibility.filter((item) => item.isBigPackage === true)
        : byVisibility.filter((item) => item.isBigPackage !== true);

    return [...byTab].sort((a, b) => {
      const indexA = a.indexItem?.toString().trim() || "";
      const indexB = b.indexItem?.toString().trim() || "";
      
      // ถ้าไม่มี indexItem ให้ไปไว้ท้ายสุด
      if (!indexA && !indexB) return 0;
      if (!indexA) return 1;
      if (!indexB) return -1;
      
      // พยายามแปลงเป็น number ถ้าเป็นตัวเลข
      const numA = Number(indexA);
      const numB = Number(indexB);
      
      // ถ้าทั้งคู่เป็นตัวเลขให้ sort เป็น number
      if (!isNaN(numA) && !isNaN(numB)) {
        return numA - numB;
      }
      
      // ถ้าไม่ใช่ตัวเลขให้ sort เป็น string
      return indexA.localeCompare(indexB, undefined, { numeric: true, sensitivity: 'base' });
    });
  }, [packagesData, activeTab]);

  const handleAuthAlertClose = useCallback(() => {
    setAuthAlertOpen(false);
    router.push("/login");
  }, [router]);

  const handleExpiredTokenAlertClose = useCallback(() => {
    setExpiredTokenAlertOpen(false);
    router.push("/login");
  }, [router]);

  const handleErrorAlertClose = useCallback(() => {
    setErrorAlertOpen(false);
    setErrorMessage("");
  }, []);



  return (
    <>
      {sortedPackages.map((item) => (
        <PackageCard
          key={item.id || item.name}
          packageData={item}
          onSelect={handleSelectPackage}
          loading={processingId === item.id}
          packageId={item.id}
          isSubAdmin={isSubAdmin}
          adminPurchases={adminPurchases}
          checkIsBigPackage={checkIsBigPackage}
        />
      ))}

      <AlertComponent
        open={authAlertOpen}
        title="กรุณาเข้าสู่ระบบก่อนเลือกแพ็กเกจ"
        description="คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถเลือกแพ็กเกจได้"
        type="info"
        onClose={handleAuthAlertClose}
      />
      <AlertComponent
        open={expiredTokenAlertOpen}
        title="เซสชันหมดอายุ"
        description="เซสชันของคุณหมดอายุแล้ว กรุณาเข้าสู่ระบบอีกครั้ง"
        type="info"
        onClose={handleExpiredTokenAlertClose}
      />
      <AlertComponent
        open={errorAlertOpen}
        title="เกิดข้อผิดพลาด"
        description={errorMessage}
        type="error"
        onClose={handleErrorAlertClose}
      />
    </>
  );
}
