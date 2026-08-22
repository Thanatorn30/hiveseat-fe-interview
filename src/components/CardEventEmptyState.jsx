"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import styled from "styled-components";
import TutorialModal from "@/components/modal/TutorialModal";
import SelectPackage from "@/components/modal/SelectPackage";

function CardEventEmptyState({
  admin,
  quotaSlots = [],
  isQuotaLoading = false,
  quotaSlotsError = "",
  hasToken = false,
}) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSelectPackageOpen, setIsSelectPackageOpen] = useState(false);

  const tutorialSlides1 = [
    {
      id: 1,
      image: "/assets/img/tutorial/img-2.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 1",
          description: "สร้างรายละเอียดอีเวนท์ที่ต้องการ",
        },
      ],
    },
    {
      id: 2,
      image: "/assets/img/tutorial/img-3.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 2",
          description: `เลื่อนลงมาในส่วนที่พรีวิวผังงาน กด "เพิ่มรายชื่อ"`,
        },
      ],
    },
    {
      id: 3,
      image: "/assets/img/tutorial/img-4.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 3",
          description: `กด "เพิ่มรายชื่อ" เพื่อเพิ่มทีละรายชื่อ`,
        },
      ],
    },
    {
      id: 4,
      image: "/assets/img/tutorial/img-5.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 4",
          description: `หรือกด ตัวเลือกเพิ่มเติมเพื่อเพิ่มทีละหลายรายชื่อจากไฟล์ excel`,
        },
      ],
    },
    {
      id: 5,
      image: "/assets/img/tutorial/img-8.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 5",
          description: `เมื่อเพิ่มเสร็จแล้วกลับไปที่หน้าอีเวนท์ที่สร้างไว้ "กดที่เลขที่เพื่อจัดรายชื่อลงที่นั่ง"`,
        },
      ],
    },
    {
      id: 6,
      image: "/assets/img/tutorial/img-9.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 6",
          description: `กด "พรีวิวผังงาน" เพื่อเซฟ QR Code เพื่อให้ผู้ร่วมงานสามารถสแกนเพื่อดูที่นั่ง หรือ Copy ลิงค์เพื่อแชร์อีเวนท์ให้ผู้ร่วมงาน`,
        },
      ],
    },
    {
      id: 7,
      image: "/assets/img/tutorial/img-11.png",
      description: [
        {
          id: 1,
          title: "ขั้นตอนที่ 7",
          description: `เมื่อสแกนหรือกดลิงค์ผู้ร่วมงานสามารถค้นหาชื่อได้ทันที`,
        },
      ],
    },
  ];

  const handleCreateEvent = () => {
    if (!admin?.isBigPackage) {
      router.push("/seating-layout");
      return;
    }
    setIsSelectPackageOpen(true);
  };

  const handleOpenModal = (e) => {
    e.preventDefault();
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleCloseSelectPackage = () => {
    setIsSelectPackageOpen(false);
  };

  const handleConfirmSelectPackage = ({ quotaSlotId }) => {
    setIsSelectPackageOpen(false);
    router.push(`/seating-layout?quotaSlotId=${encodeURIComponent(quotaSlotId)}`);
  };

  return (
    <CardRoot>
      <InnerCard>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={60}
          height={60}
          viewBox="0 0 24 24"
        >
          <path
            fill="#c1c1c1"
            d="M10.67 13.02c-.22-.01-.44-.02-.67-.02c-2.42 0-4.68.67-6.61 1.82c-.88.52-1.39 1.5-1.39 2.53V19c0 .55.45 1 1 1h8.26a6.96 6.96 0 0 1-.59-6.98"
          ></path>
          <circle cx={10} cy={8} r={4} fill="#c1c1c1"></circle>
          <path
            fill="#c1c1c1"
            d="M20.75 16c0-.22-.03-.42-.06-.63l.84-.73c.18-.16.22-.42.1-.63l-.59-1.02a.49.49 0 0 0-.59-.22l-1.06.36q-.48-.405-1.08-.63l-.22-1.09a.5.5 0 0 0-.49-.4h-1.18c-.24 0-.44.17-.49.4l-.22 1.09q-.6.225-1.08.63l-1.06-.36a.496.496 0 0 0-.59.22l-.59 1.02c-.12.21-.08.47.1.63l.84.73c-.03.21-.06.41-.06.63s.03.42.06.63l-.84.73c-.18.16-.22.42-.1.63l.59 1.02c.12.21.37.3.59.22l1.06-.36q.48.405 1.08.63l.22 1.09c.05.23.25.4.49.4h1.18c.24 0 .44-.17.49-.4l.22-1.09q.6-.225 1.08-.63l1.06.36c.23.08.47-.02.59-.22l.59-1.02c.12-.21.08-.47-.1-.63l-.84-.73c.03-.21.06-.41.06-.63M17 18c-1.1 0-2-.9-2-2s.9-2 2-2s2 .9 2 2s-.9 2-2 2"
          ></path>
        </svg>
        <Title>เริ่มจัดการอีเวนท์ของคุณ</Title>
        <Description>
          สร้างและจัดการอีเวนท์แรกของคุณได้ง่ายๆใน 3 นาที
        </Description>
        <Actions>
          <PrimaryButton type="button" onClick={handleCreateEvent}>
            สร้างอีเวนท์
          </PrimaryButton>
          <SecondaryLinks>
            <TextLink href="https://www.youtube.com/watch?v=OtNEQ6meElM&t=6s" target="_blank" rel="noopener noreferrer">
              วิธีใช้งาน
            </TextLink>
          </SecondaryLinks>
        </Actions>
        <>
        </>
        {
          !hasToken && (
            <div className="text-sm text-gray-500 d-flex align-items-center gap-1">
              กรุณา
              <TextLink href="/login" >
                เข้าสู่ระบบ
              </TextLink>
              หรือ
              <TextLink href="/register">
                สมัครสมาชิก
              </TextLink>
              เพื่อสร้างอีเวนท์
            </div>
          )
        }
      </InnerCard>

      {/* Modal Tutorial */}
      <TutorialModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        slides={tutorialSlides1}
        title="วิธีใช้งาน"
      />

      <SelectPackage
        isOpen={isSelectPackageOpen}
        onClose={handleCloseSelectPackage}
        onConfirm={handleConfirmSelectPackage}
        quotaSlots={quotaSlots}
        isLoading={isQuotaLoading}
        fetchError={quotaSlotsError}
      />
    </CardRoot>
  );
}

