"use client";

import React from "react";
import styled from "styled-components";

function ManualSearchCard() {
  return (
    <Card>
      <Header>
        <Title>Manual Search</Title>
        <Subtitle>
          Search for a guest by name if QR code is not available
        </Subtitle>
      </Header>
      <SearchBox>
        <SearchIcon>🔍</SearchIcon>
        <SearchInput type="text" placeholder="Enter guest name..." />
      </SearchBox>
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 16px 20px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 11px;
  color: #6b7280;
`;

const SearchBox = styled.div`
  margin-top: 4px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #f9fafb;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SearchIcon = styled.span`
  font-size: 14px;
  color: #9ca3af;
`;

const SearchInput = styled.input`
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 12px;
  color: #111827;
`;

export default ManualSearchCard;


