"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import AlertComponent from "@/components/AlertComponent";
import AppInput from "@/components/formComponent/AppInput";
import {
  getInviteGuestById,
  updateGuestFromInvite,
} from "@/services/api/module/inviteGuest";
import {
  PageRoot,
  Card,
  Ornament,
  HeaderNote,
  Title,
  Subtitle,
  EventTitle,
  SectionDivider,
  InfoSection,
  InfoRow,
  InfoIcon,
  InfoContent,
  InfoTitle,
  InfoSubtitle,
  RsvpSection,
  RsvpNote,
  Form,
  SubmitButton,
  SubmitButtonOutline,
  SubmitSuccess,
  SubmitCancel,
  HeaderGroup,
  SubHeaderGroup,
  InfoExp
} from "./page.styles";
import FooterUser from "@/components/layout/FooterUser";

export default function RsvpPage() {
  const params = useParams();
  const id = params?.id ?? null;
  const [guestCount, setGuestCount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [responseType, setResponseType] = useState(""); // "accept" | "decline" | ""
  const [inviteData, setInviteData] = useState(null);
  const [isLoadingInvite, setIsLoadingInvite] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  const fetchInvite = useCallback(async () => {
    if (!id) return;
    setIsLoadingInvite(true);
    try {
      const response = await getInviteGuestById(id);
      const normalized = response?.data ?? response ?? null;
      setInviteData(normalized);
    } catch (err) {
      setAlertState((prev) => ({
        ...prev,
        open: true,
        title: err?.message,
        description: "กรุณาติดต่อเจ้าของงานอีกครั้ง",
        type: "error",
      }));
    } finally {
      setIsLoadingInvite(false);
    }
  }, [id]);

  useEffect(() => {
    fetchInvite();
  }, [fetchInvite]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!responseType) {
      setAlertState({
        open: true,
        title: "กรุณาเลือกการตอบรับ",
        description: "กรุณาเลือกว่า \"ตอบรับคำเชิญ\" หรือ \"ไม่สะดวกร่วมงาน\" ก่อนส่งคำตอบ",
        type: "error",
      });
      return;
    }
    // ถ้าตอบรับคำเชิญ ต้องกรอกจำนวนผู้เข้าร่วมเสมอ
    if (responseType === "accept" && guestCount.trim() === "") {
      setAlertState({
        open: true,
        title: "กรุณากรอกจำนวนผู้เข้าร่วม",
        description: "กรอกจำนวนผู้ที่จะเข้าร่วมงานโดยนับรวมตัวท่าน",
        type: "error",
      });
      return;
    }

    const count = guestCount.trim() === "" ? null : Number(guestCount);
    // validate จำนวนคนเฉพาะกรณี "ตอบรับคำเชิญ" เท่านั้น
    if (
      responseType === "accept" &&
      count !== null &&
      (Number.isNaN(count) || count < 0)
    ) {
      setAlertState({
        open: true,
        title: "กรุณากรอกข้อมูลให้ถูกต้อง",
        description: "จำนวนคนต้องเป็นตัวเลขที่มากกว่าหรือเท่ากับ 0",
        type: "error",
      });
      return;
    }
    if (!inviteData || !inviteData.linkExp) {
      setAlertState({
        open: true,
        title: "ไม่พบข้อมูลคำเชิญ",
        description:
          "ไม่สามารถบันทึกคำตอบได้ เนื่องจากข้อมูลคำเชิญไม่ครบถ้วน",
        type: "error",
      });
      return;
    }
    const expDate = new Date(inviteData.linkExp);
    if (!Number.isNaN(expDate.getTime()) && new Date() >= expDate) {
      setAlertState({
        open: true,
        title: "หมดเวลาส่งคำตอบ",
        description: "ลิงก์ตอบรับคำเชิญหมดอายุแล้ว ไม่สามารถส่งคำตอบได้",
        type: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // แปลง responseType เป็นค่าที่ backend ต้องการ
      // ตอบรับคำเชิญ -> "confirmed", ไม่สะดวกร่วมงาน -> "cancelled"
      const isConfirmInvite =
        responseType === "accept" ? "confirmed" : "cancelled";
      const safeCount =
        count === null || Number.isNaN(count)
          ? responseType === "accept"
            ? 1
            : 0
          : count;

      const payload = {
        id, // invite id จาก URL
        linkExp: inviteData.linkExp,
        isConfirmInvite,
        count: safeCount,
      };

      await updateGuestFromInvite(payload);

      setAlertState({
        open: true,
        title: "บันทึกคำตอบเรียบร้อย",
        description: isConfirmInvite === "confirmed"
          ? `คุณตอบรับที่จะเข้าร่วมงานจำนวน ${safeCount} คน`
          : "ระบบบันทึกว่าไม่สะดวกร่วมงานแล้ว",
        type: "success",
      });
      setGuestCount("");
    } catch (err) {
      setAlertState({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: err?.message || "ไม่สามารถตอบรับคำเชิญได้",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const guestName = inviteData?.guest?.guestName ?? "";
  const eventName = inviteData?.event?.eventName ?? "";
  const rawEventDate = inviteData?.event?.eventDate ?? "";
  const eventLocation = inviteData?.event?.location ?? "";
  const eventExp = inviteData?.linkExp ?? "";
  const guestId = inviteData?.guestId ?? "";

  const isConfirmInvite = inviteData?.guest?.isConfirmInvite ?? "";
  const hasResponded =
    isConfirmInvite !== "" && isConfirmInvite !== null && isConfirmInvite !== "pending";

  let eventDate = "";
  if (rawEventDate) {
    try {
      const d = new Date(rawEventDate);
      if (!Number.isNaN(d.getTime())) {
        eventDate = d.toLocaleDateString("th-TH", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
      }
    } catch {
      eventDate = rawEventDate;
    }
  }

  let eventExpFormatted = "";
  let isExpired = false;
  if (eventExp) {
    try {
      const d = new Date(eventExp);
      if (!Number.isNaN(d.getTime())) {
        eventExpFormatted = d.toLocaleDateString("th-TH", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        isExpired = new Date() >= d;
      }
    } catch {
      eventExpFormatted = eventExp;
    }
  }

  return (
    <>
      <PageRoot>
        <Card>
          <HeaderGroup>
            <SubHeaderGroup>
              <HeaderNote>ขอเรียนเชิญ</HeaderNote>
              <Title>{`คุณ ${guestName}`}</Title>
            </SubHeaderGroup>
            <Subtitle>เพื่อร่วมงาน</Subtitle>
            <EventTitle>{eventName}</EventTitle>

          </HeaderGroup>

          <SectionDivider />

          <InfoSection>
            <InfoRow>
              <InfoIcon><svg xmlns="http://www.w3.org/2000/svg" width={48} height={48} viewBox="0 0 24 24"><g fill="none"><path fill="#007fff" d="M2 9c0-1.886 0-2.828.586-3.414S4.114 5 6 5h12c1.886 0 2.828 0 3.414.586S22 7.114 22 9c0 .471 0 .707-.146.854C21.707 10 21.47 10 21 10H3c-.471 0-.707 0-.854-.146C2 9.707 2 9.47 2 9m0 9c0 1.886 0 2.828.586 3.414S4.114 22 6 22h12c1.886 0 2.828 0 3.414-.586S22 19.886 22 18v-5c0-.471 0-.707-.146-.854C21.707 12 21.47 12 21 12H3c-.471 0-.707 0-.854.146C2 12.293 2 12.53 2 13z"></path><path stroke="#007fff" strokeLinecap="round" strokeWidth={2} d="M7 3v3m10-3v3"></path></g></svg></InfoIcon>
              <InfoContent>
                <InfoTitle>วันที่</InfoTitle>
                <InfoSubtitle>{eventDate}</InfoSubtitle>
              </InfoContent>
            </InfoRow>
            <InfoRow>
              <InfoIcon><svg xmlns="http://www.w3.org/2000/svg" width={48} height={48} viewBox="0 0 24 24"><path fill="#007fff" d="M12 11.5A2.5 2.5 0 0 1 9.5 9A2.5 2.5 0 0 1 12 6.5A2.5 2.5 0 0 1 14.5 9a2.5 2.5 0 0 1-2.5 2.5M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7"></path></svg></InfoIcon>
              <InfoContent>
                <InfoTitle>สถานที่</InfoTitle>
                <InfoSubtitle>{eventLocation}</InfoSubtitle>
              </InfoContent>
            </InfoRow>
          </InfoSection>
          {hasResponded ? (
            isConfirmInvite === "cancelled" ? (
              <RsvpSection>
                {/* <RsvpNote>คุณได้ตอบคำเชิญแล้ว</RsvpNote> */}
                <SubmitCancel >
                  ปฏิเสธคำเชิญแล้ว
                </SubmitCancel>
              </RsvpSection>
            )
              : (
                <RsvpSection>
                  {/* <RsvpNote>คุณได้ตอบคำเชิญแล้ว</RsvpNote> */}
                  <SubmitSuccess >
                    ตอบรับคำเชิญแล้ว<svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24"><path fill="#41b600" d="m22.72 10.35l-1.84-1.48a1.09 1.09 0 0 1-.4-1l.25-2.34a2.09 2.09 0 0 0-2.3-2.31l-2.35.25a1.09 1.09 0 0 1-1-.4l-1.45-1.81a2.16 2.16 0 0 0-3.26 0L8.89 3.1a1.09 1.09 0 0 1-1 .4l-2.32-.25a2.09 2.09 0 0 0-2.3 2.31l.25 2.34a1.09 1.09 0 0 1-.4 1l-1.84 1.45a2.09 2.09 0 0 0 0 3.26l1.84 1.48a1.1 1.1 0 0 1 .4 1l-.25 2.35a2.07 2.07 0 0 0 .6 1.7a2 2 0 0 0 1.7.6l2.35-.25a1.09 1.09 0 0 1 1 .4l1.48 1.84a2.09 2.09 0 0 0 3.26 0l1.48-1.84a1.09 1.09 0 0 1 1-.4l2.35.25a2 2 0 0 0 1.7-.6a2.07 2.07 0 0 0 .6-1.7l-.25-2.35a1.1 1.1 0 0 1 .4-1l1.84-1.48a2.09 2.09 0 0 0 0-3.26Zm-10.32 4.7a1.79 1.79 0 0 1-2.67.19L7.29 12.8a1 1 0 1 1 1.42-1.42L11 13.63l3.91-5.21a1 1 0 0 1 1.6 1.2Z"></path></svg>
                  </SubmitSuccess>
                </RsvpSection>
              )
          ) : (
            <Form onSubmit={handleSubmit}>
              <RsvpSection>
                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    marginBottom: "8px",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: "0.9rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={responseType === "accept"}
                      onChange={() =>
                        setResponseType((prev) =>
                          prev === "accept" ? "" : "accept"
                        )
                      }
                    />
                    ตอบรับคำเชิญ
                  </label>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: "0.9rem",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={responseType === "decline"}
                      onChange={() =>
                        setResponseType((prev) =>
                          prev === "decline" ? "" : "decline"
                        )
                      }
                    />
                    ไม่สะดวกร่วมงาน
                  </label>
                </div>
                <AppInput
                  name="guestCount"
                  label={`จำนวนที่มารวมผู้ติดตาม`}
                  type="number"
                  placeholder="กรอกจำนวนที่มา เช่น 2"
                  value={guestCount}
                  onChange={(val) => setGuestCount(val)}
                  disabled={isSubmitting || responseType !== "accept"}
                  required
                />
                <RsvpNote>
                  * รวมตัวท่านเอง หากไม่มีผู้ติดตาม กรุณากรอก 1
                </RsvpNote>
                <InfoExp>
                  {eventExpFormatted
                    ? `กรุณาตอบกลับภายในวันที่ ${eventExpFormatted}`
                    : "กรุณาตอบกลับก่อนหมดอายุลิงก์"}
                </InfoExp>
                <SubmitButton type="submit" disabled={isSubmitting || isExpired}>
                  {isExpired
                    ? "หมดเวลาส่งคำตอบ"
                    : isSubmitting
                      ? "กำลังส่ง..."
                      : "ส่งคำตอบ"}
                </SubmitButton>
              </RsvpSection>
            </Form>
          )}
        </Card>
        <AlertComponent
          open={alertState.open}
          title={alertState.title}
          description={alertState.description}
          type={alertState.type}
          onClose={() => {
            setAlertState((prev) => ({ ...prev, open: false }));
            // หลังจากปิดข้อความแจ้งเตือน ให้ดึงข้อมูลคำเชิญล่าสุดมาอัปเดตสถานะ (เช่น ปรับปุ่มเป็นตอบรับแล้ว/ปฏิเสธแล้ว)
            fetchInvite();
          }}
        />
      </PageRoot>
      <FooterUser />

    </>
  );
}
