"use client";

import styled from "styled-components";

export const PageRoot = styled.main`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: #007fff;
`;

export const Card = styled.div`
  width: 100%;
  max-width: 520px;
  background: rgb(255, 255, 255);
  border-radius: 24px;
  box-shadow: 0 18px 35px rgba(0, 0, 0, 0.06);
  padding: 28px 28px 32px;
  border: 1px solidrgb(255, 255, 255);
  @media (max-width: 480px) {
    padding: 20px;
  }
`;

export const HeaderGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;

export const SubHeaderGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
`;
export const InfoExp = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color:rgb(194, 116, 26);
  text-align: center;
`;


export const HeaderNote = styled.p`
  margin: 0px;
  font-size: 1.25rem;
  text-align: center;
  color: #4a4a4a;
`;

export const Title = styled.h1`
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
  text-align: center;
  margin: 0;
`;

export const Subtitle = styled.p`
  margin: 0px;
  font-size: 1rem;
  text-align: center;
  color: #4a4a4a;
`;

export const EventTitle = styled.h2`
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
  text-align: center;
  margin: 0;
`;

export const SectionDivider = styled.div`
  margin: 18px 0 20px;
  height: 1px;
  width: 100%;
  background: #e5e7eb;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 18px;
`;

export const SubmitButton = styled.button`
  width: 100%;
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: #007fff;
  color: #fff;
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    background: #1d4ed8;
    /* box-shadow: 0 10px 20px rgba(15, 23, 42, 0.25); */
  }
`;

export const SubmitSuccess = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #41b600;
  font-weight: 500;
  font-size: 1rem;
  margin: 8px 0;

`;
export const SubmitCancel = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #ff0000;
  font-weight: 500;
  font-size: 1rem;
  margin: 8px 0;

`;

export const SubmitButtonOutline = styled.button`
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  color: #007fff;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 4px;
  transition: all 0.2s;
  white-space: nowrap;

  &:hover {
    border-color: #004d9b;
    color: #004d9b;
  }
`;

export const Ornament = styled.div`
  width: 76px;
  height: 18px;
  margin: 0 auto 10px;
  opacity: 0.35;
  position: relative;

  &:before,
  &:after {
    content: "";
    position: absolute;
    top: 50%;
    width: 100%;
    height: 2px;
    background: #9ca3af;
    transform: translateY(-50%);
  }

  &:after {
    width: 42px;
    left: 50%;
    transform: translate(-50%, -50%);
    background: #cbd5e1;
  }
`;

export const InfoSection = styled.div`
  /* margin-top: 8px;
  padding: 16px 18px;
  border-radius: 18px;
  background: #fbf3ec; */
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const InfoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const InfoIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
`;

export const InfoContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const InfoTitle = styled.span`
  font-size: 0.9rem;
  font-weight: 600;
  color: #4a4a4a;
`;

export const InfoSubtitle = styled.span`
  font-size: 0.9rem;
  color: #4a4a4a;
`;

export const RsvpSection = styled.div`
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const RsvpNote = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: #9ca3af;
`;
