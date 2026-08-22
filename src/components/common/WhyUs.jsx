"use client";

import React, { useState, useEffect, useMemo } from "react";
import styled from "styled-components";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

export default function WhyUs({ data = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // สร้าง slides จาก data โดยใช้ image จากแต่ละ item
  const slides = useMemo(() => {
    if (!data || data.length === 0) {
      return ["/assets/img/slide-1.png"];
    }
    return data.map((item) => item.image || "/assets/img/slide-1.png");
  }, [data]);

  useEffect(() => {
    if (slides.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    }, 4000); // เปลี่ยน slide ทุก 4 วินาที

    return () => clearInterval(interval);
  }, [slides.length]);

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <WhyContainer>
      <ContentWrapper>
        <LeftColumn>
          <Heading> ทำไมต้องเลือกเรา?</Heading>
          {/* <IntroParagraph>
            ทำไมต้องเลือกเรา?
          </IntroParagraph> */}
          <FeaturesList>
            {data.map((feature, index) => (
              <FeatureCard key={feature.title || index}>
                <NumberCircle>{index + 1}</NumberCircle>
                <FeatureContent>
                  <FeatureTitle>{feature.title}</FeatureTitle>
                  <FeatureDescription>{feature.description}</FeatureDescription>
                </FeatureContent>
              </FeatureCard>
            ))}
          </FeaturesList>
        </LeftColumn>
        <RightColumn>
          <SlideContainer>
            <AnimatePresence mode="wait">
              <SlideImage
                key={currentIndex}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
              >
                <Image
                  src={slides[currentIndex]}
                  alt={data[currentIndex]?.imgAlt || `Slide ${currentIndex + 1}`}
                  fill
                  sizes="(max-width: 968px) 100vw, (max-width: 1024px) 50vw, 50vw"
                  style={{ objectFit: "cover" }}
                  priority={currentIndex === 0}
                />
              </SlideImage>
            </AnimatePresence>
            {slides.length > 1 && (
            <SlideIndicators>
              {slides.map((_, index) => (
                <Indicator
                  key={index}
                  $active={index === currentIndex}
                  onClick={() => setCurrentIndex(index)}
                />
              ))}
            </SlideIndicators>
            )}
          </SlideContainer>
        </RightColumn>
      </ContentWrapper>
    </WhyContainer>
  );
}

const WhyContainer = styled.section`
  width: 100%;
  background: #ffffff;
  padding: 80px 0px;
  display: flex;
  align-items: center;
  justify-content: center;

  @media (max-width: 1240px) {
    padding: 60px 0 0;
  }
  @media (max-width: 820px) {
    padding: 40px 0 0;
  }
`;

const ContentWrapper = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 60px;
  align-items: end;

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

  @media (max-width: 768px) {
    gap: 20px;
  }

  @media (max-width: 480px) {
    gap: 16px;
  }
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #1a2b5b;

  @media (max-width: 820px) {
    text-align:center;
    font-size: 1.625rem;
  }
`;

const IntroParagraph = styled.p`
  margin: 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
  color: #000000;
  font-family: system-ui, -apple-system, sans-serif;

  @media (max-width: 768px) {
    font-size: 15px;
    line-height: 1.65;
  }

  @media (max-width: 480px) {
    font-size: 14px;
    line-height: 1.7;
  }
`;

const FeaturesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const FeatureCard = styled.div`
  display: flex;
  gap: 16px;
  padding: 20px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  align-items: flex-start;

  @media (max-width: 768px) {
    padding: 18px;
    gap: 14px;
  }

  @media (max-width: 480px) {
    padding: 16px;
    gap: 12px;
    border-radius: 10px;
  }
`;

const NumberCircle = styled.div`
  width: 40px;
  height: 40px;
  min-width: 40px;
  border: 2px solid #e5e7eb;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  color: #4a4a4a;
  background: #ffffff;

  @media (max-width: 480px) {
    width: 36px;
    height: 36px;
    min-width: 36px;
    font-size: 16px;
  }
`;

const FeatureContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
`;

const FeatureTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a2b5b;

  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

const FeatureDescription = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;

`;

const RightColumn = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SlideContainer = styled.div`
  width: 100%;
  aspect-ratio: 4 / 3;
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  min-height: 400px;
  background-color: #e5e7eb;

  @media (max-width: 1024px) {
    min-height: 350px;
  }

  @media (max-width: 968px) {
    max-width: 600px;
    margin: 0 auto;
    min-height: 300px;
  }

  @media (max-width: 768px) {
    min-height: 280px;
    border-radius: 12px;
  }

  @media (max-width: 480px) {
    min-height: 250px;
    border-radius: 10px;
  }
`;

const SlideImage = styled(motion.div)`
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`;

const SlideIndicators = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 10;

  @media (max-width: 480px) {
    bottom: 12px;
    gap: 6px;
  }
`;

const Indicator = styled.button`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: none;
  background-color: ${(props) => (props.$active ? "#ffffff" : "rgba(255, 255, 255, 0.5)")};
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.3s ease;
  padding: 0;

  &:hover {
    transform: scale(1.2);
    background-color: rgba(255, 255, 255, 0.8);
  }

  @media (max-width: 480px) {
    width: 8px;
    height: 8px;
  }
`;
