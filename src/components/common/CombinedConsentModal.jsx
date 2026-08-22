"use client";

import styled from "styled-components";
import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import {
  CloseButton,
  ModalActions,
  ModalContent,
  ModalHeader,
  ModalLink,
  ModalList,
  ModalOverlay,
  ModalParagraph,
  ModalSection,
  ModalSectionTitle,
  ModalSubtitle,
  ModalTitle,
  SecondaryButton,
} from "./LegalModal.styled";
import AppInput from "@/components/formComponent/AppInput";
import PrivacyPolicyModal from "@/components/common/PrivacyPolicyModal";
import TermsOfServiceModal from "@/components/common/TermsOfServiceModal";
import { fetchIpAddress } from "@/services/api/module/ip-address";
import { getConsentMasters } from "@/services/api/module/consentMaster";
import { createPdpaConsent } from "@/services/api/module/pdpaConsents";
import { getAdminMe, updateAdmin } from "@/services/api/module/admin";
import { updateSubAdmin, getSubAdminMe } from "@/services/api/module/subAdmin";

const FALLBACK_UPDATED_AT = "1 ธันวาคม 2568";
const CONSENT_SLUGS = {
  privacy: "privacy-policy",
  terms: "terms-of-service",
};

/**
 * Decode JWT token เพื่อดู role
 */
function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

