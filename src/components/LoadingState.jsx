import React from "react";
import styled from "styled-components";
import { Spinner } from "react-bootstrap";

const SIZE_STYLE_MAP = {
  sm: {
    width: "1.5rem",
    height: "1.5rem",
    borderWidth: "0.2em",
  },
  md: {
    width: "2.5rem",
    height: "2.5rem",
    borderWidth: "0.25em",
  },
  lg: {
    width: "3.5rem",
    height: "3.5rem",
    borderWidth: "0.3em",
  },
};

/**
 * LoadingState
 * แสดงสถานะกำลังโหลดด้วย react-bootstrap Spinner
 */
function LoadingState({
  message = "กำลังโหลดข้อมูล...",
  variant = "primary",
  animation = "border",
  size = "md",
  fullscreen = false,
  className,
  children,
}) {
  const resolvedSize = SIZE_STYLE_MAP[size] ? size : "md";
  const spinnerStyle = SIZE_STYLE_MAP[resolvedSize];
  const displayText = children || message;
  const wrapperStyle = fullscreen
    ? { height: "100vh", minHeight: "50vh" }
    : { height: "auto", minHeight: "120px" };

  return (
    <LoadingWrapper className={className} style={wrapperStyle}>
      <StyledSpinner
        animation={animation}
        variant={variant}
        size={resolvedSize === "sm" ? "sm" : undefined}
        $customsize={resolvedSize}
        style={resolvedSize === "sm" ? undefined : spinnerStyle}
        role="status"
      >
        <span className="visually-hidden">Loading...</span>
      </StyledSpinner>
      {displayText ? <LoadingText>{displayText}</LoadingText> : null}
    </LoadingWrapper>
  );
}

const LoadingWrapper = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 12px;
  padding: 24px 16px;
`;

const StyledSpinner = styled(Spinner)`
  ${(props) =>
    props.$customsize && props.$customsize !== "sm"
      ? `
    width: ${SIZE_STYLE_MAP[props.$customsize].width};
    height: ${SIZE_STYLE_MAP[props.$customsize].height};
    border-width: ${SIZE_STYLE_MAP[props.$customsize].borderWidth};
  `
      : ""}
`;

const LoadingText = styled.span`
  font-size: 14px;
  color: #6b7280;
  text-align: center;
`;

export default LoadingState;


