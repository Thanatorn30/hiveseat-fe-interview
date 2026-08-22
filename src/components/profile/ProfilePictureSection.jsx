"use client";

import React, { useState } from "react";
import styled from "styled-components";
import LoadingState from "../LoadingState";

function ProfilePictureSection({ admin, isLoading }) {
  // Map ข้อมูลจาก response: admin.image
  const imageUrl = admin?.image || null;
  const [imageError, setImageError] = useState(false);

  // ตรวจสอบว่า imageUrl มีค่าและไม่ใช่ string ว่าง
  const hasValidImageUrl = imageUrl && imageUrl.trim() !== "";

  const handleImageError = () => {
    setImageError(true);
  };

  // Reset error เมื่อ imageUrl เปลี่ยน
  React.useEffect(() => {
    if (hasValidImageUrl) {
      setImageError(false);
    }
  }, [hasValidImageUrl]);

  return (
    <Card>
      <Header>
        <Title>รูปภาพส่วนตัว</Title>
        {/* <Subtitle>อัปโหลดรูปภาพส่วนตัวสำหรับบัญชีของคุณ</Subtitle> */}
      </Header>
      <Body>
        <AvatarWrapper>
          {isLoading ? (
            <AvatarPlaceholder>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={48}
                height={48}
                viewBox="0 0 24 24"
              >
                <path
                  fill="#a8a6a3"
                  d="M12 4a4 4 0 0 1 4 4a4 4 0 0 1-4 4a4 4 0 0 1-4-4a4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4"
                ></path>
              </svg>
            </AvatarPlaceholder>
          ) : hasValidImageUrl && !imageError ? (
            <Avatar
              src={imageUrl}
              alt="Profile Picture"
              onError={handleImageError}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
            />
          ) : (
            <AvatarPlaceholder>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={48}
                height={48}
                viewBox="0 0 24 24"
              >
                <path
                  fill="#a8a6a3"
                  d="M12 4a4 4 0 0 1 4 4a4 4 0 0 1-4 4a4 4 0 0 1-4-4a4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4"
                ></path>
              </svg>
            </AvatarPlaceholder>
          )}
        </AvatarWrapper>
        {/* <Controls>
          <UploadButton type="button">Upload New</UploadButton>
          <Hint>PNG, JPG up to 5MB</Hint>
        </Controls> */}
      </Body>
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const Body = styled.div`
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 16px;
`;

const AvatarWrapper = styled.div`
  width: 80px;
  height: 80px;
  flex-shrink: 0;
  border-radius: 999px;
  overflow: hidden;
  background: #f3f4f6;
`;

const Avatar = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 999px;
`;

const AvatarPlaceholder = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e5e7eb;
  border-radius: 999px;
`;

const PlaceholderText = styled.span`
  font-size: 32px;
  font-weight: 600;
  color: #6b7280;
`;

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const UploadButton = styled.button`
  width: 120px;
  padding: 7px 12px;
  border-radius: 999px;
  border: none;
  background: #007fff;
  color: #f9fafb;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
`;

const Hint = styled.span`
  font-size: 11px;
  color: #6b7280;
`;

export default ProfilePictureSection;
