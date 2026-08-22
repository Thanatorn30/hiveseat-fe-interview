"use client";

import React from "react";
import styled from "styled-components";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";

export function Header({ onMenuClick }) {
  
  return (
    <HeaderBar>
      <LeftGroup>
        <MenuButton
          type="button"
          aria-label="Toggle sidebar"
          onClick={onMenuClick}
        >
          ☰
        </MenuButton>
        <Title>Dashboard</Title>
      </LeftGroup>

      <RightGroup>
        <IconButton type="button" aria-label="Notifications">
          <NotificationWrapper>
            <NotificationsNoneIcon fontSize="small" />
            <NotificationDot />
          </NotificationWrapper>
        </IconButton>
        {/* log out btn */}
        <IconButton type="button" aria-label="Settings">
          <SettingsOutlinedIcon fontSize="small" />
        </IconButton>
        {/* log out btn */}
        <UserProfile>
          <AvatarCircle>👩‍💼</AvatarCircle>
          <UserText>
            <UserName>Event Manager</UserName>
            <UserRole>Admin</UserRole>
          </UserText>
        </UserProfile>
      </RightGroup>
    </HeaderBar>
  );
}

const HeaderBar = styled.header`
  height: 56px;
  padding: 0 20px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
`;

const LeftGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const MenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: none;
  background: #f3f4f6;
  cursor: pointer;
  font-size: 18px;
  line-height: 1;

  @media (min-width: 768px) {
    display: none;
  }
`;

const Title = styled.h1`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #111827;
`;

const RightGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const IconButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #4b5563;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  &:hover {
    color: #111827;
  }
`;

const NotificationWrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const NotificationDot = styled.span`
  position: absolute;
  top: 1px;
  right: 1px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #ef4444;
  border: 2px solid #ffffff;
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const AvatarCircle = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 999px;
  background: #fee2e2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
`;

const UserText = styled.div`
  display: flex;
  flex-direction: column;
  line-height: 1.2;
`;

const UserName = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: #111827;
`;

const UserRole = styled.span`
  font-size: 10px;
  color: #6b7280;
`;
