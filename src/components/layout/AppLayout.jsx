'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import DashboardLayout from './DashboardLayout';
import AlertComponent from '@/components/AlertComponent';
import { subscribeAlert, resetAlertFlag } from '@/utils/alertManager';

const PUBLIC_ROUTES = [
  '/login',
  '/register',
  '/invite/set-password',
  '/subadmin/set-password',
  '/account/forgot-password',
];

export default function AppLayout({ children }) {
  const pathname = usePathname();
  const isPublicRoute = PUBLIC_ROUTES.some(route => pathname?.startsWith(route));
  // Check if route matches /events/[id] pattern (e.g., /events/123)
  const isEventDetailPage = pathname?.match(/^\/events\/[^\/]+$/);
  // Check if route matches /events/search/[id] pattern (e.g., /events/search/123)
  const isEventSearchPage = pathname?.match(/^\/events\/search\/[^\/]+$/);
  // หน้า RSVP ไม่แสดง header/footer
  const isRsvpPage = pathname?.match(/^\/rsvp\/[^\/]+$/);
  const [alertState, setAlertState] = useState({
    open: false,
    title: '',
    description: '',
    type: 'info',
    onConfirm: () => {},
    onClose: () => {},
    confirmButtonLabel: 'ยืนยัน',
    cancelButtonLabel: 'ยกเลิก',
  });

  useEffect(() => {
    // Subscribe กับ alert manager
    const unsubscribe = subscribeAlert((newState) => {
      setAlertState((prev) => ({ ...prev, ...newState }));
    });

    // Reset flag เมื่อเปลี่ยนหน้า (เช่น ไปหน้า login)
    return () => {
      unsubscribe();
      resetAlertFlag();
    };
  }, []);

  // Reset flag เมื่อเปลี่ยนหน้าไป login
  useEffect(() => {
    if (isPublicRoute) {
      resetAlertFlag();
    }
  }, [isPublicRoute]);

  if (isPublicRoute || isEventDetailPage || isEventSearchPage || isRsvpPage) {
    return (
      <>
        {children}
        <AlertComponent
          open={alertState.open}
          title={alertState.title}
          description={alertState.description}
          type={alertState.type}
          onConfirm={alertState.onConfirm}
          onClose={alertState.onClose}
          confirmButtonLabel={alertState.confirmButtonLabel}
          cancelButtonLabel={alertState.cancelButtonLabel}
        />
      </>
    );
  }

  return (
    <>
      <DashboardLayout>{children}</DashboardLayout>
      <AlertComponent
        open={alertState.open}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
        onConfirm={alertState.onConfirm}
        onClose={alertState.onClose}
        confirmButtonLabel={alertState.confirmButtonLabel}
        cancelButtonLabel={alertState.cancelButtonLabel}
      />
    </>
  );
}

