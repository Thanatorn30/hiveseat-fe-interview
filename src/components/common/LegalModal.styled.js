import styled from "styled-components";

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 1200;

  @media (max-width: 768px) {
    padding: 16px;
    padding-top: 20px;
  }

  @media (max-width: 480px) {
    padding: 0;
  }
`;

export const ModalContent = styled.div`
  width: min(720px, 95vw);
  max-height: calc(100vh - 80px);
  overflow-y: auto;
  background: #ffffff;
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 30px 80px rgba(15, 23, 42, 0.2);
  display: flex;
  flex-direction: column;
  gap: 20px;

  /* Custom Scrollbar Styling */
  scrollbar-width: thin;
  scrollbar-color: #007fff #f1f5f9;

  /* Webkit Scrollbar (Chrome, Safari, Edge) */
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 10px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #007fff;
    border-radius: 10px;
    border: 2px solid #f1f5f9;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: #0066cc;
  }

  /* Mobile responsive */
  @media (max-width: 768px) {
    width: 95vw;
    max-height: calc(100vh - 148px);
    padding: 20px;
    border-radius: 16px;
  }

 
`;

export const ModalHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;

  @media (max-width: 768px) {
    gap: 12px;
  }

  @media (max-width: 480px) {
    gap: 10px;
  }
`;

export const ModalTitle = styled.h2`
  margin: 0;
  font-size: 1.5rem;
  color: #1a2b5b;
  margin-bottom: 8px;

  @media (max-width: 768px) {
    font-size: 1.25rem;
    margin-bottom: 6px;
  }

  @media (max-width: 480px) {
    font-size: 1.125rem;
    margin-bottom: 4px;
  }
`;

export const ModalSubtitle = styled.p`
  margin: 6px 0 0;
  color: #4a4a4a;
  font-size: 0.95rem;
`;

export const CloseButton = styled.button`
  border: none;
  background: transparent;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
  padding: 4px;

  &:hover {
    color: #111827;
  }
`;

export const ModalSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;

  @media (max-width: 480px) {
    gap: 6px;
  }
`;

export const ModalSectionTitle = styled.h3`
  margin: 0;
  font-size: 1rem;
  color: #0f172a;

  @media (max-width: 768px) {
    font-size: 0.9375rem;
  }

  @media (max-width: 480px) {
    font-size: 0.875rem;
  }
`;

export const ModalParagraph = styled.p`
  margin: 0;
  color: #4b5563;
  line-height: 1.6;

  @media (max-width: 768px) {
    font-size: 0.9375rem;
    line-height: 1.5;
  }

  @media (max-width: 480px) {
    font-size: 0.875rem;
    line-height: 1.5;
  }
`;

export const ModalList = styled.ul`
  margin: 0;
  padding-left: 20px;
  color: #4b5563;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  gap: 4px;

  @media (max-width: 768px) {
    padding-left: 18px;
    font-size: 0.9375rem;
    gap: 3px;
  }

  @media (max-width: 480px) {
    padding-left: 16px;
    font-size: 0.875rem;
    gap: 2px;
  }
`;

export const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;

  @media (max-width: 480px) {
    margin-top: 12px;
  }
`;

export const ModalLink = styled.a`
  color: #2563eb;
  font-weight: 600;
  text-decoration: underline;

  &:hover {
    color: #1d4ed8;
  }
`;

export const SecondaryButton = styled.button`
   width: 100%;
  padding: 10px 16px;
  border-radius: 999px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  background: #007fff;
  color: #ffffff;

  &:hover {
    background: #004d9b;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    background: #007fff;
    color: #ffffff;
  }

  @media (max-width: 480px) {
    padding: 12px 16px;
    font-size: 15px;
  }
`;

