"use client";

import React from "react";
import styled from "styled-components";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import Link from "next/link";
import ContactUs from "../common/ContactUs";

// LINE Icon Component
const LineIcon = ({ fontSize = "small" }) => {
  const size = fontSize === "small" ? 16 : 24;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.348 0 .63.285.63.63 0 .349-.282.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.27l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.086.766.062 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"
        fill="#ffffff"
      />
    </svg>
  );
};

function Footer() {
  return (
    <FooterRoot>
      <FooterInner>
        <TopRow>
          <BrandColumn>
            <BrandLink href="https://hiveseat.co">
              <img src="/assets/img/Hive-logo.svg" alt="Hive Logo" />
            </BrandLink>
            <BrandTagline>The easiest way to manage event seating and check-ins.</BrandTagline>

            <SocialRow>
              <IconButton href="https://www.facebook.com/people/Hiveseat-%E0%B9%84%E0%B8%AE%E0%B8%9F%E0%B9%8C%E0%B8%8B%E0%B8%B5%E0%B8%97/61583427726877/" target="_blank" aria-label="Facebook">
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton href="https://www.instagram.com/hiveseat.official/" target="_blank" aria-label="Instagram">
                <InstagramIcon fontSize="small" />
              </IconButton>
              <IconButton href="https://line.me/R/ti/p/@hiveseatsupport" target="_blank" aria-label="LINE">
                <LineIcon fontSize="small" />
              </IconButton>
            </SocialRow>
          </BrandColumn>

          <LinksGrid>
            <LinksColumn>
              <ColumnTitle>สินค้าของเรา</ColumnTitle>
              <FooterLink href="/#our-service">
                บริการ
              </FooterLink>
              <FooterLink href="https://www.youtube.com/watch?v=OtNEQ6meElM&t=6s" target="_blank">วิธีใช้งาน</FooterLink>
              <FooterLink href="https://hiveseat.co/package" target="_blank">ราคา</FooterLink>

            </LinksColumn>

            <LinksColumn>
              <ContactUs />
            </LinksColumn>


          </LinksGrid>
        </TopRow>

        <Divider />

        <BottomRow>
          <BottomLeft>© 2025 Hiveseat. All rights reserved.</BottomLeft>
          {/* <BottomRight>
            <BottomLink>English</BottomLink>
            <SeparatorDot>•</SeparatorDot>
            <BottomLink>Cookie Settings</BottomLink>
          </BottomRight> */}
        </BottomRow>
      </FooterInner>
    </FooterRoot>
  );
}

const FooterRoot = styled.footer`
  background: #007fff;
  color: #ffffff;
  padding: 32px 24px 20px;

  @media (max-width: 820px) {
    padding: 24px 16px 16px;
  }
`;

const FooterInner = styled.div`
  max-width: 1224px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;

  @media (max-width: 820px) {
    gap: 20px;
  }
`;

const TopRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2.2fr) minmax(0, 3fr);
  gap: 32px;

  @media (max-width: 820px) {
    gap: 20px;
  }

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
`;

const BrandColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const BrandName = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
`;

const BrandTagline = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #ffffff;

  @media (max-width: 820px) {
    font-size: 0.9rem;
  }
`;

const SocialRow = styled.div`
  margin-top: 4px;
  display: flex;
  gap: 10px;
`;

const IconButton = styled.a`
  width: 28px;
  height: 28px;
  border-radius: 999px;
  border: 1px solid #ffffff;
  background-color: #007fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  cursor: pointer;

`;

const LinksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;

  @media (max-width: 820px) {
    gap: 16px;
  }

  @media (max-width: 450px) {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
`;

const LinksColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
`;

const ColumnTitle = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  color: #ffffff;

  @media (max-width: 820px) {
    font-size: 1.1rem;
  }
`;

const FooterLink = styled.a`
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  color: #ffffff;
  font-size: 1rem;
  cursor: pointer;
  text-decoration: none;

  @media (max-width: 820px) {
    font-size: 0.9rem;
  }

  &:hover {
    color: #ffffff;
  }
`;

const Divider = styled.div`
  height: 1px;
  width: 100%;
  background: #ffffff;
`;

const BottomRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  color: #ffffff;

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const BottomLeft = styled.div``;

const BottomRight = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const BottomLink = styled.button`
  border: none;
  background: transparent;
  padding: 0;
  font-size: 12px;
  color: #ffffff;
  cursor: pointer;

  &:hover {
    color: #ffffff;
  }
`;

const SeparatorDot = styled.span`
  color: #ffffff;
`;

const BrandLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: start;
  text-decoration: none;
  height: 60px;
  flex-shrink: 0;

  @media (max-width: 820px) {
    height: 50px;
  }

  img {
    height: 100%;
    width: auto;
    object-fit: contain;
    object-position: center;
  }
`;

export default Footer;
