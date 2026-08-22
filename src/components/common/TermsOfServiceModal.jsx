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

export default function TermsOfServiceModal({ open, onClose, consent }) {
  if (!open) {
    return null;
  }

  const title =
    consent?.title || "ข้อตกลงการใช้งานและสัญญาประมวลผลข้อมูลส่วนบุคคล";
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
            สามารถอ่านรายละเอียดข้อตกลงได้ที่{" "}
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
          <ModalSectionTitle>1. ข้อตกลงทั่วไป</ModalSectionTitle>
          <ModalParagraph>
            ยินดีต้อนรับสู่ Hiveseat การสมัครเข้าใช้งานถือว่าท่านยอมรับข้อตกลงและเงื่อนไขฉบับนี้โดยสมบูรณ์
            หากท่านไม่ยอมรับเงื่อนไข โปรดระงับการใช้งานทันที
          </ModalParagraph>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>
            2. บทบาทหน้าที่ทางกฎหมาย (Data Processing Agreement)
          </ModalSectionTitle>
          <ModalParagraph>
            เพื่อความชัดเจนตามกฎหมาย PDPA ในส่วนของข้อมูลรายชื่อแขก (Guest Data) ที่ท่านนำเข้าสู่ระบบ:
          </ModalParagraph>
          <ModalList>
            <li>
              ท่าน (ผู้จัดงาน/Admin): ตกลงรับสถานะเป็น "ผู้ควบคุมข้อมูลส่วนบุคคล" (Data Controller)
              ซึ่งมีอำนาจตัดสินใจเกี่ยวกับการรวบรวมและใช้ข้อมูลแขกของท่าน
            </li>
            <li>
              Hiveseat: ตกลงรับสถานะเป็น "ผู้ประมวลผลข้อมูลส่วนบุคคล" (Data Processor)
              ซึ่งทำหน้าที่จัดเก็บและประมวลผลข้อมูลตามคำสั่งของท่าน (เพื่อการจัดผังที่นั่งและเช็คอิน) เท่านั้น
            </li>
          </ModalList>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>3. การรับรองข้อมูล (Warranties)</ModalSectionTitle>
          <ModalParagraph>
            ท่านรับรองว่าข้อมูลรายชื่อแขก, เบอร์โทรศัพท์, หรือข้อมูลอื่นใดที่ท่านนำเข้า (Import) สู่ Hiveseat
            เป็นข้อมูลที่ท่านได้รับความยินยอมจากเจ้าของข้อมูลอย่างถูกต้องตามกฎหมาย หรือมีฐานทางกฎหมายรองรับ
            Hiveseat จะไม่รับผิดชอบต่อความเสียหายใดๆ ที่เกิดจากการที่ท่านนำข้อมูลเข้าสู่ระบบโดยปราศจากความยินยอม
          </ModalParagraph>
        </ModalSection>

        <ModalSection>
          <ModalSectionTitle>4. ข้อจำกัดความรับผิด</ModalSectionTitle>
          <ModalParagraph>
            Hiveseat ให้บริการ "ตามสภาพ" (As-is) เราพยายามอย่างเต็มที่เพื่อให้ระบบเสถียรและปลอดภัย
            แต่ไม่สามารถรับประกันได้ว่าจะไม่มีข้อผิดพลาดเกิดขึ้นเลย
            เราจะไม่รับผิดชอบต่อความเสียหายทางอ้อม หรือความเสียหายจากการสูญหายของข้อมูลที่เกิดจากเหตุสุดวิสัย
          </ModalParagraph>
        </ModalSection>
      </>
    );
  };

  return (
    <ModalOverlay
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-service-title"
    >
      <ModalContent>
        <ModalHeader>
          <div>
            <ModalTitle id="terms-service-title">{title}</ModalTitle>
            <ModalSubtitle>อัปเดตล่าสุด: {subtitle}</ModalSubtitle>
          </div>
          <CloseButton
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างข้อตกลงการใช้งาน"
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

