"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import Link from "next/link";
import styled, { keyframes } from "styled-components";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import GoogleIcon from "@mui/icons-material/Google";
import FacebookIcon from "@mui/icons-material/Facebook";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { firebaseAuth, isFirebaseReady } from "@/services/firebase/client";
import { useAdminStore } from "@/store/useAdminStore";
import { getAdminMe } from "@/services/api/module/admin";
import { useRouter } from "next/navigation";
import { login } from "@/services/api/module/login";
import { loginSubAdmin, getSubAdminMe } from "@/services/api/module/subAdmin";
import helper from "@/services/helper";

function SocialLogin({ onSocialSuccess, onSocialError }) {
  const [showPassword, setShowPassword] = useState(false);
  const [activeProvider, setActiveProvider] = useState(null);
  const [error, setError] = useState(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [userRole, setUserRole] = useState("admin"); // "admin" or "subadmin"
  const lastEmitSignatureRef = useRef(null);
  const allowEmitRef = useRef(false);
  const setAdmin = useAdminStore((state) => state.setAdmin);
  const router = useRouter();
  const firebaseUnavailable = !isFirebaseReady || !firebaseAuth;

  const clearLoginIntent = useCallback(() => {
    allowEmitRef.current = false;
  }, []);

  const persistAuthToken = useCallback(
    async (user, credential) => {
      if (!user || typeof window === "undefined") {
        return;
      }

      setIsAuthorizing(true);
      try {
        const tokenFromGetter =
          typeof user.getIdToken === "function"
            ? await user.getIdToken()
            : null;

        const token =
          credential?.accessToken ||
          credential?.idToken ||
          user.accessToken ||
          user?.stsTokenManager?.accessToken ||
          tokenFromGetter;

        if (token) {
          window.localStorage.setItem("token", token);
          try {
            router.push("/dashboard");
          } catch (adminFetchError) {
            // If admin fetch fails, still redirect (token is set)
            // Sidebar will handle the error
            if (process.env.NODE_ENV === "development") {
              console.warn(
                "[social-login] fetch admin profile failed (will retry in Sidebar)",
                adminFetchError
              );
            }
            // Still notify Sidebar to try fetching
            window.dispatchEvent(new Event("token-changed"));
            router.push("/dashboard");
          }
        }
      } catch (tokenError) {
        if (process.env.NODE_ENV === "development") {
          console.error("[social-login] persist token failed", tokenError);
        }
      } finally {
        setIsAuthorizing(false);
      }
    },
    [router, setAdmin]
  );

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.email) {
        errors.email = "กรุณากรอกอีเมล";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
      }

      if (!values.password) {
        errors.password = "กรุณากรอกรหัสผ่าน";
      } else if (values.password.length < 6) {
        errors.password = "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร";
      }

      return errors;
    },
    onSubmit: async (values) => {
      setIsAuthorizing(true);
      setError(null);

      try {
        let response = null;

        // เรียก API ตาม role ที่เลือก
        if (userRole === "subadmin") {
          response = await loginSubAdmin(values);
        } else {
          response = await login(values);
        }

        // เช็คว่า response มีค่าหรือไม่ และ status code เป็น success (200-299)
        if (response && response.status >= 200 && response.status < 300) {
          const responseData = response.data;

          // เช็คว่า login สำเร็จหรือไม่
          if (
            responseData?.message === "success" ||
            responseData?.resultCode === 20000
          ) {
            // ดึง token จาก response
            const token = responseData?.token || responseData?.data?.token;

            if (token) {
              // เก็บ token (helper.Auth.setToken จะเก็บ token โดยไม่ต้องมี "Bearer " prefix)
              helper.Auth.setToken(token);

              // ดึงข้อมูลตาม role
              try {
                if (userRole === "subadmin") {
                  const subAdminData = await getSubAdminMe();
                  if (subAdminData?.data) {
                    setAdmin(subAdminData.data);
                  }
                } else {
                  const adminData = await getAdminMe();
                  if (adminData?.data) {
                    setAdmin(adminData.data);
                  }
                }
              } catch (profileError) {
                console.error("Failed to get user data:", profileError);
              }

              // Redirect ไปหน้า dashboard
              router.push("/dashboard");
            } else {
              setError("ไม่พบ token ใน response");
              setIsAuthorizing(false);
            }
          } else {
            // Login ไม่สำเร็จ
            const errorMessage =
              responseData?.message ||
              responseData?.data?.message ||
              "ไม่สามารถเข้าสู่ระบบได้";
            setError(errorMessage);
            setIsAuthorizing(false);
          }
        } else {
          // Response ไม่สำเร็จ (status code ไม่ใช่ 200-299)
          const errorMessage =
            response?.data?.message ||
            response?.data?.data?.message ||
            "ไม่สามารถเข้าสู่ระบบได้";
          setError(errorMessage);
          setIsAuthorizing(false);
        }
      } catch (error) {
        // Handle error case
        console.error("Login error:", error);
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "ไม่สามารถเข้าสู่ระบบได้";
        setError(errorMessage);
        setIsAuthorizing(false);
      }
    },
  });

  const emitSocialSuccess = useCallback(
    (payload, source = "unknown") => {
      if (!payload?.user) {
        if (process.env.NODE_ENV === "development") {
          console.info(
            `[social-login] emit skipped (no user) from ${source}`,
            payload
          );
        }
        return;
      }

      if (!allowEmitRef.current) {
        if (process.env.NODE_ENV === "development") {
          console.info(
            "[social-login] emit skipped (no login intent)",
            source,
            payload
          );
        }
        return;
      }

      const user = payload.user;
      const metadata = user.metadata || {};
      const signature = [
        user.uid,
        metadata.lastSignInTime || metadata.lastLoginAt || "",
        payload.credential?.providerId || "",
      ].join("|");

      if (lastEmitSignatureRef.current === signature) {
        if (process.env.NODE_ENV === "development") {
          console.info(
            `[social-login] emit skipped (duplicated) from ${source}`,
            signature
          );
        }
        return;
      }

      lastEmitSignatureRef.current = signature;
      clearLoginIntent();

      void persistAuthToken(user, payload.credential ?? null);

      onSocialSuccess?.({
        user: payload.user,
        credential: payload.credential ?? null,
        additionalUserInfo: payload.additionalUserInfo ?? null,
        source,
      });
    },
    [clearLoginIntent, onSocialSuccess, persistAuthToken]
  );

  const handleSocialLogin = useCallback(
    async (providerKey) => {
      if (!firebaseAuth) {
        setError(
          "ไม่สามารถเชื่อมต่อ Firebase ได้ กรุณาลองใหม่หรือติดต่อผู้ดูแลระบบ"
        );
        return;
      }

      const providerConfig = providers[providerKey];
      if (!providerConfig) return;

      try {
        setActiveProvider(providerKey);
        setError(null);
        setIsAuthorizing(true);
        allowEmitRef.current = true;

        const provider = providerConfig.factory();
        const popupResult = await signInWithPopup(firebaseAuth, provider);

        emitSocialSuccess(
          {
            user: popupResult.user,
            credential: popupResult.credential ?? null,
            additionalUserInfo: popupResult.additionalUserInfo ?? null,
          },
          "popup"
        );
      } catch (err) {
        clearLoginIntent();

        if (shouldIgnorePopupError(err)) {
          if (process.env.NODE_ENV === "development") {
            console.info("[social-login] popup error (ignored)", err);
          }
          return;
        }

        // Handle account-exists-with-different-credential
        if (err?.code === "auth/account-exists-with-different-credential") {
          const message = mapFirebaseError(err);
          if (message) {
            setError(message);
          }
          onSocialError?.(err);
          return;
        }

        console.error("[social-login]", err);
        const message = mapFirebaseError(err);
        if (message) {
          setError(message);
        }
        onSocialError?.(err);
      } finally {
        setActiveProvider(null);
        setIsAuthorizing(false);
      }
    },
    [emitSocialSuccess, onSocialError, clearLoginIntent]
  );

  return (
    <PageWrapper>
      {isAuthorizing && (
        <LoadingOverlay>
          <LoadingBox>
            <LoadingSpinner />
            <LoadingText>กำลังเข้าสู่ระบบ...</LoadingText>
          </LoadingBox>
        </LoadingOverlay>
      )}
      <Card>
        <HeaderContainer>
          <LogoContainer>
            <LogoImage src="/assets/img/hive-blue.svg" alt="logo" />
          </LogoContainer>
          <Title>เข้าสู่ระบบ</Title>
        </HeaderContainer>

        {firebaseUnavailable ? (
          <ErrorBanner>
            <ErrorOutlineIcon fontSize="small" />
            ไม่สามารถเชื่อมต่อ Firebase ได้ กรุณาตรวจสอบค่าการตั้งค่า
          </ErrorBanner>
        ) : error ? (
          <ErrorBanner>
            <ErrorOutlineIcon fontSize="small" />
            {error}
          </ErrorBanner>
        ) : null}

        <RoleSelector>
          <RoleOption
            $active={userRole === "admin"}
            onClick={() => setUserRole("admin")}
            type="button"
          >
            ผู้งานใช้ปกติ
          </RoleOption>
          <RoleOption
            $active={userRole === "subadmin"}
            onClick={() => setUserRole("subadmin")}
            type="button"
          >
            ออแกไนซ์
          </RoleOption>
        </RoleSelector>

        <Form noValidate onSubmit={formik.handleSubmit}>
          <Field>
            <Label>อีเมล</Label>
            <InputWrapper>
              <InputIcon>
                <MailOutlineIcon fontSize="small" />
              </InputIcon>
              <TextInput
                name="email"
                placeholder="อีเมลของคุณ"
                type="email"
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

          <Field>
            <Label>รหัสผ่าน</Label>
            <InputWrapper>
              <InputIcon>
                <LockOutlinedIcon fontSize="small" />
              </InputIcon>
              <TextInput
                name="password"
                placeholder="รหัสผ่านของคุณ"
                type={showPassword ? "text" : "password"}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                $invalid={
                  formik.touched.password && Boolean(formik.errors.password)
                }
              />
              <TogglePassword
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? (
                  <Visibility fontSize="small" />
                ) : (
                  <VisibilityOff fontSize="small" />
                )}
              </TogglePassword>
            </InputWrapper>
            {formik.touched.password && formik.errors.password ? (
              <FieldError>{formik.errors.password}</FieldError>
            ) : null}
          </Field>

          <ForgotPasswordLink href="/account/forgot-password/request">
            ลืมรหัสผ่าน?
          </ForgotPasswordLink>

          <SubmitButton type="submit" disabled={formik.isSubmitting}>
            เข้าสู่ระบบ
          </SubmitButton>
        </Form>

        {userRole === "admin" && (
          <>
            <Divider>
              <DividerLine />
              หรือเข้าสู่ระบบด้วย
              <DividerLine />
            </Divider>

            {Object.entries(providers).map(([key, meta]) => {
              const Icon = meta.icon;
              return (
                <SocialButton
                  key={key}
                  type="button"
                  onClick={() => handleSocialLogin(key)}
                  disabled={activeProvider != null || firebaseUnavailable}
                >
                  <Icon style={{ color: "#4a4a4a" }} fontSize="small" />
                  <SocialLabel>{meta.label}</SocialLabel>
                </SocialButton>
              );
            })}
          </>
        )}

        <FooterText>
          ยังไม่มีบัญชี? <FooterLink href="/register">สมัครสมาชิก</FooterLink>
        </FooterText>
      </Card>
    </PageWrapper>
  );
}

