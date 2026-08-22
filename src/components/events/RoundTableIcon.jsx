"use client";

import React, { useState, useMemo } from "react";

const RoundTableIcon = ({
  width = 200,
  height = 200,
  fill,
  shadowFilter,
  centerText,
  textFill,
  textSize = 24,
  onClick,
  style,
  isHighlighted = false,
  $isHighlighted, // Support styled-components convention
  $isFilterHighlighted, // Filter highlight (different color)
  $isFull, // Full table (available === 0)
  ...props
}) => {
  // Use $isHighlighted if provided, otherwise use isHighlighted
  const highlighted = $isHighlighted !== undefined ? $isHighlighted : isHighlighted;
  const filterHighlighted = $isFilterHighlighted !== undefined ? $isFilterHighlighted : false;
  const isFull = $isFull !== undefined ? $isFull : false;
  const [isHovered, setIsHovered] = useState(false);

  // Calculate colors based on highlighted and hover state
  // Priority: highlighted (search result) > filterHighlighted > isFull > default
  const getFill = () => {
    if (fill !== undefined) return fill;
   
    // ถ้า highlighted (search result) มีค่าให้ใช้สี highlight ที่ตั้งไว้ (สูงสุด)
    if (highlighted) return "#007fff";
    // ถ้า highlighted ไม่มีค่า แต่ filterHighlighted มีค่าให้ใช้สีของ filterHighlighted
    if (filterHighlighted) return "rgb(254, 178, 34)";
    // ถ้า highlighted และ filterHighlighted ไม่มีค่า แต่ isFull มีค่าให้ใช้สีของ isFull
    if (isFull) return "#ffb4b4";
    return "#ffffff";
  };

  const getTextFill = () => {
    if (textFill !== undefined) return textFill;
   
    // ถ้า highlighted (search result) มีค่าให้ใช้สี highlight ที่ตั้งไว้ (สูงสุด)
    if (highlighted) return "#ffffff";
    // ถ้า highlighted ไม่มีค่า แต่ filterHighlighted มีค่าให้ใช้สีของ filterHighlighted
    if (filterHighlighted) return "#1f2937";
    // ถ้า highlighted และ filterHighlighted ไม่มีค่า แต่ isFull มีค่าให้ใช้สีของ isFull
    if (isFull) return "#1f2937";
    return "#007fff"; 
  };


  const getShadowFilter = () => {
    if (shadowFilter !== undefined) return shadowFilter;
    return "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3))";
  };

  const getMainCircleShadowFilter = () => {
    if (shadowFilter !== undefined) return shadowFilter;
    // ถ้า highlighted (search result) มีค่าให้ใช้สี highlight ที่ตั้งไว้ (สูงสุด)
    if (highlighted) {
      return "drop-shadow(0 4px 12px rgba(0, 127, 255, 0.45))";
    }
    // ถ้า highlighted ไม่มีค่า แต่ filterHighlighted มีค่าให้ใช้สีของ filterHighlighted
    if (filterHighlighted) {
      return "drop-shadow(0 4px 12px rgba(254, 178, 34, 0.45))";
    }
    // ถ้า highlighted และ filterHighlighted ไม่มีค่า แต่ isFull มีค่าให้ใช้สีของ isFull
    if (isFull) {
      return "drop-shadow(0 4px 12px rgba(255, 180, 180, 0.45))";
    }
    return "drop-shadow(0 2px 8px rgba(0, 0, 0, 0.25))";
  };

  const currentFill = getFill();
  const currentTextFill = getTextFill();
  const currentShadowFilter = getShadowFilter();
  const mainCircleShadowFilter = getMainCircleShadowFilter();

  // สร้าง filter id เพื่อให้ drop shadow ทำงานบน mobile Safari
  const seatShadowId = useMemo(
    () => `seat-shadow-${Math.random().toString(36).slice(2, 9)}`,
    []
  );
  const mainShadowId = useMemo(
    () => `main-shadow-${Math.random().toString(36).slice(2, 9)}`,
    []
  );

  const seatShadowProps =
    shadowFilter !== undefined
      ? { style: { filter: currentShadowFilter } }
      : { filter: `url(#${seatShadowId})` };

  const mainShadowProps =
    shadowFilter !== undefined
      ? { style: { filter: mainCircleShadowFilter } }
      : { filter: `url(#${mainShadowId})` };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={width}
      height={height}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        cursor: onClick ? "pointer" : "default",
        transition: "filter 0.2s ease",
        ...style,
      }}
      {...props}
    >
      <defs>
        <filter id={seatShadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2.5"
            floodColor={highlighted ? "#007fff" : filterHighlighted ? "rgb(254, 178, 34)" : isFull ? "#ffb4b4" : "#000000"}
            floodOpacity={highlighted || filterHighlighted || isFull ? 0.35 : 0.25}
          />
        </filter>
        <filter id={mainShadowId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="0"
            dy={highlighted || filterHighlighted || isFull ? "4" : "2"}
            stdDeviation={highlighted || filterHighlighted || isFull ? "6" : "4"}
            floodColor={highlighted ? "#007fff" : filterHighlighted ? "rgb(254, 178, 34)" : isFull ? "#ffb4b4" : "#000000"}
            floodOpacity={highlighted || filterHighlighted || isFull ? 0.45 : 0.25}
          />
        </filter>
      </defs>
      <circle cx="100" cy="30" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="150" cy="50" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="170" cy="100" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="150" cy="150" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="100" cy="170" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="50" cy="150" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="30" cy="100" r="18" fill={currentFill} {...seatShadowProps} />
      <circle cx="50" cy="50" r="18" fill={currentFill} {...seatShadowProps} />
      <circle
        cx="100"
        cy="100"
        r="60"
        fill={currentFill}
        // stroke={currentStroke}
        strokeWidth="2"
        {...mainShadowProps}
      />
      {centerText && (
        <text
          x="100"
          y="100"
          fill={currentTextFill}
          fontSize={textSize}
          fontWeight="700"
          textAnchor="middle"
          dominantBaseline="central"
        >
          {centerText}
        </text>
      )}
    </svg>
  );
};

export default RoundTableIcon;

