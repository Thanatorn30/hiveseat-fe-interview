"use client";

import React, { useState } from "react";
import styled from "styled-components";

export default function Faq({ data = [] }) {
  const [openItems, setOpenItems] = useState(new Set());

  const toggleItem = (id) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(id)) {
      newOpenItems.delete(id);
    } else {
      newOpenItems.add(id);
    }
    setOpenItems(newOpenItems);
  };

  // แปลง answer ที่เป็น array เป็น string
  const formatAnswer = (answer) => {
    if (Array.isArray(answer)) {
      return answer.join(" ");
    }
    return answer || "";
  };

  if (!data || data.length === 0) {
    return null;
  }

  return (
    <FaqContainer>
      <ContentWrapper>
        <HeaderSection>
          {/* <FaqsTag>คำถามที่พบบ่อย</FaqsTag> */}
          <Heading>คำถามที่พบบ่อย</Heading>
        </HeaderSection>
        <FaqList>
          {data.map((faq) => {
            const isOpen = openItems.has(faq.id);
            return (
              <FaqItem key={faq.id} onClick={() => toggleItem(faq.id)}>
                <QuestionWrapper>
                  <QuestionText>{faq.question}</QuestionText>
                  <IconWrapper>
                    <PlusIcon $isOpen={isOpen}><svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><path fill="none" stroke="#989898" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m17 14l-5-5m0 0l-5 5"></path></svg></PlusIcon>
                  </IconWrapper>
                </QuestionWrapper>
                {isOpen && <AnswerText>{formatAnswer(faq.answer)}</AnswerText>}
              </FaqItem>
            );
          })}
        </FaqList>
      </ContentWrapper>
    </FaqContainer>
  );
}

const FaqContainer = styled.section`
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
  max-width: 800px;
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
  align-items: center;

  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const FaqsTag = styled.span`
  display: inline-block;
  background-color: #ebf2ff;
  color: #3366ff;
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
  font-weight: 700;
  line-height: 1.2;
  color: #1a2b5b;

  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const FaqList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;

  @media (max-width: 480px) {
    gap: 12px;
  }
`;

const FaqItem = styled.div`
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 20px 24px;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: #1e3a8a;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }

  @media (max-width: 768px) {
    padding: 18px 20px;
    border-radius: 10px;
  }

  @media (max-width: 480px) {
    padding: 16px;
    border-radius: 8px;
  }
`;

const QuestionWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
`;

const QuestionText = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;
  flex: 1;
  text-align: left;


`;

const IconWrapper = styled.div`
  width: 32px;
  height: 32px;
  min-width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 0.3s ease;

  @media (max-width: 480px) {
    width: 28px;
    height: 28px;
    min-width: 28px;
  }
`;

const PlusIcon = styled.span`
  font-size: 1rem;
  color: #4a4a4a;
  line-height: 1;
  transition: transform 0.3s ease;
  transform: ${(props) => (props.$isOpen ? "rotate(0deg)" : "rotate(180deg)")};
  display: inline-block;

`;

const AnswerText = styled.p`
  margin: 16px 0 0 0;
  padding-top: 16px;
  border-top: 1px solid #e5e7eb;
  font-size: 1rem;
  color: #4a4a4a;

 
`;
