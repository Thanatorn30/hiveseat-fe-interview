"use client";

import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import styled from "styled-components";

const FALLBACK_UPDATED_AT = "1 ธันวาคม 2568";

export default function PolicyPage() {
  const params = useParams();
  const router = useRouter();
  const policyId = params?.id;

  const formatThaiDate = (dateString) => {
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
  };

  const renderPrivacyPolicyContent = () => (
    <>
      <Section>
        <SectionTitle>1. บทนำ</SectionTitle>
        <Paragraph>
          Hiveseat ("เรา" หรือ "ผู้ให้บริการ")
          ให้ความสำคัญอย่างยิ่งต่อการคุ้มครองข้อมูลส่วนบุคคลของท่าน
          นโยบายฉบับนี้อธิบายวิธีการที่เราเก็บรวบรวม ใช้
          และเปิดเผยข้อมูลส่วนบุคคลเมื่อท่านใช้งานแพลตฟอร์ม Hiveseat
          เพื่อจัดการผังที่นั่งและงานอีเวนต์
          โดยเป็นไปตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
        </Paragraph>
      </Section>

      <Section>
        <SectionTitle>2. ข้อมูลที่เราเก็บรวบรวม</SectionTitle>
        <Paragraph>
          เมื่อท่านลงทะเบียนและใช้งาน Hiveseat เราจะเก็บรวบรวมข้อมูลดังต่อไปนี้:
        </Paragraph>
        <List>
          <li>
            ข้อมูลบัญชีผู้ใช้: ชื่อ-นามสกุล, อีเมล, รหัสผ่าน (เก็บแบบเข้ารหัส),
            เบอร์โทรศัพท์, ชื่อบริษัท/องค์กร
          </li>
          <li>
            ข้อมูลการชำระเงิน: ประวัติการทำธุรกรรม (หมายเหตุ: เราใช้ Stripe
            เป็นผู้ประมวลผลการชำระเงิน
            และไม่ได้จัดเก็บเลขบัตรเครดิตของท่านโดยตรง)
          </li>
          <li>
            ข้อมูลการใช้งาน (Log): IP Address, ประเภทอุปกรณ์ (User Agent),
            ประวัติการแก้ไขข้อมูล (Activity Logs)
            เพื่อความปลอดภัยและการตรวจสอบระบบ
          </li>
        </List>
      </Section>

      <Section>
        <SectionTitle>
          3. เราใช้ข้อมูลของท่านอย่างไร (ฐานทางกฎหมาย)
        </SectionTitle>
        <List>
          <li>
            เพื่อปฏิบัติตามสัญญา (Contract): ใช้ยืนยันตัวตนในการเข้าสู่ระบบ
            จัดเตรียมสภาพแวดล้อมในการจัดผังที่นั่ง และดำเนินการชำระค่าบริการ
          </li>
          <li>
            เพื่อประโยชน์โดยชอบด้วยกฎหมาย (Legitimate Interest):
            รักษาความปลอดภัยของระบบ (Audit Trail) ป้องกันการทุจริต
            และวิเคราะห์การใช้งานเพื่อปรับปรุงประสบการณ์ของผู้ใช้
          </li>
        </List>
      </Section>

      <Section>
        <SectionTitle>4. การเปิดเผยข้อมูล</SectionTitle>
        <Paragraph>
          เราจะไม่ขายข้อมูลส่วนบุคคลของท่านให้แก่บุคคลภายนอก
          ข้อมูลของท่านอาจถูกส่งต่อไปยังผู้ให้บริการโครงสร้างพื้นฐานที่เราไว้วางใจเท่านั้น
          ได้แก่:
        </Paragraph>
        <List>
          <li>ผู้ให้บริการ Cloud Server (เพื่อจัดเก็บข้อมูล)</li>
          <li>ผู้ให้บริการ Payment Gateway (เพื่อตัดบัตรเครดิต)</li>
        </List>
      </Section>

      <Section>
        <SectionTitle>5. การเก็บรักษาและสิทธิของท่าน</SectionTitle>
        <Paragraph>
          เราจะเก็บรักษาข้อมูลของท่านตราบเท่าที่ท่านยังมีบัญชีผู้ใช้กับเรา
          ท่านมีสิทธิในการขอเข้าถึง แก้ไข ขอรับสำเนา
          หรือขอให้ลบข้อมูลส่วนบุคคลของท่าน
          โดยสามารถติดต่อเราได้ตามช่องทางด้านล่าง
        </Paragraph>
      </Section>

      <Section>
        <SectionTitle>6. ช่องทางการติดต่อ</SectionTitle>
        <Paragraph>
          หากท่านมีข้อสงสัยเกี่ยวกับข้อมูลส่วนบุคคล โปรดติดต่อทีมงาน Hiveseat
          ได้ที่อีเมล: support@hiveseat.com
        </Paragraph>
      </Section>
    </>
  );

  const renderTermsOfServiceContent = () => (
    <>
      <Section>
        <SectionTitle>1. ข้อตกลงทั่วไป</SectionTitle>
        <Paragraph>
          ยินดีต้อนรับสู่ Hiveseat
          การสมัครเข้าใช้งานถือว่าท่านยอมรับข้อตกลงและเงื่อนไขฉบับนี้โดยสมบูรณ์
          หากท่านไม่ยอมรับเงื่อนไข โปรดระงับการใช้งานทันที
        </Paragraph>
      </Section>

      <Section>
        <SectionTitle>
          2. บทบาทหน้าที่ทางกฎหมาย (Data Processing Agreement)
        </SectionTitle>
        <Paragraph>
          เพื่อความชัดเจนตามกฎหมาย PDPA ในส่วนของข้อมูลรายชื่อแขก (Guest Data)
          ที่ท่านนำเข้าสู่ระบบ:
        </Paragraph>
        <List>
          <li>
            ท่าน (ผู้จัดงาน/Admin): ตกลงรับสถานะเป็น "ผู้ควบคุมข้อมูลส่วนบุคคล"
            (Data Controller)
            ซึ่งมีอำนาจตัดสินใจเกี่ยวกับการรวบรวมและใช้ข้อมูลแขกของท่าน
          </li>
          <li>
            Hiveseat: ตกลงรับสถานะเป็น "ผู้ประมวลผลข้อมูลส่วนบุคคล" (Data
            Processor) ซึ่งทำหน้าที่จัดเก็บและประมวลผลข้อมูลตามคำสั่งของท่าน
            (เพื่อการจัดผังที่นั่งและเช็คอิน) เท่านั้น
          </li>
        </List>
      </Section>

      <Section>
        <SectionTitle>3. การรับรองข้อมูล (Warranties)</SectionTitle>
        <Paragraph>
          ท่านรับรองว่าข้อมูลรายชื่อแขก, เบอร์โทรศัพท์,
          หรือข้อมูลอื่นใดที่ท่านนำเข้า (Import) สู่ Hiveseat
          เป็นข้อมูลที่ท่านได้รับความยินยอมจากเจ้าของข้อมูลอย่างถูกต้องตามกฎหมาย
          หรือมีฐานทางกฎหมายรองรับ Hiveseat จะไม่รับผิดชอบต่อความเสียหายใดๆ
          ที่เกิดจากการที่ท่านนำข้อมูลเข้าสู่ระบบโดยปราศจากความยินยอม
        </Paragraph>
      </Section>

      <Section>
        <SectionTitle>4. ข้อจำกัดความรับผิด</SectionTitle>
        <Paragraph>
          Hiveseat ให้บริการ "ตามสภาพ" (As-is)
          เราพยายามอย่างเต็มที่เพื่อให้ระบบเสถียรและปลอดภัย
          แต่ไม่สามารถรับประกันได้ว่าจะไม่มีข้อผิดพลาดเกิดขึ้นเลย
          เราจะไม่รับผิดชอบต่อความเสียหายทางอ้อม
          หรือความเสียหายจากการสูญหายของข้อมูลที่เกิดจากเหตุสุดวิสัย
        </Paragraph>
      </Section>
    </>
  );

  const getPageContent = () => {
    if (policyId === "policy-2025") {
      return {
        title: "นโยบายความเป็นส่วนตัว - Hiveseat",
        content: renderPrivacyPolicyContent(),
      };
    } else if (policyId === "pdpa-marketing-2025") {
      return {
        title: "ข้อตกลงการใช้งานและสัญญาประมวลผลข้อมูลส่วนบุคคล",
        content: renderTermsOfServiceContent(),
      };
    }
    return null;
  };

  const pageContent = getPageContent();

  if (!pageContent) {
    return (
      <PageRoot>
        <PageContent>
          <PageTitle>ไม่พบหน้าที่ต้องการ</PageTitle>
          <BackButton onClick={() => router.back()}>กลับ</BackButton>
        </PageContent>
      </PageRoot>
    );
  }

  return (
    <PageRoot>
      <PageContent>
        <PageHeader>
          <PageTitle>{pageContent.title}</PageTitle>
          <PageSubtitle>อัปเดตล่าสุด: {FALLBACK_UPDATED_AT}</PageSubtitle>
        </PageHeader>

        {pageContent.content}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "24px",
          }}
        >
          <BackButton onClick={() => router.push("/")}>กลับ</BackButton>
        </div>
      </PageContent>
    </PageRoot>
  );
}

