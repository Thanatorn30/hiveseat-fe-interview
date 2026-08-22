"use client";

import React, { useEffect, useRef } from "react";
import styled from "styled-components";
import Link from "next/link";

export default function OurService({ data = [] }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const scrollToSection = () => {
      if (window.location.hash !== "#our-service") {
        return;
      }

      requestAnimationFrame(() => {
        sectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    };

    scrollToSection();
    window.addEventListener("hashchange", scrollToSection);

    return () => {
      window.removeEventListener("hashchange", scrollToSection);
    };
  }, []);

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <ServiceContainer id="our-service" ref={sectionRef}>
      <ContentWrapper>
        <HeaderSection>
          <Heading>บริการของเรา</Heading>
          {/* <Description>
            
          </Description> */}
        </HeaderSection>
        <CardsGrid>
          {data.map((service) => (
            <ServiceCard key={service.id}>
              <IconWrapper>
                <ServiceImage
                  src={service.image}
                  alt={service.imgAlt || service.title}
                />
              </IconWrapper>
              <CardTitle>{service.title}</CardTitle>
              <CardDescription>{service.description}</CardDescription>
              {/* <CardLink
                href={service.link || `/services/${service.slug}` || "#"}
              >
                More details <Arrow>→</Arrow>
              </CardLink> */}
            </ServiceCard>
          ))}
        </CardsGrid>
      </ContentWrapper>
    </ServiceContainer>
  );
}

const ServiceContainer = styled.section`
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
  max-width: 1200px;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 24px;
  @media (max-width: 820px) {
    gap: 16px;
  }
`;

const HeaderSection = styled.div`
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.2;
  color: #1a2b5b;
  font-family: system-ui, -apple-system, sans-serif;

  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const Description = styled.p`
  margin: 0;
  font-size: 16px;
  font-weight: 400;
  line-height: 1.6;
  color: #374151;
  font-family: system-ui, -apple-system, sans-serif;
  max-width: 800px;
  margin: 0 auto;
`;

const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

const ServiceCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.3s ease;

  &:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    transform: translateY(-2px);
  }
`;

const IconWrapper = styled.div`
  width: 48px;
  height: 48px;
  /* border-radius: 50%; */
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
  overflow: hidden;

  svg {
    width: 24px;
    height: 24px;
  }
`;

const ServiceImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const DefaultIcon = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CardTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.3;
  color: #1a2b5b;
`;

const CardDescription = styled.p`
  margin: 0;
  font-size: 1rem;
  line-height: 1.6;
  color: #4a4a4a;
  flex-grow: 1;
`;

const CardLink = styled(Link)`
  color: #1e3a8a;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
  font-family: system-ui, -apple-system, sans-serif;
  width: fit-content;

  &:hover {
    color: #3b82f6;
    gap: 8px;
  }
`;

const Arrow = styled.span`
  display: inline-block;
  transition: transform 0.2s ease;
  ${CardLink}:hover & {
    transform: translateX(4px);
  }
`;
