"use client";

import React from "react";
import styled from "styled-components";

/**
 * EmptyState component
 * ใช้แสดงสถานะเมื่อไม่มีข้อมูลบนหน้า
 */
function EmptyState({
  icon = "",
  title = "ไม่มีข้อมูล",
  description = "",
  actionLabel,
  onAction,
  children,
  className,
  
}) {
  const hasAction = actionLabel && typeof onAction === "function";

  return (
    <Container className={className}>
      <Icon role="img" aria-label="empty-state">
        {icon}
      </Icon>
      <Content>
        <Title>{title}</Title>
        {description ? <Description>{description}</Description> : null}
        {children}
        {/* {hasAction ? (
          <ActionButton type="button" onClick={onAction}>
            {actionLabel}
          </ActionButton>
        ) : null} */}
      </Content>
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 32px 16px;
  width: 100%;
  height:70vh;
  background: #fbfbfb;
  border: 1px dashed #d1d5db;
  border-radius: 16px;
  text-align: center;
`;

const Icon = styled.div`
  font-size: 36px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    width: 64px;
    height: auto;
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-width: 320px;
`;

const Title = styled.h3`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
`;

const Description = styled.p`
  margin: 0;
  font-size: 14px;
  color: #6b7280;
`;

const ActionButton = styled.button`
  margin-top: 8px;
  padding: 8px 16px;
  border-radius: 8px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: #1d4ed8;
  }
`;

export default EmptyState;