export default function CombinedConsentModal({
  open,
  onClose,
  privacyConsent,
  termsConsent,
  formik,
  isSaving,
  onSave,
  adminId,
  onSuccess,
}) {
  const [consentList, setConsentList] = useState([]);
  const [isLoadingConsents, setIsLoadingConsents] = useState(false);
  const [ipAddress, setIpAddress] = useState("");
  const [userAgent, setUserAgent] = useState("");
  const [isSubmittingConsent, setIsSubmittingConsent] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const router = useRouter();
  const [resolvedAdminId, setResolvedAdminId] = useState(adminId ?? null);
  const [isSubAdmin, setIsSubAdmin] = useState(false);
  const [parentAdminId, setParentAdminId] = useState(null);
  
  useEffect(() => {
    setResolvedAdminId(adminId ?? null);
    
    // ตรวจสอบ role จาก token ถ้ามี adminId แล้ว
    if (adminId && typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        const decoded = decodeToken(token);
        const userRole = decoded?.role;
        const isSubAdminUser = userRole === "subadmin" || userRole === "subAdmin";
        setIsSubAdmin(isSubAdminUser);
        
        // ถ้าเป็น subadmin ให้ดึง parentAdminId จาก token
        if (isSubAdminUser) {
          setParentAdminId(decoded?.parentAdminId || null);
        }
      }
    }
  }, [adminId]);

  useEffect(() => {
    if (!open || adminId) {
      return;
    }
    let isMounted = true;
    (async () => {
      try {
        // ตรวจสอบ role จาก token ก่อน
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        let shouldUseSubAdmin = false;
        let decodedParentAdminId = null;
        
        if (token) {
          const decoded = decodeToken(token);
          const userRole = decoded?.role;
          shouldUseSubAdmin = userRole === "subadmin" || userRole === "subAdmin";
          if (shouldUseSubAdmin) {
            decodedParentAdminId = decoded?.parentAdminId || null;
          }
        }
        
        if (shouldUseSubAdmin) {
          const subAdminData = await getSubAdminMe();
          if (isMounted) {
            setResolvedAdminId(subAdminData?.data?.id ?? subAdminData?.id ?? null);
            setIsSubAdmin(true);
            // ดึง parentAdminId จาก response หรือ token
            setParentAdminId(
              subAdminData?.data?.adminId ??
                subAdminData?.adminId ??
                decodedParentAdminId ??
                null
            );
          }
        } else {
          const adminData = await getAdminMe();
          if (isMounted) {
            setResolvedAdminId(adminData?.id ?? null);
            setIsSubAdmin(false);
            setParentAdminId(null);
          }
        }
      } catch (error) {
        console.error("CombinedConsentModal: cannot fetch user id", error);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [open, adminId]);


  useEffect(() => {
    if (!open) {
      return;
    }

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
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleFetchIpAddress = async () => {
      try {
        const response = await fetchIpAddress();
        if (typeof response === "string") {
          setIpAddress(response);
        } else if (response?.ip) {
          setIpAddress(response.ip);
        }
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

    handleFetchIpAddress();
    handleFetchUserAgent();
  }, [open]);

  const resolvedConsentList = consentList.length ? consentList : [];

  const resolvedPrivacyConsent = useMemo(() => {
    if (privacyConsent) {
      return privacyConsent;
    }
    return (
      resolvedConsentList.find(
        (consent) => consent.slug === CONSENT_SLUGS.privacy
      ) || null
    );
  }, [privacyConsent, resolvedConsentList]);

  const resolvedTermsConsent = useMemo(() => {
    if (termsConsent) {
      return termsConsent;
    }
    return (
      resolvedConsentList.find(
        (consent) => consent.slug === CONSENT_SLUGS.terms
      ) || null
    );
  }, [termsConsent, resolvedConsentList]);

  const additionalConsents = useMemo(() => {
    return resolvedConsentList.filter(
      (consent) =>
        consent.slug !== CONSENT_SLUGS.privacy &&
        consent.slug !== CONSENT_SLUGS.terms
    );
  }, [resolvedConsentList]);

  const internalInitialValues = useMemo(() => {
    const consentMap = additionalConsents.reduce((acc, consent) => {
      const consentKey = String(consent.id ?? consent.slug);
      acc[consentKey] = false;
      return acc;
    }, {});

    return {
      acceptPrivacy: false,
      acceptTerms: false,
      consents: consentMap,
    };
  }, [additionalConsents]);

  const internalFormik = useFormik({
    initialValues: internalInitialValues,
    enableReinitialize: true,
    onSubmit: () => {},
  });

  const activeFormik = formik ?? internalFormik;

  const formValues = activeFormik?.values || {};

  const isPrivacyRequired =
    resolvedPrivacyConsent?.isRequired !== false &&
    Boolean(resolvedPrivacyConsent);
  const isTermsRequired =
    resolvedTermsConsent?.isRequired !== false && Boolean(resolvedTermsConsent);

  const hasUnacceptedRequiredAdditional = additionalConsents.some((consent) => {
    if (consent.isRequired === false) {
      return false;
    }
    const consentKey = String(consent.id ?? consent.slug);
    return !formValues?.consents?.[consentKey];
  });

  const shouldDisableAccept =
    isSaving ||
    isSubmittingConsent ||
    (isPrivacyRequired && !formValues.acceptPrivacy) ||
    (isTermsRequired && !formValues.acceptTerms) ||
    hasUnacceptedRequiredAdditional;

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

  const handleAccept = async () => {
    if (!resolvedAdminId) {
      console.error("CombinedConsentModal: adminId is required to update PDPA status");
      return;
    }
    const acceptedConsentIds = [];

    if (
      resolvedPrivacyConsent?.id &&
      formValues.acceptPrivacy &&
      resolvedPrivacyConsent.isActive !== false
    ) {
      acceptedConsentIds.push(String(resolvedPrivacyConsent.id));
    }

    if (
      resolvedTermsConsent?.id &&
      formValues.acceptTerms &&
      resolvedTermsConsent.isActive !== false
    ) {
      acceptedConsentIds.push(String(resolvedTermsConsent.id));
    }

    additionalConsents.forEach((consent) => {
      const consentKey = String(consent.id ?? consent.slug);
      if (consent.isActive === false) {
        return;
      }
      if (activeFormik?.values?.consents?.[consentKey]) {
        acceptedConsentIds.push(consentKey);
      }
    });

    const uniqueAcceptedIds = Array.from(new Set(acceptedConsentIds));

    if (!uniqueAcceptedIds.length) {
      console.warn("CombinedConsentModal: ไม่มีรายการความยินยอมที่ถูกเลือก");
      setIsSubmittingConsent(false);
      return;
    }

    // ถ้าเป็น subadmin ให้ใช้ parentAdminId สำหรับ createPdpaConsent
    // แต่ใช้ resolvedAdminId (subadmin ID) สำหรับ updateSubAdmin
    const adminIdForConsent = isSubAdmin && parentAdminId 
      ? parentAdminId 
      : resolvedAdminId;

    const payloadPdpa = uniqueAcceptedIds.map((consentMasterId) => ({
      consentMasterId,
      isAccepted: true,
      ipAddress: ipAddress?.trim?.() || "",
      userAgent: userAgent || "",
      actionTimestamp: new Date().toISOString(),
      channel: "web-dashboard",
      adminId: adminIdForConsent,
    }));
    setIsSubmittingConsent(true);
    try {
      const response = await createPdpaConsent(payloadPdpa);
      if (response.message === "success") {
        // ถ้าเป็น subadmin ให้เรียก updateSubAdmin, ถ้าไม่ใช่ให้เรียก updateAdmin
        if (isSubAdmin) {
          await updateSubAdmin(resolvedAdminId, { isAcceptPdpa: true });
        } else {
          await updateAdmin(resolvedAdminId, { isAcceptPdpa: true });
        }
        if (onSuccess) {
          await onSuccess();
        }
        
        onClose();
        router.push("/dashboard");
      }
    } catch (error) {
      console.error("CombinedConsentModal: createPdpaConsent error", error);
      throw error;
    } finally {
      setIsSubmittingConsent(false);
    }
  };

  if (!open) {
    return null;
  }

  return (
    <ModalOverlay
      role="dialog"
      aria-modal="true"
      aria-labelledby="combined-consent-modal"
    >
      <ModalContent>
        <ModalHeader>
          <ModalContainer>
            <ModalTitle id="combined-consent-modal">
              ข้อมูลนโยบายความเป็นส่วนตัวและข้อตกลง
            </ModalTitle>
            <ModalSection>
              <ModalSectionTitle>1. บทนำ</ModalSectionTitle>
              <ModalParagraph>
                Hiveseat ("เรา" หรือ "ผู้ให้บริการ")
                ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน
                นโยบายฉบับนี้อธิบายวิธีการที่เราเก็บรวบรวม ใช้
                และเปิดเผยข้อมูลส่วนบุคคลเมื่อท่านใช้งานแพลตฟอร์ม Hiveseat
                เพื่อจัดการผังที่นั่งและงานอีเวนต์
                โดยเป็นไปตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562
                (PDPA)
              </ModalParagraph>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>2. ข้อมูลที่เราเก็บรวบรวม</ModalSectionTitle>
              <ModalParagraph>
                เมื่อท่านลงทะเบียนและใช้งาน Hiveseat
                เราจะเก็บรวบรวมข้อมูลดังต่อไปนี้:
              </ModalParagraph>
              <ModalList>
                <li>
                  ข้อมูลบัญชีผู้ใช้: ชื่อ-นามสกุล, อีเมล, รหัสผ่าน
                  (เก็บแบบเข้ารหัส), เบอร์โทรศัพท์, ชื่อบริษัท/องค์กร
                </li>
                <li>
                  ข้อมูลการชำระเงิน: ประวัติการทำธุรกรรม (หมายเหตุ: เราใช้
                  Stripe เป็นผู้ประมวลผลการชำระเงิน
                  และไม่ได้จัดเก็บเลขบัตรเครดิตของท่านโดยตรง)
                </li>
                <li>
                  ข้อมูลการใช้งาน (Log): IP Address, ประเภทอุปกรณ์ (User Agent),
                  ประวัติการแก้ไขข้อมูล (Activity Logs)
                  เพื่อความปลอดภัยและการตรวจสอบระบบ
                </li>
              </ModalList>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>
                3. เราใช้ข้อมูลของท่านอย่างไร (ฐานทางกฎหมาย)
              </ModalSectionTitle>
              <ModalList>
                <li>
                  เพื่อปฏิบัติตามสัญญา (Contract):
                  ใช้ยืนยันตัวตนในการเข้าสู่ระบบ
                  จัดเตรียมสภาพแวดล้อมในการจัดผังที่นั่ง
                  และดำเนินการชำระค่าบริการ
                </li>
                <li>
                  เพื่อประโยชน์โดยชอบด้วยกฎหมาย (Legitimate Interest):
                  รักษาความปลอดภัยของระบบ (Audit Trail) ป้องกันการทุจริต
                  และวิเคราะห์การใช้งานเพื่อปรับปรุงประสบการณ์ของผู้ใช้
                </li>
              </ModalList>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>4. การเปิดเผยข้อมูล</ModalSectionTitle>
              <ModalParagraph>
                เราจะไม่ขายข้อมูลส่วนบุคคลของท่านให้แก่บุคคลภายนอก
                ข้อมูลของท่านอาจถูกส่งต่อไปยังผู้ให้บริการโครงสร้างพื้นฐานที่เราไว้วางใจเท่านั้น
                ได้แก่:
              </ModalParagraph>
              <ModalList>
                <li>ผู้ให้บริการ Cloud Server (เพื่อจัดเก็บข้อมูล)</li>
                <li>ผู้ให้บริการ Payment Gateway (เพื่อตัดบัตรเครดิต)</li>
              </ModalList>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>
                5. การเก็บรักษาและสิทธิของท่าน
              </ModalSectionTitle>
              <ModalParagraph>
                เราจะเก็บรักษาข้อมูลของท่านตราบเท่าที่ท่านยังมีบัญชีผู้ใช้กับเรา
                ท่านมีสิทธิในการขอเข้าถึง แก้ไข ขอรับสำเนา
                หรือขอให้ลบข้อมูลส่วนบุคคลของท่าน
                โดยสามารถติดต่อเราได้ตามช่องทางด้านล่าง
              </ModalParagraph>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>6. ช่องทางการติดต่อ</ModalSectionTitle>
              <ModalParagraph>
                หากท่านมีข้อสงสัยเกี่ยวกับข้อมูลส่วนบุคคล โปรดติดต่อทีมงาน
                Hiveseat ได้ที่อีเมล: support@hiveseat.com
              </ModalParagraph>
            </ModalSection>
          </ModalContainer>

          <ModalSeparator />

          <ModalContainer>
            <ModalTitle id="combined-consent-modal">
              ข้อตกลงการใช้งานและสัญญาประมวลผลข้อมูลส่วนบุคคล
            </ModalTitle>
            <ModalSection>
              <ModalSectionTitle>1. ข้อตกลงทั่วไป</ModalSectionTitle>
              <ModalParagraph>
                ยินดีต้อนรับสู่ Hiveseat
                การสมัครเข้าใช้งานถือว่าท่านยอมรับข้อตกลงและเงื่อนไขฉบับนี้โดยสมบูรณ์
                หากท่านไม่ยอมรับเงื่อนไข โปรดระงับการใช้งานทันที
              </ModalParagraph>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>
                2. บทบาทหน้าที่ทางกฎหมาย (Data Processing Agreement)
              </ModalSectionTitle>
              <ModalParagraph>
                เพื่อความชัดเจนตามกฎหมาย PDPA ในส่วนของข้อมูลรายชื่อแขก (Guest
                Data) ที่ท่านนำเข้าสู่ระบบ:
              </ModalParagraph>
              <ModalList>
                <li>
                  ท่าน (ผู้จัดงาน/Admin): ตกลงรับสถานะเป็น
                  "ผู้ควบคุมข้อมูลส่วนบุคคล" (Data Controller)
                  ซึ่งมีอำนาจตัดสินใจเกี่ยวกับการรวบรวมและใช้ข้อมูลแขกของท่าน
                </li>
                <li>
                  Hiveseat: ตกลงรับสถานะเป็น "ผู้ประมวลผลข้อมูลส่วนบุคคล" (Data
                  Processor)
                  ซึ่งทำหน้าที่จัดเก็บและประมวลผลข้อมูลตามคำสั่งของท่าน
                  (เพื่อการจัดผังที่นั่งและเช็คอิน) เท่านั้น
                </li>
              </ModalList>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>
                3. การรับรองข้อมูล (Warranties)
              </ModalSectionTitle>
              <ModalParagraph>
                ท่านรับรองว่าข้อมูลรายชื่อแขก, เบอร์โทรศัพท์,
                หรือข้อมูลอื่นใดที่ท่านนำเข้า (Import) สู่ Hiveseat
                เป็นข้อมูลที่ท่านได้รับความยินยอมจากเจ้าของข้อมูลอย่างถูกต้องตามกฎหมาย
                หรือมีฐานทางกฎหมายรองรับ Hiveseat
                จะไม่รับผิดชอบต่อความเสียหายใดๆ
                ที่เกิดจากการที่ท่านนำข้อมูลเข้าสู่ระบบโดยปราศจากความยินยอม
              </ModalParagraph>
            </ModalSection>

            <ModalSection>
              <ModalSectionTitle>4. ข้อจำกัดความรับผิด</ModalSectionTitle>
              <ModalParagraph>
                Hiveseat ให้บริการ "ตามสภาพ" (As-is)
                เราพยายามอย่างเต็มที่เพื่อให้ระบบเสถียรและปลอดภัย
                แต่ไม่สามารถรับประกันได้ว่าจะไม่มีข้อผิดพลาดเกิดขึ้นเลย
                เราจะไม่รับผิดชอบต่อความเสียหายทางอ้อม
                หรือความเสียหายจากการสูญหายของข้อมูลที่เกิดจากเหตุสุดวิสัย
              </ModalParagraph>
            </ModalSection>
          </ModalContainer>
        </ModalHeader>

        <ConsentActions>
          {resolvedPrivacyConsent ? (
            <ConsentField>
              <AppInput
                formik={activeFormik}
                name="acceptPrivacy"
                type="checkbox"
                label={
                  <ConsentLabel>
                    ฉันยอมรับ{" "}
                    <ConsentLink type="button" onClick={handleOpenPrivacy}>
                      {resolvedPrivacyConsent?.title || "นโยบายความเป็นส่วนตัว"}
                    </ConsentLink>
                  </ConsentLabel>
                }
                descLabel={
                  resolvedPrivacyConsent.isRequired !== false
                    ? "จำเป็นต้องยอมรับก่อนดำเนินการต่อ"
                    : ""
                }
                disabled={isLoadingConsents || isSubmittingConsent}
              />
            </ConsentField>
          ) : null}

          {resolvedTermsConsent ? (
            <ConsentField>
              <AppInput
                formik={activeFormik}
                name="acceptTerms"
                type="checkbox"
                label={
                  <ConsentLabel>
                    ฉันยอมรับ{" "}
                    <ConsentLink type="button" onClick={handleOpenTerms}>
                      {resolvedTermsConsent?.title ||
                        "ข้อตกลงการใช้งานและสัญญาประมวลผลข้อมูลส่วนบุคคล"}
                    </ConsentLink>
                  </ConsentLabel>
                }
                descLabel={
                  resolvedTermsConsent.isRequired !== false
                    ? "จำเป็นต้องยอมรับก่อนดำเนินการต่อ"
                    : ""
                }
                disabled={isLoadingConsents || isSubmittingConsent}
              />
            </ConsentField>
          ) : null}

          {additionalConsents.map((consent) => {
            const consentKey = String(consent.id ?? consent.slug);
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
                  formik={activeFormik}
                  name={`consents.${consentKey}`}
                  type="checkbox"
                  label={
                    <ConsentLabel>
                      ฉันยอมรับ
                      {consent.title || consent.slug}
                      {/* <ConsentLink>
                      </ConsentLink> */}
                    </ConsentLabel>
                  }
                  required={consent.isRequired !== false}
                  // descLabel={
                  //   consent.isRequired !== false
                  //     ? "จำเป็นต้องยอมรับ"
                  //     : consent.description || ""
                  // }
                  disabled={isLoadingConsents || isSubmittingConsent}
                />
              </ConsentField>
            );
          })}
        </ConsentActions>
        <ModalActions>
          <SecondaryButton
            type="button"
            onClick={handleAccept}
            disabled={shouldDisableAccept}
          >
            ยอมรับ
          </SecondaryButton>
        </ModalActions>
      </ModalContent>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        onClose={handleClosePrivacy}
        consent={resolvedPrivacyConsent}
      />

      <TermsOfServiceModal
        open={showTermsModal}
        onClose={handleCloseTerms}
        consent={resolvedTermsConsent}
      />
    </ModalOverlay>
  );
}

const ModalSeparator = styled.div`
  width: 100%;
  height: 1px;
  background-color: #e5e7eb;
  margin: 16px 0;

  @media (max-width: 768px) {
    margin: 12px 0;
  }

  @media (max-width: 480px) {
    margin: 10px 0;
  }
`;

const ConsentActions = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 12px;

  @media (max-width: 768px) {
    gap: 10px;
    margin-top: 10px;
  }

  @media (max-width: 480px) {
    gap: 8px;
    margin-top: 8px;
  }
`;

const ConsentField = styled.div`
  margin-top: 6px;

  @media (max-width: 480px) {
    margin-top: 4px;
  }
`;

const ConsentLabel = styled.span`
  display: inline-flex;
  gap: 6px;
  flex-wrap: wrap;
  font-weight: 500;
  color: #111827;
  font-size: 0.9rem;
  line-height: 1.5;
  word-break: break-word;

  @media (max-width: 768px) {
    font-size: 0.875rem;
    gap: 4px;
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
  /* color: #007fff; */
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;

  &:hover {
    color: #005fcc;
  }

  @media (max-width: 480px) {
    font-size: 0.8125rem;
  }
`;


const ModalContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;

  @media (max-width: 768px) {
    gap: 10px;
  }

  @media (max-width: 480px) {
    gap: 8px;
  }
`;
