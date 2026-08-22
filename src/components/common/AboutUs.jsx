"use client";

import React from "react";
import styled from "styled-components";
import Link from "next/link";

export default function AboutUs({ data }) {
  return (
    <AboutContainer>
      <ContentWrapper>
        <RightColumn>
          <ImagePlaceholder src={data?.image} alt={data?.imgAlt} />
        </RightColumn>
        <LeftColumn>
          {/* <AboutTag>เกี่ยวกับเรา</AboutTag> */}
          <Heading>{data?.title}</Heading>
          <Description>{data?.description}</Description>
          {/* <MoreButton href="/about">More about us</MoreButton> */}
        </LeftColumn>
      </ContentWrapper>
    </AboutContainer>
  );
}

const AboutContainer = styled.section`
  width: 100%;
  background: #ffffff;
  padding: 80px 0px;
  display: flex;
  align-items: center;
  justify-content: center;

  /* @media (max-width: 1024px) {
    padding: 70px 20px;
  }

  @media (max-width: 768px) {
    padding: 60px 20px;
  }

  @media (max-width: 480px) {
    padding: 40px 20px;
  } */
  @media (max-width: 1240px) {
    padding: 60px 0 0;
  }
  @media (max-width: 820px) {
    padding: 40px 0 0;
  }
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: center;

  @media (max-width: 1024px) {
    gap: 50px;
  }

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    gap: 40px;
  }

  @media (max-width: 480px) {
    gap: 32px;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  @media (max-width: 820px) {
    gap: 16px;
  }
`;

const AboutTag = styled.span`
  display: inline-block;
  background-color: #dbeafe;
  color: #1e3a8a;
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  width: fit-content;
  font-family: system-ui, -apple-system, sans-serif;

  @media (max-width: 480px) {
    font-size: 12px;
    padding: 5px 12px;
  }
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;

  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.625rem;
    text-align:center;
  }
`;

const Description = styled.p`
  margin: 0;
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.6;
  color: #4a4a4a;
`;

const MoreButton = styled(Link)`
  padding: 12px 24px;
  background: transparent;
  color: #1e3a8a;
  border: 2px solid #1e3a8a;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: system-ui, -apple-system, sans-serif;
  display: inline-block;
  width: fit-content;

  @media (max-width: 768px) {
    padding: 11px 22px;
    font-size: 15px;
  }

  @media (max-width: 480px) {
    padding: 10px 20px;
    font-size: 14px;
    width: 100%;
    text-align: center;
  }

  &:hover {
    background: #1e3a8a;
    color: #ffffff;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(30, 58, 138, 0.2);
  }

  &:active {
    transform: translateY(0);
  }
`;

const RightColumn = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ImagePlaceholder = styled.img`
  width: 100%;
  aspect-ratio: 4 / 3;
  background-color: #e5e7eb;
  border-radius: 16px;
  min-height: 300px;

  @media (max-width: 1024px) {
    min-height: 280px;
  }

  @media (max-width: 968px) {
    max-width: 600px;
    margin: 0 auto;
    min-height: 250px;
  }

  @media (max-width: 768px) {
    min-height: 220px;
    border-radius: 12px;
  }

  @media (max-width: 480px) {
    min-height: 200px;
    border-radius: 10px;
  }
`;