const PageRoot = styled.div`
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  background: #ffffff;
`;

const PageContent = styled.div`
  width: 100%;
  padding: 40px 0px;
  /* max-width: 720px; */
  background: #ffffff;
  /* border-radius: 24px; */
  /* padding: 32px; */
  /* box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1); */
  display: flex;
  flex-direction: column;
  gap: 24px;
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }

  /* @media (max-width: 768px) {
    padding: 24px 20px;
    border-radius: 16px;
  } */
`;

const PageHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;

const PageTitle = styled.h1`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #1a2b5b;
  text-align: center;

  @media (max-width: 768px) {
    font-size: 1.625rem;
  }
`;

const PageSubtitle = styled.p`
  color: #4a4a4a;
  font-size: 1rem;
  margin: 0;
`;

const BackButton = styled.button`
  width: fit-content;
  padding: 6px 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #ffffff;
  color: #007fff;

  &:hover {
    opacity: 0.95;
    background: #0056b3;
    color: #ffffff;
  }

  &:disabled {
    background: #007fff;
    color: #ffffff;
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  color: #1a2b5b;
  font-weight: 600;
`;

const Paragraph = styled.p`
  margin: 0;
  color: #4a4a4a;
  line-height: 1.6;
`;

const List = styled.ul`
  margin: 0;
  padding-left: 20px;
  color: #4a4a4a;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;
