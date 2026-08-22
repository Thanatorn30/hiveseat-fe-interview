"use client";

import {
  CloseButton,
  ModalActions,
  ModalContent,
  ModalHeader,
  ModalList,
  ModalLink,
  ModalOverlay,
  ModalParagraph,
  ModalSection,
  ModalSectionTitle,
  ModalSubtitle,
  ModalTitle,
  SecondaryButton,
} from "./LegalModal.styled";

const FALLBACK_UPDATED_AT = "1 ธันวาคม 2568";

export default function PrivacyPolicyModal({ open, onClose, consent }) {
  if (!open) {
    return null;
  }

  const title =
    consent?.title || "นโยบายความเป็นส่วนตัว - Hiveseat";
  const subtitle = consent?.updatedAt
    ? formatThaiDate(consent.updatedAt)
    : FALLBACK_UPDATED_AT;

  const renderDynamicContent = () => {
    if (consent?.content) {
      return (
        <ModalSection>
          <ModalParagraph
            dangerouslySetInnerHTML={{ __html: consent.content }}
          />
        </ModalSection>
      );
    }

    if (consent?.contentUrl) {
      return (
        <ModalSection>
          <ModalParagraph>
            สามารถอ่านรายละเอียดนโยบายความเป็นส่วนตัวได้ที่{" "}
            <ModalLink
              href={consent.contentUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {consent.contentUrl}
            </ModalLink>
          </ModalParagraph>
        </ModalSection>
      );
    }

    return (
      <>
        <ModalSection>
          <ModalSectionTitle>1. บทนำ</ModalSectionTitle>
          <ModalParagraph>
            Hiveseat ("เรา" หรือ "ผู้ให้บริการ") ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน
            นโยบายฉบับนี้อธิบายวิธีการที่เราเก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลเมื่อท่านใช้งานแพลตฟอร์ม
            Hiveseat เพื่อจัดการผังที่นั่งและงานอีเวนต์ โดยเป็นไปตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล
            พ.ศ. 2562 (PDPA)
          </ModalParagraph>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>2. ข้อมูลที่เราเก็บรวบรวม</ModalSectionTitle>
          <ModalParagraph>
            เมื่อท่านลงทะเบียนและใช้งาน Hiveseat เราจะเก็บรวบรวมข้อมูลดังต่อไปนี้:
          </ModalParagraph>
          <ModalList>
            <li>
              ข้อมูลบัญชีผู้ใช้: ชื่อ-นามสกุล, อีเมล, รหัสผ่าน (เก็บแบบเข้ารหัส), เบอร์โทรศัพท์,
              ชื่อบริษัท/องค์กร
            </li>
            <li>
              ข้อมูลการชำระเงิน: ประวัติการทำธุรกรรม (หมายเหตุ: เราใช้ Stripe เป็นผู้ประมวลผลการชำระเงิน
              และไม่ได้จัดเก็บเลขบัตรเครดิตของท่านโดยตรง)
            </li>
            <li>
              ข้อมูลการใช้งาน (Log): IP Address, ประเภทอุปกรณ์ (User Agent), ประวัติการแก้ไขข้อมูล
              (Activity Logs) เพื่อความปลอดภัยและการตรวจสอบระบบ
            </li>
          </ModalList>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>3. เราใช้ข้อมูลของท่านอย่างไร (ฐานทางกฎหมาย)</ModalSectionTitle>
          <ModalList>
            <li>
              เพื่อปฏิบัติตามสัญญา (Contract): ใช้ยืนยันตัวตนในการเข้าสู่ระบบ จัดเตรียมสภาพแวดล้อมในการจัดผังที่นั่ง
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
            ข้อมูลของท่านอาจถูกส่งต่อไปยังผู้ให้บริการโครงสร้างพื้นฐานที่เราไว้วางใจเท่านั้น ได้แก่:
          </ModalParagraph>
          <ModalList>
            <li>ผู้ให้บริการ Cloud Server (เพื่อจัดเก็บข้อมูล)</li>
            <li>ผู้ให้บริการ Payment Gateway (เพื่อตัดบัตรเครดิต)</li>
          </ModalList>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>5. การเก็บรักษาและสิทธิของท่าน</ModalSectionTitle>
          <ModalParagraph>
            เราจะเก็บรักษาข้อมูลของท่านตราบเท่าที่ท่านยังมีบัญชีผู้ใช้กับเรา
            ท่านมีสิทธิในการขอเข้าถึง แก้ไข ขอรับสำเนา หรือขอให้ลบข้อมูลส่วนบุคคลของท่าน
            โดยสามารถติดต่อเราได้ตามช่องทางด้านล่าง
          </ModalParagraph>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>6. ช่องทางการติดต่อ</ModalSectionTitle>
          <ModalParagraph>
            หากท่านมีข้อสงสัยเกี่ยวกับข้อมูลส่วนบุคคล โปรดติดต่อทีมงาน Hiveseat ได้ที่อีเมล: support@hiveseat.com
          </ModalParagraph>
        </ModalSection>
      </>
    );
  };

  return (
    <ModalOverlay
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-title"
    >
      <ModalContent>
        <ModalHeader>
          <div>
            <ModalTitle id="privacy-policy-title">{title}</ModalTitle>
            <ModalSubtitle>อัปเดตล่าสุด: {subtitle}</ModalSubtitle>
          </div>
          <CloseButton
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างนโยบายความเป็นส่วนตัว"
          >
            ×
          </CloseButton>
        </ModalHeader>

        {renderDynamicContent()}

        <ModalActions>
          <SecondaryButton type="button" onClick={onClose}>
            ปิด
          </SecondaryButton>
        </ModalActions>
      </ModalContent>
    </ModalOverlay>
  );
}

function formatThaiDate(dateString) {
  try {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return FALLBACK_UPDATED_AT;
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return FALLBACK_UPDATED_AT;
  }
}

