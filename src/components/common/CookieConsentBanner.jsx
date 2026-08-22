"use client";

import CookieConsent, { Cookies } from "react-cookie-consent";
import styled from "styled-components";

const COOKIE_NAME = "hiveseat-cookie-consent";

/**
 * แสดงแบนเนอร์แจ้งเตือนการใช้คุกกี้
 */
export default function CookieConsentBanner() {
  if (typeof window === "undefined") {
    return null;
  }

  return (
    <CookieConsent
      location="bottom"
      buttonText="ยอมรับคุกกี้"
      declineButtonText="ปฏิเสธ"
      cookieName={COOKIE_NAME}
      style={bannerStyle}
      buttonStyle={acceptButtonStyle}
      declineButtonStyle={declineButtonStyle}
      expires={365}
      enableDeclineButton
      flipButtons
      overlay
      disableButtonStyles
      onDecline={() => Cookies.remove(COOKIE_NAME)}
    >
      <BannerContent>
        <Title>เราใช้คุกกี้เพื่อพัฒนาประสบการณ์ของคุณ</Title>
        <Description>
          ระบบของเราจะจัดเก็บคุกกี้เพื่อจดจำการตั้งค่าของคุณ วิเคราะห์การใช้งาน
          และให้บริการได้อย่างราบรื่น หากคุณยอมรับคุกกี้
          ระบบจะทำงานได้เต็มประสิทธิภาพมากขึ้น
        </Description>
      </BannerContent>
    </CookieConsent>
  );
}

const bannerStyle = {
  background: "#111827",
  color: "#f9fafb",
  borderRadius: "16px",
  maxWidth: "960px",
  margin: "0 auto 16px auto",
  left: 0,
  right: 0,
};

const acceptButtonStyle = {
  background: "#10b981",
  color: "#ffffff",
  borderRadius: "999px",
  padding: "10px 18px",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

const declineButtonStyle = {
  background: "transparent",
  color: "#f9fafb",
  borderRadius: "999px",
  padding: "10px 18px",
  fontWeight: 600,
  border: "1px solid rgba(255,255,255,0.4)",
  cursor: "pointer",
  marginRight: "12px",
};

const BannerContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 620px;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  color: #f9fafb;
`;

const Description = styled.p`
  margin: 0;
  font-size: 0.9rem;
  color: #e5e7eb;
  line-height: 1.5;
`;

