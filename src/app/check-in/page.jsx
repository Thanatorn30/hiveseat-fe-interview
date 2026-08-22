"use client";

import React, { useEffect, useState, useMemo } from "react";
import styled from "styled-components";
import QrScannerCard from "@/components/checkin/QrScannerCard";
import ManualSearchCard from "@/components/checkin/ManualSearchCard";
import GuestCheckedInCard from "@/components/checkin/GuestCheckedInCard";
import GuestListComponent from "@/components/guest/GuestListComponent";
import AlertComponent from "@/components/AlertComponent";
import { useGuestPool } from "@/hooks/useGuestPool";
import { getEvent } from "@/services/api/module/event";
import { updateGuestList } from "@/services/api/module/guestList";
import { logger } from "@/utils/logger";

export default function CheckInPage() {
  const [eventId, setEventId] = useState("");
  const [localGuests, setLocalGuests] = useState([]);
  const [alertModal, setAlertModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  const fetchEvent = async () => {
    try {
      const response = await getEvent();
      if (response) {
        const eventData = Array.isArray(response.data)
          ? response.data[0] || {}
          : response.data || response;
        if (eventData.id) {
          setEventId(eventData.id);
        }
      }
    } catch (error) {
      logger.error(error, "Error fetching event");
    }
  };

  const { guests, handleFetchGuestList } = useGuestPool(eventId);

  // อัปเดต localGuests เมื่อ guests เปลี่ยน แต่รักษาลำดับเดิมเสมอ
  useEffect(() => {
    if (guests && guests.length > 0) {
      setLocalGuests((prevGuests) => {
        // ถ้ายังไม่มี prevGuests ให้ใช้ guests
        if (!prevGuests || prevGuests.length === 0) {
          return guests;
        }

        // สร้าง map ของ guests ใหม่เพื่อหา guest ที่อัปเดต
        const guestsMap = new Map(guests.map((g) => [g.id, g]));

        // สร้าง map ของ prevGuests เพื่อตรวจสอบว่า guest ไหนมีอยู่แล้ว
        const prevGuestsMap = new Map(prevGuests.map((g) => [g.id, g]));

        // Merge โดยรักษาลำดับเดิมจาก prevGuests เป็นหลัก
        // อัปเดตเฉพาะข้อมูลที่เปลี่ยนแปลง แต่รักษาลำดับเดิมเสมอ
        const merged = prevGuests.map((prevGuest) => {
          const updatedGuest = guestsMap.get(prevGuest.id);
          if (updatedGuest) {
            // Merge ข้อมูลใหม่เข้ากับข้อมูลเดิม
            // แต่รักษา checkInStatus จาก localGuests ถ้ามีการ update แล้ว
            return {
              ...updatedGuest,
              // ถ้าใน localGuests มี checkInStatus ที่อัปเดตแล้ว (confirmed) ให้ใช้ค่านั้น
              // ไม่งั้นใช้จาก updatedGuest
              checkInStatus:
                prevGuest.checkInStatus === "confirmed"
                  ? prevGuest.checkInStatus
                  : updatedGuest.checkInStatus || prevGuest.checkInStatus,
            };
          }
          // ถ้า guest หายไปจาก guests ใหม่ แต่ยังอยู่ใน localGuests ให้เก็บไว้
          return prevGuest;
        });

        // เพิ่ม guests ใหม่ที่ไม่มีใน prevGuests ไปท้ายสุด
        guests.forEach((g) => {
          if (!prevGuestsMap.has(g.id)) {
            merged.push(g);
          }
        });

        return merged;
      });
    } else if (guests && guests.length === 0 && localGuests.length > 0) {
      // ถ้า guests เป็น array ว่าง แต่ localGuests ยังมีข้อมูล ให้เก็บไว้
      // (กรณีที่อาจจะ fetch ผิดพลาด)
      setLocalGuests((prevGuests) => prevGuests);
    }
  }, [guests]);

  useEffect(() => {
    fetchEvent();
  }, []);

  useEffect(() => {
    if (eventId) {
      handleFetchGuestList(eventId);
    }
  }, [eventId, handleFetchGuestList]);


  const filteredGuests = useMemo(() => {
    return localGuests.filter((item) => item.assignedStatus === true);
  }, [localGuests]);

  // คำนวณ check-in progress
  const checkInProgress = useMemo(() => {
    const guestsList = localGuests.length > 0 ? localGuests : guests;
    const totalGuests = filteredGuests.length;
    const checkedInGuests = guestsList.filter(
      (g) =>
        g.checkInStatus === "confirmed" ||
        g.checkInStatus === "checked_in" ||
        g.checkInStatus === "checked-in"
    ).length;
    const percentage =
      totalGuests > 0 ? (checkedInGuests / totalGuests) * 100 : 0;

    return {
      checkedIn: checkedInGuests,
      total: totalGuests,
      percentage: Math.round(percentage),
    };
  }, [localGuests, guests]);

  const handleCheckIn = async (guestId) => {
    // หา guest จาก localGuests list
    const guest = localGuests.find((g) => g.id === guestId);
    if (!guest) {
      setAlertModal({
        open: true,
        title: "ไม่พบข้อมูลแขก",
        description: "ไม่สามารถพบข้อมูลแขกที่ต้องการ Check-in",
        type: "error",
      });
      return;
    }

    // ตรวจสอบว่า guest check-in ไปแล้วหรือยัง
    if (
      guest.checkInStatus === "confirmed" ||
      guest.checkInStatus === "checked_in" ||
      guest.checkInStatus === "checked-in"
    ) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "แขกนี้ได้ทำ Check-in เรียบร้อยแล้ว",
        type: "info",
      });
      return;
    }

    // เก็บ checkInStatus เดิมไว้สำหรับ rollback (เก็บก่อน optimistic update)
    const originalCheckInStatus = guest.checkInStatus || "pending";

    try {
      // สร้าง payload สำหรับ update เฉพาะ checkInStatus เท่านั้น
      const payload = {
        id: guestId,
        checkInStatus: "confirmed",
      };

      // Update local state ก่อน (optimistic update) เพื่อให้ item อยู่ตำแหน่งเดิม
      setLocalGuests((prevGuests) =>
        prevGuests.map((g) =>
          g.id === guestId ? { ...g, checkInStatus: "confirmed" } : g
        )
      );

      // เรียก updateGuestList โดยตรงเพื่อ update เฉพาะ checkInStatus
      const response = await updateGuestList(payload);

      if (response && response.message === "success") {
        // ไม่ต้อง refresh ทั้งหมด เพื่อให้ item อยู่ตำแหน่งเดิม
        setAlertModal({
          open: true,
          title: "Check-in สำเร็จ",
          description: "ทำ Check-in สำเร็จแล้ว",
          type: "success",
        });
      } else {
        // Rollback ถ้า update ไม่สำเร็จ
        setLocalGuests((prevGuests) =>
          prevGuests.map((g) =>
            g.id === guestId
              ? { ...g, checkInStatus: originalCheckInStatus }
              : g
          )
        );
        setAlertModal({
          open: true,
          title: "Check-in ไม่สำเร็จ",
          description: response?.message || "ไม่สามารถทำ Check-in ได้",
          type: "error",
        });
      }
    } catch (error) {
      logger.error(error, "Error checking in guest");
      // Rollback ถ้าเกิด error
      setLocalGuests((prevGuests) =>
        prevGuests.map((g) =>
          g.id === guestId ? { ...g, checkInStatus: originalCheckInStatus } : g
        )
      );
      setAlertModal({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: error?.message || "เกิดข้อผิดพลาดในการทำ Check-in",
        type: "error",
      });
    }
  };

  const handleCloseAlert = () => {
    setAlertModal({
      open: false,
      title: "",
      description: "",
      type: "info",
    });
  };
  return (
    <PageRoot>
      <HeaderBlock>
        <div>
          <Title>Guest Check-in</Title>
          <Subtitle>ระบบตรวจสอบการเข้างานของแขก</Subtitle>
        </div>
      </HeaderBlock>

      <ContentColumn>
        {/* Progress Bar */}
        <ProgressCard>
          <ProgressHeader>
            <ProgressTitle>ความคืบหน้าการ Check-in</ProgressTitle>
            <ProgressText>
              {checkInProgress.checkedIn} / {checkInProgress.total} คน (
              {checkInProgress.percentage}%)
            </ProgressText>
          </ProgressHeader>
          <ProgressBarContainer>
            <ProgressBarFill $percentage={checkInProgress.percentage} />
          </ProgressBarContainer>
        </ProgressCard>

        {/* <ManualSearchCard /> */}
        {/* <Grid $columns={2}>
          <QrScannerCard />
          <GuestCheckedInCard />
        </Grid> */}
        <GuestListComponent
          guestData={filteredGuests}
          showToolbar={false}
          showCheckInColumn={true}
          showCheckbox={false}
          onCheckIn={handleCheckIn}
          showGroupFilter={false}
          showExportButton={true}
          title={"รายชื่อทั้งหมด"}
          subtitle={"ค้นหาชื่อได้ที่ช่องค้นหา"}
          eventId={eventId}
        />
      </ContentColumn>

      <AlertComponent
        open={alertModal.open}
        onClose={handleCloseAlert}
        title={alertModal.title}
        description={alertModal.description}
        type={alertModal.type}
      />
    </PageRoot>
  );
}

const PageRoot = styled.div`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: #ffffff;
  min-height: calc(100vh - 56px);
`;

const HeaderBlock = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  font-size: 12px;
  color: #6b7280;
`;

const ContentColumn = styled.div`
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const ProgressCard = styled.div`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ProgressHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ProgressTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
`;

const ProgressText = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #2563eb;
`;

const ProgressBarContainer = styled.div`
  width: 100%;
  height: 12px;
  background: #f3f4f6;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
`;

const ProgressBarFill = styled.div`
  height: 100%;
  width: ${(props) => props.$percentage || 0}%;
  background: linear-gradient(90deg, #2563eb 0%, #3b82f6 100%);
  border-radius: 6px;
  transition: width 0.3s ease;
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
