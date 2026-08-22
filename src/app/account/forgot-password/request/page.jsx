"use client";

import { useState } from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import { useRouter } from "next/navigation";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import AlertComponent from "@/components/AlertComponent";
import { requestPasswordReset } from "@/services/api/module/login";

export default function ForgotPasswordRequestPage() {
  const router = useRouter();
  const [alert, setAlert] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onClose: null,
  });

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.email) {
        errors.email = "กรุณากรอกอีเมล์";
      } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(values.email)) {
        errors.email = "รูปแบบอีเมล์ไม่ถูกต้อง";
      }

      return errors;
    },
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        const result = await requestPasswordReset({
          email: values.email,
        });
        
        // ใช้ messageDetail จาก backend response หรือใช้ default message
        const messageDetail = result?.messageDetail || 
          "หากอีเมลนี้มีในระบบ เราจะส่งลิงค์รีเซ็ตรหัสผ่านไปให้";
        
        setAlert({
          open: true,
          title: "ส่งคำขอสำเร็จ",
          description: messageDetail,
          type: "success",
          onClose: () => router.push("/login"),
        });
        resetForm();
      } catch (error) {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "เกิดข้อผิดพลาดในการส่งคำขอรีเซ็ตรหัสผ่าน";
        setAlert({
          open: true,
          title: "เกิดข้อผิดพลาด",
          description: message,
          type: "error",
        });
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <PageWrapper>
      <Card>
        <HeaderContainer>
          <LogoContainer>
            <LogoImage src="/assets/img/hive-blue.svg" alt="logo" />
          </LogoContainer>
          <Title>ลืมรหัสผ่าน</Title>
          <Subtitle>กรอกอีเมล์ที่ใช้สมัครเพื่อรับลิงก์รีเซ็ตรหัสผ่าน</Subtitle>
        </HeaderContainer>

        <Form noValidate onSubmit={formik.handleSubmit}>
          <Field>
            <Label>อีเมล์</Label>
            <InputWrapper>
              <InputIcon>
                <MailOutlineIcon fontSize="small" />
              </InputIcon>
              <TextInput
                name="email"
                type="email"
                placeholder="กรอกอีเมล์ของคุณ"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $invalid={formik.touched.email && Boolean(formik.errors.email)}
              />
            </InputWrapper>
            {formik.touched.email && formik.errors.email ? (
              <FieldError>{formik.errors.email}</FieldError>
            ) : null}
          </Field>

          <SubmitButton type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "กำลังส่ง..." : "ส่งลิงก์รีเซ็ตรหัสผ่าน"}
          </SubmitButton>

          <BackToLoginLink href="/login">
            กลับไปหน้าเข้าสู่ระบบ
          </BackToLoginLink>
        </Form>
      </Card>

      <AlertComponent
        open={alert.open}
        onClose={() => {
          if (alert.onClose) {
            alert.onClose();
          }
          setAlert((prev) => ({ ...prev, open: false }));
        }}
        title={alert.title}
        description={alert.description}
        type={alert.type}
      />
    </PageWrapper>
  );
}

const PageWrapper = styled.section`
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #007fff;
  padding: 24px;
`;

const Card = styled.div`
  width: min(520px, 95vw);
  background: #ffffff;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0px 40px 80px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  text-align: center;
`;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8px;
`;

const LogoImage = styled.img`
  width: 120px;
  object-fit: contain;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.5rem;
  text-align: center;
  color: #1a2b5b;
`;

const Subtitle = styled.p`
  margin: 8px 0 0 0;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.9rem;
  color: #4a4a4a;
  font-weight: 600;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  padding: 0 12px;
  background: #f9fafb;
`;

const InputIcon = styled.span`
  display: flex;
  align-items: center;
  color: #9ca3af;
`;

const TextInput = styled.input`
  flex: 1;
  border: none;
  background: transparent;
  padding: 12px;
  font-size: 0.95rem;
  outline: none;
  color: #111827;

  &::placeholder {
    color: #9ca3af;
  }

  ${({ $invalid }) =>
    $invalid &&
    `
      color: #b91c1c;
    `}
`;

const FieldError = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #b91c1c;
`;

const SubmitButton = styled.button`
  margin-top: 10px;
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: #007fff;
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const BackToLoginLink = styled.a`
  display: block;
  text-align: center;
  margin-top: 8px;
  font-size: 0.875rem;
  color: #007fff;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;

  &:hover {
    color: #0066cc;
    text-decoration: underline;
  }
`;