function shouldIgnorePopupError(error) {
  const code = error?.code || "";
  const message = error?.message || "";

  // ผู้ใช้ปิด popup เอง หรือเกิด race ระหว่าง popup หลายอัน
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return true;
  }

  // บางเคส browser แจ้งเตือน Cross-Origin-Opener-Policy ตอนปิด window
  if (
    typeof message === "string" &&
    message.toLowerCase().includes("cross-origin-opener-policy")
  ) {
    return true;
  }

  return false;
}

function mapFirebaseError(error) {
  const code = error?.code;

  if (!code) {
    return "เกิดข้อผิดพลาด กรุณาลองใหม่";
  }

  // error กลุ่ม popup ปิดเอง / ถูกยกเลิก ไม่ต้องแสดง banner
  if (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request"
  ) {
    return null;
  }

  const table = {
    "auth/account-exists-with-different-credential":
      "บัญชีนี้มีการผูกกับผู้ให้บริการแบบอื่นไว้แล้ว",
    "auth/network-request-failed": "การเชื่อมต่อเครือข่ายผิดพลาด โปรดลองใหม่",
    "auth/operation-not-allowed":
      "ยังไม่ได้เปิดใช้งานผู้ให้บริการนี้ใน Firebase",
    "auth/operation-not-supported-in-this-environment":
      "ไม่รองรับการเข้าสู่ระบบด้วย popup ในสภาพแวดล้อมนี้",
    "auth/popup-blocked-by-browser":
      "เบราว์เซอร์บล็อกหน้าต่าง popup กรุณาอนุญาต popup",
  };

  return table[code] || error.message || "เกิดข้อผิดพลาด กรุณาลองใหม่";
}

