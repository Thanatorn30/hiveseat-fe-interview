"use client";

import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

function TutorialModal({ isOpen, onClose, slides = [], title = "วิธีใช้งาน" }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Reset index เมื่อ modal เปิด
  useEffect(() => {
    if (isOpen) {
      setCurrentIndex(0);
    }
  }, [isOpen]);

  // ตรวจสอบว่า slides เป็น array of objects หรือ array of strings
  const isObjectFormat =
    slides.length > 0 && typeof slides[0] === "object" && slides[0].image;

  // ดึงข้อมูลรูปภาพและ description จาก current slide
  const currentSlide = isObjectFormat ? slides[currentIndex] : null;
  const currentImage = isObjectFormat
    ? currentSlide?.image || "/assets/img/slide-1.png"
    : slides[currentIndex] || "/assets/img/slide-1.png";
  const currentDescriptions = isObjectFormat
    ? currentSlide?.description || []
    : [];

  // คำนวณ progress
  const totalSlides = slides.length;
  const currentSlideNumber = currentIndex + 1;
  const progressPercentage = totalSlides > 0 ? ((currentIndex + 1) / totalSlides) * 100 : 0;

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      handlePrevious();
    } else if (e.key === "ArrowRight") {
      handleNext();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <ModalOverlay
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        onKeyDown={handleKeyDown}
        tabIndex={-1}
      >
        <ModalContent
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <ModalHeader>
            <HeaderContent>
              <ModalTitle>{title}</ModalTitle>
              {/* {totalSlides > 0 && (
                <ProgressInfo>
                  <ProgressText>
                    {`(${{currentSlideNumber} / {totalSlides}})`}
                  </ProgressText>
                </ProgressInfo>
              )} */}
            </HeaderContent>
            <CloseButton onClick={onClose} aria-label="ปิด">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={24}
                height={24}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </CloseButton>
          </ModalHeader>
          {totalSlides > 0 && (
            <ProgressBarContainer>
              <ProgressBarFill $percentage={progressPercentage} />
            </ProgressBarContainer>
          )}

          <ModalBody>
            {/* Description Section */}
            {isObjectFormat && currentDescriptions.length > 0 && (
              <DescriptionContainer>
                {currentDescriptions.map((desc) => (
                  <DescriptionItem key={desc.id}>
                    {desc.title && (
                      <DescriptionTitle>{desc.title}</DescriptionTitle>
                    )}
                    {desc.description && (
                      <DescriptionText>{desc.description}</DescriptionText>
                    )}
                  </DescriptionItem>
                ))}
              </DescriptionContainer>
            )}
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
                    src={currentImage}
                    alt={`${title} ${currentIndex + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, 900px"
                    style={{ objectFit: "contain" }}
                    priority={currentIndex === 0}
                  />
                </SlideImage>
              </AnimatePresence>

              {slides.length > 1 && (
                <>
                  <NavButton
                    $position="left"
                    onClick={handlePrevious}
                    aria-label="ก่อนหน้า"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                  </NavButton>
                  <NavButton
                    $position="right"
                    onClick={handleNext}
                    aria-label="ถัดไป"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={24}
                      height={24}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </NavButton>

                  <SlideIndicators>
                    {slides.map((slide, index) => (
                      <Indicator
                        key={isObjectFormat ? slide.id : index}
                        $active={index === currentIndex}
                        onClick={() => setCurrentIndex(index)}
                        aria-label={`ไปที่สไลด์ ${index + 1}`}
                      />
                    ))}
                  </SlideIndicators>
                </>
              )}
            </SlideContainer>
          </ModalBody>
        </ModalContent>
      </ModalOverlay>
    </AnimatePresence>
  );
}

// Modal Styles
const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  padding: 20px;
  backdrop-filter: blur(4px);
`;

const ModalContent = styled(motion.div)`
  background: #ffffff;
  border-radius: 16px;
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
`;

const HeaderContent = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  flex: 1;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const ProgressInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ProgressText = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #4a4a4a;
`;

const ProgressBarContainer = styled.div`
  width: 100%;
  height: 4px;
  background: #e5e7eb;
  position: relative;
  overflow: hidden;
`;

const ProgressBarFill = styled.div`
  height: 100%;
  width: ${(props) => props.$percentage || 0}%;
  background: linear-gradient(90deg, #007fff 0%, #0168d0 100%);
  transition: width 0.3s ease;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  border-radius: 4px;
  transition: background-color 0.2s, color 0.2s;

  &:hover {
    background: #f3f4f6;
    color: #111827;
  }
`;

const ModalBody = styled.div`
  padding: 24px;
  flex: 1;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
`;

const SlideContainer = styled.div`
  width: 100%;
  aspect-ratio: 16 / 9;
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background-color: #ffffff;
  min-height: 200px;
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

const NavButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  ${(props) => (props.$position === "left" ? "left: 16px;" : "right: 16px;")}
  background: rgba(255, 255, 255, 0.9);
  border: none;
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #111827;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: background-color 0.2s, transform 0.2s;
  z-index: 10;

  &:hover {
    background: #ffffff;
    transform: translateY(-50%) scale(1.1);
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }

  @media (max-width: 768px) {
    width: 40px;
    height: 40px;
    ${(props) => (props.$position === "left" ? "left: 8px;" : "right: 8px;")}
  }
`;

const SlideIndicators = styled.div`
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 10;

  @media (max-width: 768px) {
    bottom: 12px;
    gap: 6px;
  }
`;

const Indicator = styled.button`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: none;
  background-color: ${(props) =>
    props.$active ? "#ffffff" : "rgba(255, 255, 255, 0.5)"};
  cursor: pointer;
  transition: background-color 0.3s ease, transform 0.3s ease;
  padding: 0;

  &:hover {
    transform: scale(1.2);
    background-color: rgba(255, 255, 255, 0.8);
  }

  @media (max-width: 768px) {
    width: 8px;
    height: 8px;
  }
`;

const DescriptionContainer = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 16px;
  /* padding: 20px; */
  /* background: #f9fafb; */
  border-radius: 12px;
  max-width: 100%;
`;

const DescriptionItem = styled.div`
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 4px;
`;

const DescriptionTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
`;

const DescriptionText = styled.p`
  text-align: center;
  margin: 0;
  font-size: 1rem;
  color: #4a4a4a;
`;

export default TutorialModal;
