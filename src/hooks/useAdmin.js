"use client";

import { useState, useCallback } from "react";
import { getAdminMe } from "@/services/api/module/admin";
import { getSubAdminMe } from "@/services/api/module/subAdmin";

function decodeTokenRole(token) {
  try {
    const payload = token?.split(".")?.[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(normalized)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload)?.role ?? null;
  } catch (_error) {
    return null;
  }
}

/**
 * Hook สำหรับจัดการข้อมูลผู้ดูแล (Admin หรือ SubAdmin) ใช้ซ้ำได้หลายจุด
 */
export function useAdmin() {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchAdmin = useCallback(async () => {
    if (typeof window === "undefined") {
      return null;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setAdmin(null);
      return null;
    }

    setIsLoading(true);
    try {
      const role = decodeTokenRole(token);
      const isSubAdminRole = role === "subadmin" || role === "subAdmin";

      if (isSubAdminRole) {
        // สำคัญ: ถ้า token เป็น subadmin ต้องเรียก endpoint subadmin เท่านั้น
        const subAdminData = await getSubAdminMe();
        setAdmin(subAdminData);
        return subAdminData;
      }

      // สำหรับ role อื่น เรียก admin ก่อน แล้ว fallback ไป subadmin เฉพาะกรณีหา admin ไม่เจอ
      try {
        const adminData = await getAdminMe();
        setAdmin(adminData);
        return adminData;
      } catch (adminError) {
        if (
          adminError?.response?.status === 404 ||
          adminError?.message?.includes("ไม่พบ Admin")
        ) {
          const subAdminData = await getSubAdminMe();
          setAdmin(subAdminData);
          return subAdminData;
        }
        throw adminError;
      }
    } catch (error) {
      // จัดการกรณี token หมดอายุ (interceptor จะจัดการ redirect ให้)
      if (error?.response?.status === 401) {
        setAdmin(null);
        return null;
      }

      setAdmin(null);

      if (process.env.NODE_ENV === "development") {
        console.warn("[useAdmin] fetchAdmin failed:", error);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearAdmin = useCallback(() => setAdmin(null), []);

  return {
    admin,
    isLoading,
    fetchAdmin,
    setAdmin,
    clearAdmin,
  };
}