// ---------- Style -----------
const PageWrapper = styled.section`
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #007fff;
  padding: 24px 20px;
  position: relative;
  overflow: hidden;
  @media (max-width: 768px) {
    align-items: start;
  }
`;

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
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

const Card = styled.div`
  width: min(520px, 90vw);
  background: #ffffff;
  border-radius: 24px;
  padding: 24px;
  box-shadow: 0px 40px 80px rgba(15, 23, 42, 0.12);
  display: flex;
  flex-direction: column;
  gap: 20px;
  @media (max-width: 768px) {
    padding: 24px 20px;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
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

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 0.9rem;
  color: #4a4a4a;
  font-weight: 500;
`;

const InputWrapper = styled.div`
  position: relative;
`;

const TextInput = styled.input`
  width: 100%;
  border: 1px solid ${({ $invalid }) => ($invalid ? "#fca5a5" : "#e5e7eb")};
  border-radius: 12px;
  padding: 14px 48px 14px 48px;
  font-size: 0.95rem;
  outline: none;
  transition: border 0.2s ease, box-shadow 0.2s ease;

  /* บังคับให้ใช้ light theme เสมอ - แก้ปัญหา iOS Dark Mode และ Mobile Dark Mode */
  color-scheme: light;
  -webkit-appearance: none;
  appearance: none;
  background-color: #ffffff !important;
  background: #ffffff !important;
  color: #4a4a4a !important;
  -webkit-text-fill-color: #111827 !important;

  &:focus {
    border-color: #111827;
    box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.1);
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;
  }

  &::placeholder {
    color: #9ca3af !important;
    -webkit-text-fill-color: #9ca3af !important;
    opacity: 1;
  }

  &:disabled {
    background-color: #f3f4f6 !important;
    background: #f3f4f6 !important;
    color: #6b7280 !important;
    -webkit-text-fill-color: #6b7280 !important;
    cursor: not-allowed;
  }

  /* iOS Dark Mode และ Mobile Dark Mode override */
  @media (prefers-color-scheme: dark) {
    color-scheme: light !important;
    background-color: #ffffff !important;
    background: #ffffff !important;
    color: #111827 !important;
    -webkit-text-fill-color: #111827 !important;

    &::placeholder {
      color: #9ca3af !important;
      -webkit-text-fill-color: #9ca3af !important;
      opacity: 1;
    }

    &:focus {
      background-color: #ffffff !important;
      background: #ffffff !important;
      color: #111827 !important;
      -webkit-text-fill-color: #111827 !important;
    }

    &:disabled {
      background-color: #f3f4f6 !important;
      background: #f3f4f6 !important;
      color: #6b7280 !important;
      -webkit-text-fill-color: #6b7280 !important;
    }
  }
`;