const CardRoot = styled.section`
  width: 100%;
  min-height: 65vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  border: 1px solid #e5e7eb;
  /* background: linear-gradient(180deg, #f9fafb 0%, #ffffff 100%); */
  border-radius: 24px;
  margin-bottom: 16px;
`;

const InnerCard = styled.article`
  width: 100%;
  max-width: 520px;
  padding: 40px 32px 36px;
  /* background: linear-gradient(180deg, #ffffff 0%, #f7f2ff 100%); */
  /* border: 1px solid #e5e7eb; */
  border-radius: 24px;
  /* box-shadow: 0 10px 50px rgba(124, 58, 237, 0.15); */
  text-align: center;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 8px;
`;

const IconCircle = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  margin: 0 auto;
  background: #f3e8ff;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CalendarIcon = styled.svg`
  width: 40px;
  height: 40px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

const Description = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;

  strong {
    color: #7c3aed;
    font-weight: 600;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
`;

const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 32px;
  border-radius: 12px;
  background: #007fff;
  color: #ffffff;
  border: none;
  font-weight: 500;
  font-size: 1rem;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`;

const SecondaryLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 13px;
  color: #7c3aed;
`;

const TextLink = styled.a`
  font-size: 1rem;
  color: #007fff;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`;

const LinkDivider = styled.span`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c4b5fd;
  display: inline-block;
`;

export default CardEventEmptyState;
