import React, { useState } from "react";

/**
 * Delete Icon Component
 * @param {Object} props
 * @param {number|string} [props.width=24] - Width of the icon
 * @param {number|string} [props.height=24] - Height of the icon
 * @param {string} [props.color="#ff6161"] - Fill color of the icon
 * @param {string} [props.className] - Additional CSS class name
 */
function DeleteIcon({ width = 24, height = 24, color = "#ff6161", className }) {
  const [isHovered, setIsHovered] = useState(false);

  // Darker shade when hovered
  const hoverColor = "#cc4d4d";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      className={className}
      style={{ cursor: "pointer", transition: "all 0.2s ease" }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <path
        fill={isHovered ? hoverColor : color}
        d="M19 4h-3.5l-1-1h-5l-1 1H5v2h14M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6z"
        style={{ transition: "fill 0.2s ease" }}
      ></path>
    </svg>
  );
}

export default DeleteIcon;