const InputIcon = styled.span`
  position: absolute;
  top: 50%;
  left: 16px;
  transform: translateY(-50%);
  color: #9ca3af;
  display: inline-flex;
`;

const TogglePassword = styled.button`
  position: absolute;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 4px;
  cursor: pointer;
  color: #6b7280;
`;

const SubmitButton = styled.button`
  margin-top: 10px;
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: #007fff;
  color: #fff;
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &:hover {
    background: #1d4ed8;
    /* box-shadow: 0 10px 20px rgba(15, 23, 42, 0.25); */
  }
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: #9ca3af;
  font-size: 0.8rem;
  letter-spacing: 0.1em;
`;

const DividerLine = styled.span`
  flex: 1;
  height: 1px;
  background: #e5e7eb;
`;

const SocialButton = styled.button`
  width: 100%;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: 600;
  color: #007fff;
  cursor: pointer;
  transition: border 0.2s ease, transform 0.2s ease;

  &:hover {
    border-color: #007fff;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const SocialLabel = styled.span`
  flex: 1;
  font-size: 1rem;
  font-weight: 500;
  text-align: left;
  color: #4a4a4a;
`;

const FooterText = styled.p`
  margin: 4px 0 0;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
`;

const ForgotPasswordLink = styled(Link)`
  display: block;
  text-align: right;
  margin-top: -8px;
  margin-bottom: 8px;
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

