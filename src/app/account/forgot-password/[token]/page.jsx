"use client";

import { useState } from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import { useRouter, useParams } from "next/navigation";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import AlertComponent from "@/components/AlertComponent";
import { resetPassword } from "@/services/api/module/login";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params?.token || "";
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [alert, setAlert] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
    onClose: null,
  });

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.password) {
        errors.password = "กรุณากรอกรหัสผ่าน";
      } else if (values.password.length < 6) {
        errors.password = "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
      }

      if (!values.confirmPassword) {
        errors.confirmPassword = "กรุณายืนยันรหัสผ่าน";
      } else if (values.confirmPassword !== values.password) {
        errors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
      }

      return errors;
    },
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      try {
        if (!token) {
          throw new Error("ไม่พบ token สำหรับรีเซ็ตรหัสผ่าน");
        }
        const result = await resetPassword(token, {
          password: values.password,
        });
        
        // ใช้ messageDetail จาก backend response หรือใช้ default message
        const messageDetail = result?.messageDetail || 
          "รีเซ็ตรหัสผ่านสำเร็จ";
        
        setAlert({
          open: true,
          title: "รีเซ็ตรหัสผ่านสำเร็จ",
          description: messageDetail,
          type: "success",
          onClose: () => router.push("/login"),
        });
        resetForm();
      } catch (error) {
        // ใช้ messageDetail จาก error response ถ้ามี
        const messageDetail = error?.response?.data?.messageDetail;
        const message =
          error?.response?.data?.message ||
          error?.message ||
          "เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน";
        
        setAlert({
          open: true,
          title: "เกิดข้อผิดพลาด",
          description: messageDetail || message,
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
          <Title>รีเซ็ตรหัสผ่าน</Title>
        </HeaderContainer>

        <Form noValidate onSubmit={formik.handleSubmit}>
          <Field>
            <Label>ตั้งรหัสผ่านใหม่</Label>
            <InputWrapper>
              <InputIcon>
                <LockOutlinedIcon fontSize="small" />
              </InputIcon>
              <TextInput
                name="password"
                placeholder="ตั้งรหัสผ่านใหม่"
                type={showPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $invalid={formik.touched.password && Boolean(formik.errors.password)}
              />
              <TogglePassword
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
              </TogglePassword>
            </InputWrapper>
            {formik.touched.password && formik.errors.password ? (
              <FieldError>{formik.errors.password}</FieldError>
            ) : null}
          </Field>

          <Field>
            <Label>ยืนยันรหัสผ่าน</Label>
            <InputWrapper>
              <InputIcon>
                <LockOutlinedIcon fontSize="small" />
              </InputIcon>
              <TextInput
                name="confirmPassword"
                placeholder="ยืนยันรหัสผ่าน"
                type={showConfirmPassword ? "text" : "password"}
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $invalid={
                  formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)
                }
              />
              <TogglePassword
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
              >
                {showConfirmPassword ? (
                  <Visibility fontSize="small" />
                ) : (
                  <VisibilityOff fontSize="small" />
                )}
              </TogglePassword>
            </InputWrapper>
            {formik.touched.confirmPassword && formik.errors.confirmPassword ? (
              <FieldError>{formik.errors.confirmPassword}</FieldError>
            ) : null}
          </Field>

          <SubmitButton type="submit" disabled={formik.isSubmitting}>
            {formik.isSubmitting ? "กำลังรีเซ็ต..." : "รีเซ็ตรหัสผ่าน"}
          </SubmitButton>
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
  margin: -8px 0 8px;
  text-align: center;
  color: #6b7280;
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

const TogglePassword = styled.button`
  border: none;
  background: transparent;
  display: flex;
  align-items: center;
  color: #6b7280;
  cursor: pointer;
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
