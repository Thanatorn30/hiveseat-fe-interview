"use client";

import React from "react";
import styled from "styled-components";

const HeroContainer = styled.section`
  background-color: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  min-height: 500px;
  text-align: center;
`;

const Heading = styled.h1`
  font-size: 3.5rem;
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 24px 0;
  color: #1e3a8a;

  @media (max-width: 768px) {
    font-size: 2.5rem;
  }

  @media (max-width: 480px) {
    font-size: 2rem;
  }
`;

const HighlightText = styled.span`
  color: #3b82f6;
`;

const Description = styled.p`
  font-size: 1.125rem;
  color: #4b5563;
  line-height: 1.6;
  margin: 0 0 40px 0;
  max-width: 700px;

  @media (max-width: 768px) {
    font-size: 1rem;
    padding: 0 20px;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;

  @media (max-width: 480px) {
    flex-direction: column;
    width: 100%;
    max-width: 300px;
  }
`;

const PrimaryButton = styled.button`
  background-color: #1e3a8a;
  color: #ffffff;
  border: none;
  padding: 14px 32px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background-color: #1e40af;
  }

  &:active {
    background-color: #1e3a8a;
  }
`;

const SecondaryButton = styled.button`
  background-color: #ffffff;
  color: #1e3a8a;
  border: 2px solid #1e3a8a;
  padding: 14px 32px;
  font-size: 1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background-color: #f3f4f6;
    border-color: #1e40af;
  }

  &:active {
    background-color: #ffffff;
  }
`;

function HeroBanner() {
  const handleGetStarted = () => {};

  const handleContactUs = () => {};

  return (
    <HeroContainer>
      <Heading>
        Expert <HighlightText>Seating events management</HighlightText> from
        <br />
        our marketing agency
      </Heading>
      <Description>
        Seating events management is a dynamic Seating events management agency dedicated to propelling
        businesses to the pinnacle of success in the Seating events management realm.
      </Description>
      <ButtonContainer>
        <PrimaryButton onClick={handleGetStarted}>Get Started</PrimaryButton>
        <SecondaryButton onClick={handleContactUs}>Contact Us</SecondaryButton>
      </ButtonContainer>
    </HeroContainer>
  );
}

export default HeroBanner;
