"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import Link from "next/link";
import AppInput from "@/components/formComponent/AppInput";
import PrivacyPolicyModal from "@/components/common/PrivacyPolicyModal";
import TermsOfServiceModal from "@/components/common/TermsOfServiceModal";
import AlertComponent from "@/components/AlertComponent";
import { getConsentMasters } from "@/services/api/module/consentMaster";
import { registerAdmin } from "@/services/api/module/register";
import { useRouter } from "next/navigation";
import { fetchIpAddress } from "@/services/api/module/ip-address";
import { createPdpaConsent } from "@/services/api/module/pdpaConsents";

const passwordPattern = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;
const CONSENT_SLUGS = {
  privacy: "privacy-policy",
  terms: "terms-of-service",
};

export default function RegisterPage() {
  const router = useRouter();
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [consentList, setConsentList] = useState([]);
  const [isLoadingConsents, setIsLoadingConsents] = useState(false);
  const [ipAddress, setIpAddress] = useState(null);
  const [userAgent, setUserAgent] = useState("");
  const [errorAlert, setErrorAlert] = useState({
    open: false,
    title: "",
    description: "",
    type: "error",
    onClose: null,
  });

  useEffect(() => {
    let isMounted = true;

    const fetchConsents = async () => {
      setIsLoadingConsents(true);
      try {
        const response = await getConsentMasters({ isActive: true });
        const consentArray = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];

        if (!isMounted) return;

        const activeConsents = consentArray.filter(
          (consent) => consent.isActive !== false
        );

        setConsentList(activeConsents);
      } catch (error) {
        console.error("ไม่สามารถโหลด ConsentMaster ได้", error);
      } finally {
        if (isMounted) {
          setIsLoadingConsents(false);
        }
      }
    };

    fetchConsents();

    return () => {
      isMounted = false;
    };
  }, []);

  const privacyConsent = useMemo(
    () =>
      consentList.find((consent) => consent.slug === CONSENT_SLUGS.privacy) ??
      null,
    [consentList]
  );
  const termsConsent = useMemo(
    () =>
      consentList.find((consent) => consent.slug === CONSENT_SLUGS.terms) ??
      null,
    [consentList]
  );
  const additionalConsents = useMemo(
    () =>
      consentList.filter(
        (consent) =>
          consent.slug !== CONSENT_SLUGS.privacy &&
          consent.slug !== CONSENT_SLUGS.terms
      ),
    [consentList]
  );

  const handleOpenPrivacy = (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    setShowPrivacyModal(true);
  };

  const handleClosePrivacy = () => setShowPrivacyModal(false);

  const handleOpenTerms = (event) => {
    event?.preventDefault();
    event?.stopPropagation();
    setShowTermsModal(true);
  };

  const handleCloseTerms = () => setShowTermsModal(false);

  const handleFetchIpAddress = async () => {
    try {
      const ipAddress = await fetchIpAddress();
      setIpAddress(ipAddress);
    } catch (error) {
      console.error("ไม่สามารถดึง IP Address ได้", error);
    }
  };

  const handleFetchUserAgent = () => {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
      return;
    }
    setUserAgent(navigator.userAgent || "");
  };

  useEffect(() => {
    handleFetchIpAddress();
    handleFetchUserAgent();
  }, []);

  const formik = useFormik({
    initialValues: {
      firstname: "",
      lastname: "",
      phoneNumber: "",
      email: "",
      password: "",
      confirmPassword: "",
      acceptPrivacy: false,
      acceptTerms: false,
      consents: {},
    },
    validate: (values) => {
      const errors = {};

      if (!values.firstname) {
        errors.firstname = "กรุณากรอกชื่อ";
      }
      if (!values.lastname) {
        errors.lastname = "กรุณากรอกนามสกุล";
      }
      if (!values.phoneNumber) {
        errors.phoneNumber = "กรุณากรอกหมายเลขโทรศัพท์";
      } else if (!/^\d{10}$/.test(values.phoneNumber)) {
        errors.phoneNumber = "กรุณากรอกเป็นตัวเลข 10 หลัก";
      }
      if (!values.email) {
        errors.email = "กรุณากรอกอีเมล";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
        errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
      }

      if (!values.password) {
        errors.password = "กรุณากรอกรหัสผ่าน";
      } else if (!passwordPattern.test(values.password)) {
        errors.password =
          "รหัสผ่านต้องมีตัวพิมพ์ใหญ่ ตัวเลข และอักขระพิเศษอย่างน้อยอย่างละ 1 ตัว";
      }

      if (!values.confirmPassword) {
        errors.confirmPassword = "กรุณายืนยันรหัสผ่าน";
      } else if (values.confirmPassword !== values.password) {
        errors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
      }

      // if (
      //   privacyConsent &&
      //   privacyConsent.isRequired !== false &&
      //   !values.acceptPrivacy
      // ) {
      //   errors.acceptPrivacy = "กรุณายอมรับนโยบายความเป็นส่วนตัว";
      // }
      // if (
      //   termsConsent &&
      //   termsConsent.isRequired === true &&
      //   !values.acceptTerms
      // ) {
      //   errors.acceptTerms = "กรุณายอมรับข้อตกลงการใช้งาน";
      // }

      const consentErrors = {};
      additionalConsents.forEach((consent) => {
        const consentKey = String(consent.id ?? consent.slug);
        if (consent.isRequired !== false && !values?.consents?.[consentKey]) {
          consentErrors[consentKey] = `กรุณายอมรับ ${
            consent.title || "ข้อกำหนด"
          }`;
        }
      });
      if (Object.keys(consentErrors).length > 0) {
        errors.consents = consentErrors;
      }

      return errors;
    },
    onSubmit: async (values, { setSubmitting }) => {
      const acceptedConsentIds = [];
      if (privacyConsent?.id && values.acceptPrivacy) {
        acceptedConsentIds.push(String(privacyConsent.id));
      }
      if (termsConsent?.id && values.acceptTerms) {
        acceptedConsentIds.push(String(termsConsent.id));
      }

      const additionalAcceptedIds = Object.entries(values.consents || {})
        .filter(([, accepted]) => Boolean(accepted))
        .map(([consentId]) => consentId);

      const uniqueAcceptedIds = Array.from(
        new Set([...acceptedConsentIds, ...additionalAcceptedIds])
      );

      const payloadAdmin = {
        fullname: `${values.firstname} ${values.lastname}`,
        phoneNumber: values.phoneNumber,
        email: values.email,
        password: values.password,
        eventCredit: 1,
        role: "admin",
        stripeCustomerId: null,
        isAcceptPdpa: true,
        cookieAccepted: false,
      };

      try {
        const data = await registerAdmin(payloadAdmin);
        if (data.message === "success") {
          const payloadPdpa = uniqueAcceptedIds.map((consentMasterId) => ({
            consentMasterId,
            isAccepted: true,
            ipAddress: ipAddress?.trim?.() || "",
            userAgent: userAgent || "",
            actionTimestamp: new Date().toISOString(),
            channel: "web-dashboard",
            adminId: data.adminId,
          }));
          // adminId
          const consentData = await createPdpaConsent(payloadPdpa);
          setErrorAlert({
            open: true,
            title: "สมัครสมาชิกสำเร็จ",
            description: "กรุณาเข้าสู่ระบบ",
            type: "success",
            onClose: () => {
              router.push("/login");
            },
          });
        } else {
          setErrorAlert({
            open: true,
            title: "เกิดข้อผิดพลาด",
            description: "สมัครสมาชิกไม่สำเร็จ",
            type: "error",
          });
        }
      } catch (error) {
        console.error("register error", error);
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          "เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่อีกครั้ง";
        setErrorAlert({
          open: true,
          title: "เกิดข้อผิดพลาด",
          description: errorMessage,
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
          <Title>สร้างบัญชีผู้ใช้งาน</Title>
          {/* <Subtitle>ลงทะเบียนเพื่อเริ่มใช้งานระบบ</Subtitle> */}
        </HeaderContainer>

        <Form onSubmit={formik.handleSubmit} noValidate>
          <Row>
            <Field>
              <AppInput
                formik={formik}
                type="text"
                name="firstname"
                label="ชื่อ"
                placeholder="กรอกชื่อ"
                required={true}
              />
            </Field>
            <Field>
              
              <AppInput
                formik={formik}
                name="lastname"
                label="นามสกุล"
                placeholder="กรอกนามสกุล"
                required
              />
            </Field>
          </Row>

          <Field>
            
            <AppInput
              formik={formik}
              name="phoneNumber"
              type="number"
              label="หมายเลขโทรศัพท์"
              placeholder="กรอกหมายเลขโทรศัพท์"
              required
            />
          </Field>

          <Field>
            <AppInput
              formik={formik}
              name="email"
              label="อีเมล"
              placeholder="you@example.com"
              required
            />
          </Field>

          <Field>
            <AppInput
              formik={formik}
              name="password"
              type="password"
              label="รหัสผ่าน"
              placeholder="••••••••"
              required
              descLabel="ต้องมีตัวพิมพ์ใหญ่ ตัวเลข และอักขระพิเศษอย่างน้อยอย่างละ 1 ตัว"
              showPasswordToggle
            />
          </Field>

          <Field>
            <AppInput
              formik={formik}
              name="confirmPassword"
              type="password"
              label="ยืนยันรหัสผ่าน"
              placeholder="••••••••"
              required
              showPasswordToggle
            />
          </Field>

          {privacyConsent ? (
            <ConsentField>
              <AppInput
                formik={formik}
                name="acceptPrivacy"
                type="checkbox"
                label={
                  <ConsentLabel>
                    ฉันยอมรับ{" "}
                    <ConsentLink type="button" onClick={handleOpenPrivacy}>
                      {privacyConsent?.title || "นโยบายความเป็นส่วนตัว"}
                    </ConsentLink>
                  </ConsentLabel>
                }
                descLabel={
                  privacyConsent.isRequired !== false
                    ? "จำเป็นต้องยอมรับก่อนสร้างบัญชี"
                    : ""
                }
                disabled={isLoadingConsents}
              />
            </ConsentField>
          ) : null}

          {termsConsent ? (
            <ConsentField>
              <AppInput
                formik={formik}
                name="acceptTerms"
                type="checkbox"
                label={
                  <ConsentLabel>
                    ฉันยอมรับ{" "}
                    <ConsentLink type="button" onClick={handleOpenTerms}>
                      {termsConsent?.title ||
                        "ข้อตกลงการใช้งานและสัญญาประมวลผลข้อมูลส่วนบุคคล"}
                    </ConsentLink>
                  </ConsentLabel>
                }
                descLabel={
                  termsConsent.isRequired ? "จำเป็นต้องยอมรับ" : undefined
                }
                disabled={isLoadingConsents}
              />
            </ConsentField>
          ) : null}

          {additionalConsents.map((consent) => {
            const consentKey = String(consent.id ?? consent.slug);
            const fieldName = `consents.${consentKey}`;
            const linkProps = consent.contentUrl
              ? {
                  as: "a",
                  href: consent.contentUrl,
                  target: "_blank",
                  rel: "noopener noreferrer",
                }
              : { as: "span" };

            return (
              <ConsentField key={consentKey}>
                <AppInput
                  formik={formik}
                  name={fieldName}
                  type="checkbox"
                  label={
                    <ConsentLabel>
                      ฉันยอมรับ{" "}
                      <ConsentLink {...linkProps}>
                        {consent.title || consent.slug}
                      </ConsentLink>
                    </ConsentLabel>
                  }
                  // descLabel={
                  //   consent.isRequired !== false
                  //     ? "จำเป็นต้องยอมรับ"
                  //     : consent.description || ""
                  // }
                  required={consent.isRequired !== false}
                  disabled={isLoadingConsents}
                />
                <TextError>{formik.errors.consents?.[consentKey]}</TextError>
              </ConsentField>
            );
          })}

          <SubmitButton type="submit" disabled={formik.isSubmitting}>
            สร้างบัญชีผู้ใช้งาน
          </SubmitButton>
        </Form>

        <FooterText>
          มีบัญชีผู้ใช้งานอยู่แล้ว?{" "}
          <FooterLink href="/login">เข้าสู่ระบบ</FooterLink>
        </FooterText>
      </Card>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        onClose={handleClosePrivacy}
        consent={privacyConsent}
      />

      <TermsOfServiceModal
        open={showTermsModal}
        onClose={handleCloseTerms}
        consent={termsConsent}
      />

      <AlertComponent
        open={errorAlert.open}
        onClose={() => {
          if (errorAlert.onClose) {
            errorAlert.onClose();
          }
          setErrorAlert({ ...errorAlert, open: false });
        }}
        title={errorAlert.title}
        description={errorAlert.description}
        type={errorAlert.type}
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

const Row = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (min-width: 640px) {
    flex-direction: row;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
`;

const Label = styled.label`
  font-size: 0.9rem;
  color: #4a4a4a;
  font-weight: 600;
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
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const FooterText = styled.p`
  margin: 4px 0 0;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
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

const ConsentField = styled.div`
  margin-top: 6px;
`;

const ConsentLabel = styled.span`
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
  font-weight: 500;
  font-size: 1rem;
  color: #4a4a4a;
  line-height: 1.5;

  @media (max-width: 768px) {
    font-size: 0.875rem;
    gap: 4px;
    line-height: 1.6;
  }

  @media (max-width: 480px) {
    font-size: 0.8125rem;
    gap: 3px;
  }
`;

const ConsentLink = styled.button`
  border: none;
  background: transparent;
  padding: 0;
  font-size: inherit;
  color: #007fff;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  word-break: break-word;

  &:hover {
    color: #005fcc;
  }

  @media (max-width: 768px) {
    font-size: 0.875rem;
    text-decoration-thickness: 1px;
  }

  @media (max-width: 480px) {
    font-size: 0.8125rem;
  }
`;

const TextError = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #b91c1c;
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

const HeaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
`;
