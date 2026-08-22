"use client";

import React from "react";
import styled from "styled-components";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import Link from "next/link";

function FooterUser() {
  return (
    <FooterRoot>
      <FooterInner>
        <TopRow>
          <BrandColumn>
            <BrandInfo>
              <BrandTagline>Developed by</BrandTagline>
              <BrandLink target="_blank" href="https://hiveseat.co">
                <img src="/assets/img/Hive-logo.svg" alt="Hive Logo" />
              </BrandLink>
            </BrandInfo>
            <BottomRight>© 2025 Hiveseat. All rights reserved.</BottomRight>

            {/* <SocialRow>
              <IconButton aria-label="Facebook">
                <FacebookIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="Twitter">
                <TwitterIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="LinkedIn">
                <LinkedInIcon fontSize="small" />
              </IconButton>
              <IconButton aria-label="Instagram">
                <InstagramIcon fontSize="small" />
              </IconButton>
            </SocialRow> */}
          </BrandColumn>

          {/* <LinksGrid>
            <LinksColumn>
              <ColumnTitle>Product</ColumnTitle>
              <FooterLink>Features</FooterLink>
              <FooterLink>Pricing</FooterLink>
              <FooterLink>Use Cases</FooterLink>
              <FooterLink>System Updates</FooterLink>
            </LinksColumn>

            <LinksColumn>
              <ColumnTitle>Resources</ColumnTitle>
              <FooterLink>Help Center</FooterLink>
              <FooterLink>Video Tutorials</FooterLink>
              <FooterLink>API Documentation</FooterLink>
              <FooterLink>Contact Support</FooterLink>
            </LinksColumn>

            <LinksColumn>
              <ColumnTitle>Company</ColumnTitle>
              <FooterLink>About Us</FooterLink>
              <FooterLink>Careers</FooterLink>
              <FooterLink>Privacy Policy</FooterLink>
              <FooterLink>Terms of Service</FooterLink>
            </LinksColumn>
          </LinksGrid> */}
        </TopRow>

        {/* <Divider /> */}

        <BottomRow>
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
  padding: 32px 24px;
  @media screen and (max-width: 820px) {
    padding: 24px;
  }
`;

const FooterInner = styled.div`
  max-width: 1224px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const TopRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 32px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    gap: 20px;
    text-align: center;
  }
`;

const BrandColumn = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: center;
    gap: 4px;
    text-align: center;
  }
`;

const BrandInfo = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  /* flex-direction: column; */
  gap: 8px;

  @media (max-width: 768px) {
    width: 100%;
    align-items: center;
  }
`;

const BrandName = styled.h2`
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
`;

const BrandTagline = styled.p`
  text-align: left;
  margin: 0;
  font-size: 16px;
  color: #ffffff;
  line-height: 1.5;

  @media (max-width: 768px) {
    font-size: 14px;
    text-align: center;
  }
`;

const SocialRow = styled.div`
  margin-top: 4px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: center;
    width: 100%;
  }
`;

const IconButton = styled.button`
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

  &:hover {
    color: #e5e7eb;
    border-color: #4b5563;
  }
`;

const LinksGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px;

  @media (max-width: 640px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const LinksColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
`;

const ColumnTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #ffffff;
  margin-bottom: 6px;
`;

const FooterLink = styled.button`
  border: none;
  background: transparent;
  padding: 0;
  text-align: left;
  color: #ffffff;
  font-size: 13px;
  cursor: pointer;

  &:hover {
    color: #ffffff;
  }
`;

const Divider = styled.div`
  height: 1px;
  width: 100%;
  background: rgba(255, 255, 255, 0.65);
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
    align-items: center;
    gap: 8px;
    text-align: center;
  }
`;

const BottomLeft = styled.div``;

const BottomRight = styled.div`
  display: flex;
  justify-content: end;
  align-items: center;
  gap: 6px;
  font-size:16px;

  @media (max-width: 640px) {
    justify-content: center;
    font-size:14px;
  }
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
  justify-content: center;
  text-decoration: none;
  height: 40px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    height: 36px;
  }

  img {
    height: 100%;
    width: auto;
    object-fit: contain;
    object-position: center;
  }
`;

export default FooterUser;