const FooterLink = styled(Link)`
  background: none;
  border: none;
  color: #4a4a4a;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const ErrorBanner = styled.div`
  display: flex;
  gap: 8px;
  background: rgba(220, 38, 38, 0.06);
  color: #b91c1c;
  border: 1px solid rgba(220, 38, 38, 0.2);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 0.9rem;
  align-items: center;
`;

const FieldError = styled.span`
  margin-top: 4px;
  font-size: 0.8rem;
  color: #b91c1c;
`;

const LoadingOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(255, 255, 255, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
`;

const LoadingBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  padding: 24px 32px;
  border-radius: 16px;
  background: #ffffff;
  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.15);
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const LoadingSpinner = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 3px solid #e5e7eb;
  border-top-color: #2563eb;
  animation: ${spin} 0.8s linear infinite;
`;

const LoadingText = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
  color: #111827;
`;

const RoleSelector = styled.div`
  display: flex;
  gap: 8px;
  background: #f3f4f6;
  border-radius: 12px;
  padding: 4px;
`;

const RoleOption = styled.button`
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: ${({ $active }) => ($active ? "#ffffff" : "transparent")};
  color: ${({ $active }) => ($active ? "#1a2b5b" : "#6b7280")};
  font-size: 1rem;
  font-weight: ${({ $active }) => ($active ? "500" : "400")};
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: ${({ $active }) =>
    $active ? "0 1px 3px rgba(0, 0, 0, 0.1)" : "none"};

  &:hover {
    color: #111827;
  }
`;

const providers = {
  google: {
    label: "Google",
    icon: GoogleIcon,
    factory: () => {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      return provider;
    },
  },
  // ,
  // facebook: {
  //   label: "Facebook",
  //   icon: FacebookIcon,
  //   factory: () => new FacebookAuthProvider(),
  // },
};

export default SocialLogin;
