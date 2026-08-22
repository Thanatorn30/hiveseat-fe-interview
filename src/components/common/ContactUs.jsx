"use client";

import React from "react";
import styled from "styled-components";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MapIcon from "@mui/icons-material/Map";

export default function ContactUs() {
  return (
    <ContactContainer>
      <ContentWrapper>
        {/* Top Section - Two Columns */}
        <TopSection>
          {/* Left: Customer Service Contact */}
          <ContactColumn>
            <SectionTitle>ติดต่อฝ่ายบริการลูกค้า</SectionTitle>

            <ContactItem>
              <IconWrapper>
                <PhoneIcon />
              </IconWrapper>
              <ContactText>0982651433</ContactText>
            </ContactItem>

            <ContactItem>
              <IconWrapper>
                <EmailIcon />
              </IconWrapper>
              <ContactText>info.hiveseat@gmail.com
              </ContactText>
            </ContactItem>

            <ContactItem>
              <IconWrapper>
                <AccessTimeIcon />
              </IconWrapper>
              <ContactText>
                <div>เวลาทำการ</div>
                <div>ทุกวัน 08:00 - 22:00 น.</div>
              </ContactText>
            </ContactItem>
          </ContactColumn>

          {/* Right: Sales Contact */}
          <ContactColumn></ContactColumn>
        </TopSection>
      </ContentWrapper>
    </ContactContainer>
  );
}

const ContactContainer = styled.section`
  width: 100%;
  /* background: #007fff; */
  color: #ffffff;
  
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40px;
`;

const TopSection = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px;

  @media (max-width: 820px) {
    gap: 20px;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const ContactColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SectionTitle = styled.h3`
  font-size: 1.25rem;
  font-weight: 500;
  margin: 0;
  color: #ffffff;

  @media (max-width: 820px) {
    font-size: 1.1rem;
  }
`;

const IntroText = styled.p`
  font-size: 14px;
  color: #4a4a4a;
  margin: 0 0 10px 0;
  opacity: 0.9;
`;

const ContactItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;

  @media (max-width: 820px) {
    gap: 8px;
  }
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  color: #ffffff;
`;

const ContactText = styled.div`
  flex: 1;
  font-size: 1rem;
  color: #ffffff;

  @media (max-width: 820px) {
    font-size: 0.9rem;
  }

  /* div {
    margin-bottom: 4px;
  } */
`;

const ArrowIcon = styled.div`
  display: flex;
  align-items: center;
  color: #4a4a4a;
  opacity: 0.8;
`;

const BottomSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 30px;
  }
`;

const LeftBottomColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const QRCodeSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
`;

const QRCodeWrapper = styled.div`
  width: 120px;
  height: 120px;
  background: #ffffff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
`;

const QRCodePlaceholder = styled.div`
  width: 100%;
  height: 100%;
  background: #000000;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
`;

const LineIcon = styled.div`
  position: absolute;
  width: 30px;
  height: 30px;
  background: #00c300;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4a4a4a;
  font-size: 12px;
  font-weight: 700;
`;

const LineButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #00c300;
  color: #4a4a4a;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
`;

const LineIconSmall = styled.div`
  width: 20px;
  height: 20px;
  background: #ffffff;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00c300;
  font-size: 10px;
  font-weight: 700;
`;

const AppStoreSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const AppStoreBadge = styled.div`
  width: 140px;
  height: 40px;
  background: #ffffff;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
`;

const AppStoreText = styled.span`
  font-size: 10px;
  color: #000000;
  font-weight: 500;
`;

const SocialMediaSection = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const SocialIcon = styled.div`
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

const RightBottomColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const CompanyName = styled.h4`
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: #ffffff;
`;

const AddressText = styled.div`
  font-size: 14px;
  color: #ffffff;
  line-height: 1.6;
  opacity: 0.9;

  div {
    margin-bottom: 4px;
  }
`;

const TaxId = styled.div`
  font-size: 14px;
  color: #ffffff;
  opacity: 0.9;
`;

const MapLink = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: #ffffff;
  cursor: pointer;
  transition: opacity 0.2s;

  &:hover {
    opacity: 0.8;
  }
`;
