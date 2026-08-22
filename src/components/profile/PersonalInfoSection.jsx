"use client";

import React from "react";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";

function PersonalInfoSection({ admin, formik }) {
  return (
    <Card>
      <Header>
        <Title>ข้อมูลส่วนตัว</Title>
        <Subtitle>แก้ไขข้อมูลส่วนตัวของคุณ</Subtitle>
      </Header>

      <FormGrid>
        <Field>
          <AppInput
            formik={formik}
            name="fullname"
            label="ชื่อ-นามสกุล"
            type="text"
            placeholder="กรอกชื่อ-นามสกุลของคุณ"
            disabled={true}
          />
        </Field>

        <Field>
          <AppInput
            formik={formik}
            name="email"
            label="อีเมล"
            type="email"
            disabled={true}
          />
        </Field>

        <FieldFull>
          <AppInput
            formik={formik}
            name="phoneNumber"
            label="เบอร์โทรศัพท์"
            type="number"
            placeholder="กรอกเบอร์โทรศัพท์ของคุณ"
            disabled={admin?.role == "subadmin" && true}
            onChange={(value) => {
              // กรองให้เหลือแค่ตัวเลขเท่านั้น
              const numericValue = value.replace(/\D/g, "");
              // จำกัดความยาวสูงสุด 10 ตัว
              const limitedValue = numericValue.slice(0, 10);
              formik.setFieldValue("phoneNumber", limitedValue);
              formik.setFieldTouched("phoneNumber", true, false);
            }}
          />
        </FieldFull>
      </FormGrid>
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
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 0.75rem;
  color: #6b7280;
`;

const FormGrid = styled.div`
  margin-top: 4px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FieldFull = styled(Field)`
  grid-column: 1 / -1;
`;

export default PersonalInfoSection;


