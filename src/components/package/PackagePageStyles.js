"use client";

import styled from "styled-components";

export const PageRoot = styled.div`
  padding: 40px 0px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: #ffffff;
  min-height: 100vh;

  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
  /* @media (max-width: 820px) {
    padding: 24px 20px;
  } */
`;

export const HeaderBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 4px;
`;

export const Title = styled.h1`
  margin: 0;
  font-size: 2.5rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 2rem;
  }
`;

export const Subtitle = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #6b7280;
  max-width: 520px;
`;

export const ToggleBar = styled.div`
  display: flex;
  justify-content: center;
`;

export const TogglePill = styled.div`
  display: inline-flex;
  gap: 8px;
  background: #f3f4f6;
  border-radius: 12px;
  padding: 4px;
`;

export const ToggleOption = styled.button`
  min-width: 120px;
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  background: ${({ $active }) => ($active ? "#ffffff" : "transparent")};
  color: ${({ $active }) => ($active ? "#1a2b5b" : "#6b7280")};
  font-size: 1rem;
  font-weight: ${({ $active }) => ($active ? "500" : "400")};
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: ${({ $active }) =>
    $active ? "0 1px 3px rgba(0, 0, 0, 0.1)" : "none"};

  &:hover {
    color: #111827;
  }
`;

export const CardsGrid = styled.div`
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 480px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

