"use client";

import React from "react";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";

function CompanyInfoSection({ admin, formik }) {
  return (
    <Card>
      <Header>
        <Title>Company Information</Title>
        <Subtitle>Manage your organization details</Subtitle>
      </Header>

      <Form>
        <Field>
          <AppInput
            formik={formik}
            name="companyName"
            label="Organization Name"
            type="text"
            placeholder="Enter organization name"
          />
        </Field>

        <Field>
          <Label>Default Organization Logo</Label>
          <UploadArea>
            <UploadHint>Click to upload logo</UploadHint>
            <UploadSubHint>
              Used for branding event exports
            </UploadSubHint>
          </UploadArea>
        </Field>
      </Form>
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

const Form = styled.div`
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Label = styled.label`
  font-size: 12px;
  color: #374151;
`;

const UploadArea = styled.button`
  margin-top: 2px;
  width: 100%;
  padding: 34px 16px;
  border-radius: 10px;
  border: 1px dashed #d1d5db;
  background: #f9fafb;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const UploadHint = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #111827;
`;

const UploadSubHint = styled.div`
  margin-top: 2px;
  font-size: 11px;
  color: #9ca3af;
`;

export default CompanyInfoSection;


