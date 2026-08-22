'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import LoadingState from './LoadingState';
import AlertComponent from './AlertComponent';

const PUBLIC_ROUTES = ['/login', '/register', '/events/search', '/package', '/dashboard', '/seating-layout', '/policies', '/account/forgot-password', '/subadmin/set-password', '/rsvp'];

// หน้าที่ไม่ต้องเช็ค token แต่จะถูก redirect ไปหน้าอื่น (เช่น หน้า / redirect ไป /login)
const REDIRECT_ROUTES = ['/'];

function shouldSkip(pathname) {
  if (!pathname) return false;
  
  // ถ้าเป็น redirect route ให้ skip การเช็ค token
  if (REDIRECT_ROUTES.includes(pathname)) {
    return true;
  }
  
  // เช็ค public routes
  return PUBLIC_ROUTES.some((route) => {
    // สำหรับ /package ให้อนุญาตเฉพาะหน้า list เท่านั้น (ไม่รวม sub-routes)
    if (route === '/package') {
      return pathname === route;
    }
    // สำหรับ routes อื่นๆ ให้อนุญาตทั้งหน้าและ sub-routes
    return pathname === route || pathname.startsWith(route + '/');
  });
}

export default function AuthGuard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [unauthorizedAlertOpen, setUnauthorizedAlertOpen] = useState(false);

  useEffect(() => {
    // Set mounted flag เพื่อให้แน่ใจว่า hydration เสร็จแล้ว
    setIsMounted(true);
  }, []);

  useEffect(() => {
    // Skip ถ้ายังไม่ mount (เพื่อหลีกเลี่ยง hydration mismatch)
    if (!isMounted) return;

    // Reset state เมื่อ pathname เปลี่ยน
    setIsChecking(true);
    setIsAuthorized(false);
    setUnauthorizedAlertOpen(false);

    function checkAuth() {
      try {
        const currentPath = pathname;

        // ถ้าเป็น public route ให้อนุญาตทันที
        if (shouldSkip(currentPath)) {
          setIsAuthorized(true);
          setIsChecking(false);
          return;
        }

        // ตรวจสอบ token
        const token =
          typeof window !== 'undefined'
            ? window.localStorage.getItem('token')
            : null;

        if (!token) {
          // ไม่มี token ให้แจ้งเตือนและเปลี่ยนหน้าไป login
          setUnauthorizedAlertOpen(true);
          setIsChecking(false);
          setIsAuthorized(false);
          return;
        }

        // มี token ให้อนุญาต
        setIsAuthorized(true);
        setIsChecking(false);
      } catch (err) {
        console.error('[auth-guard]', err);
        setIsChecking(false);
      }
    }

    // เรียก checkAuth ทันที
    checkAuth();

    // ฟังการเปลี่ยนแปลงของ token ใน localStorage
    const handleStorageChange = (event) => {
      if (event.key === 'token') {
        setIsChecking(true);
        setIsAuthorized(false);
        setUnauthorizedAlertOpen(false);
        checkAuth();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageChange);
      }
    };
  }, [pathname, router, isMounted]);

  const handleUnauthorizedClose = () => {
    setUnauthorizedAlertOpen(false);
    // เปลี่ยนหน้าไป login หลังผู้ใช้ปิด alert
    router.replace('/login');
  };

  // ถ้ายังไม่ mount หรือกำลังตรวจสอบ token ให้แสดง loading
  // เพื่อให้แน่ใจว่า server และ client render เหมือนกัน และไม่ flash หน้า
  if (!isMounted || isChecking) {
    return (
      <LoadingState
        message="กำลังตรวจสอบสิทธิ์..."
        fullscreen
        size="lg"
      />
    );
  }

  // ถ้าไม่ได้รับอนุญาต (เช่น ไม่มี token) และไม่ใช่ public route
  // ให้แสดง loading + alert แทนการ render children ทันที
  if (!isAuthorized && !shouldSkip(pathname)) {
    return (
      <>
        <LoadingState
          message="กำลังเปลี่ยนหน้า..."
          fullscreen
          size="lg"
        />
        <AlertComponent
          open={unauthorizedAlertOpen}
          title="ไม่มีสิทธิ์เข้าใช้งาน"
          description="กรุณาเข้าสู่ระบบใหม่อีกครั้ง"
          type="error"
          onClose={handleUnauthorizedClose}
        />
      </>
    );
  }

  // อนุญาตให้ render children
  return <>{children}</>;
}
