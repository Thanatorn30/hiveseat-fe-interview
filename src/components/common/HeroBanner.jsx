"use client";

import React from "react";
import styled from "styled-components";
import Link from "next/link";
import Image from "next/image";

export default function HeroBanner({ data }) {
  return (
    <HeroContainer>
      <ContentWrapper>
        <LeftColumn>
          <MainHeading>{data?.title}</MainHeading>
          <SubHeading>{data?.subtitle}</SubHeading>
          <ButtonGroup>
            <PrimaryButton href="https://hiveseat.co/dashboard">
              เริ่มต้นใช้งาน
            </PrimaryButton>
            <SecondaryButton href="https://line.me/R/ti/p/@hiveseatsupport">ติดต่อเรา</SecondaryButton>
          </ButtonGroup>
        </LeftColumn>
        {data?.backgroundImage && (
          <RightColumn>
            <ImageWrapper>
              <Image
                src={data.backgroundImage}
                alt={data?.imgAlt || data?.title || "Hero Banner"}
                fill
                sizes="(max-width: 968px) 100vw, 50vw"
                style={{ objectFit: "contain" }}
                priority
              />
            </ImageWrapper>
          </RightColumn>
        )}
      </ContentWrapper>
    </HeroContainer>
  );
}

const HeroContainer = styled.section`
  width: 100%;
  background: #ffffff;
  padding: 80px 0px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 500px;

  /* @media (max-width: 1024px) {
    padding: 70px 20px;
    min-height: 450px;
  }

  @media (max-width: 768px) {
    padding: 60px 20px;
    min-height: 400px;
  }

  @media (max-width: 480px) {
    padding: 40px 16px;
    min-height: auto;
  } */
    @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
`;

const ContentWrapper = styled.div`
  /* max-width: 1200px; */
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;


  @media (max-width: 968px) {
    grid-template-columns: 1fr;
  }

  @media (max-width: 820px) {
    gap: 32px;
  }

`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: left;

  @media (max-width: 1024px) {
    gap: 20px;
  }

  @media (max-width: 968px) {
    text-align: center;
    align-items: center;
    gap: 20px;
  }

  @media (max-width: 768px) {
    gap: 18px;
  }

  @media (max-width: 480px) {
    gap: 16px;
  }
`;

const RightColumn = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 968px) {
    order: -1;
  }
`;

const ImageWrapper = styled.div`
  width: 100%;
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  height: 550px;
  background-color: #ffffff;

  @media (max-width: 1024px) {
    min-height: 350px;
  }

  /* @media (max-width: 968px) {
    max-width: 600px;
    margin: 0 auto;
    height: 300px;
  } */

  @media (max-width: 768px) {
    height: 340px;
    border-radius: 16px;
  }

  /* @media (max-width: 480px) {
    height: 240px;
    border-radius: 10px;
  } */
`;

const MainHeading = styled.h1`
  margin: 0;
  font-size: 3rem;
  font-weight: 600;
  color: #1a2b5b;

  @media (max-width: 820px) {
    font-size: 2rem;
  }
  /* @media (max-width: 1024px) {
    font-size: 40px;
    line-height: 1.3;
  }

 

  @media (max-width: 480px) {
    font-size: 24px;
    line-height: 1.4;
  } */
`;

const HighlightedText = styled.span`
  color: #007bff;
`;

const SubHeading = styled.p`
  margin: 0;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.6;
  color: #4a4a4a;
`;

const ButtonGroup = styled.div`
  display: flex;
  flex-direction: row;
  gap: 16px;
  margin-top: 8px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    justify-content: center;
    gap: 12px;
  }

  @media (max-width: 480px) {
    flex-direction: column;
    width: 100%;
    max-width: 100%;
    gap: 12px;
  }
`;

const PrimaryButton = styled(Link)`
  width: 150px;
  text-align: center;
  padding: 14px 32px;
  background: #007fff;
  color: #ffffff;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: system-ui, -apple-system, sans-serif;
  display: inline-block;
  white-space: nowrap;

  &:hover {
    background: #004d9b;
    /* transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(26, 43, 91, 0.3); */
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    padding: 12px 30px;
    
  }

  @media (max-width: 480px) {
    width: 100%;
    /* text-align: center;
    padding: 14px 24px;
    font-size: 15px; */
  }
`;

const SecondaryButton = styled(Link)`
  width: 150px;
  text-align: center;
  padding: 14px 32px;
  background: transparent;
  color: #007fff;
  border: 1px solid #007fff;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  display: inline-block;
  white-space: nowrap;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }

  &:active {
    transform: translateY(0);
  }

  @media (max-width: 768px) {
    padding: 12px 30px;
    
  }

  @media (max-width: 480px) {
    width: 100%;
    /* text-align: center;
    padding: 14px 24px;
    font-size: 15px; */
  }
`;
