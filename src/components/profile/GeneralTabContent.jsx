"use client";

import React from "react";
import styled from "styled-components";
import ProfilePictureSection from "./ProfilePictureSection";
import PersonalInfoSection from "./PersonalInfoSection";

function GeneralTabContent({ admin, isLoading, formik, isOpenButton, onLogoutClick }) {
  return (
    <>
      {/* <ProfilePictureSection admin={admin} isLoading={isLoading} /> */}
      <PersonalInfoSection admin={admin} formik={formik} />
      <ActionsRow>
        <SaveButton
          type="button"
          onClick={() => formik.handleSubmit()}
          disabled={!isOpenButton}
        >
          บันทึก
        </SaveButton>
        <LogOutButton
          type="button"
          aria-label="Logout"
          onClick={onLogoutClick}
        >
          ออกจากระบบ
        </LogOutButton>
      </ActionsRow>
    </>
  );
}

const ActionsRow = styled.div`
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 6px;
  @media (max-width: 820px) {
    justify-content: center;
  }
`;

const SaveButton = styled.button`
  width: 140px;
  padding: 8px 18px;
  border-radius: 12px;
  border: none;
  background: #007fff;
  color: #f9fafb;
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  &:disabled {
    opacity: 0.5;
    background: #007fff;
    cursor: not-allowed;
    &:hover {
      background: #007fff;
      color: #ffffff;
    }
  }
  &:hover {
    background: #004d9b;
    color: #ffffff;
  }
`;

const LogOutButton = styled.button`
  width: 140px;
  padding: 8px 18px;
  border-radius: 999px;
  border: 1px solid #007fff;
  background: transparent;
  color: #007fff;
  font-weight: 500;
  font-size: .875rem;
  cursor: pointer;
  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export default GeneralTabContent;

