"use client";

import React from "react";
import styled from "styled-components";
import Link from "next/link";

export default function PackageCancelPage() {
  return (
    <PageRoot>
      <MessageCard>
        <Icon>⚠️</Icon>
        <Title>การชำระเงินถูกยกเลิก</Title>
        <Subtitle>
          ดูเหมือนว่าคุณได้ยกเลิกการทำรายการ หากต้องการเลือกแพ็กเกจใหม่
          สามารถดำเนินการได้อีกครั้งเมื่อพร้อม
        </Subtitle>

        <Actions>
          <PrimaryLink href="/package">กลับไปเลือกแพ็กเกจ</PrimaryLink>
          <SecondaryLink href="/dashboard">กลับหน้า Dashboard</SecondaryLink>
        </Actions>
      </MessageCard>
    </PageRoot>
  );
}

const PageRoot = styled.div`
  padding: 40px 0px 0px;
  display: flex;
  align-items: center;
  justify-content: center;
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
`;

const MessageCard = styled.div`
  width: min(520px, 92vw);
  background: #ffffff;
  border-radius: 24px;
  /* border: 1px solid #e5e7eb; */
  padding: 36px 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: center;
`;

const Icon = styled.span`
  font-size: 36px;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #4a4a4a;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: #4a4a4a;
  line-height: 1.6;
`;

const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
`;

const PrimaryLink = styled(Link)`
  display: block;
  padding: 10px 16px;
  border-radius: 12px;
  background: #007fff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  text-decoration: none;
  color-scheme: light;
  &:hover {
    opacity: 0.95;
    background: #004d9b !important;
    color: #ffffff !important;
    -webkit-text-fill-color: #ffffff !important;
  }
`;

const SecondaryLink = styled(Link)`
 display: block;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  color: #007fff;
  font-size: 1rem;
  font-weight: 500;
  text-decoration: none;
  color-scheme: light;
  &:hover {
    border: 1px solid #004d9b !important;
    color: #004d9b !important;
    -webkit-text-fill-color: #004d9b !important;
  }
`;
