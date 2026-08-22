"use client";
import React from "react";
import styled from "styled-components";
import Link from "next/link";
import { usePathname } from "next/navigation";
import HomeIcon from "@mui/icons-material/Home";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

const BreadCrumbContainer = styled.nav`
  /* margin-top: 52px; */
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  @media (min-width: 1920px) {
    margin-top: 0px;
  }
  
`;

const BreadCrumbItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;

  &:last-child {
    color: #000000;
    font-weight: 600;
  }
`;

const HomeLink = styled.a`
  display: flex;
  align-items: center;
  color: #4a4a4a;
  text-decoration: none;
  transition: color 0.2s ease;

  &:hover {
    color: #000000;
  }

  .MuiSvgIcon-root {
    font-size: 18px;
  }
`;

const Separator = styled.div`
  display: flex;
  align-items: center;
  color: #999;

  .MuiSvgIcon-root {
    font-size: 16px;
  }
`;

const CurrentPage = styled.span`
  color: #4a4a4a;
  font-size: 14px;
  text-transform: capitalize;
`;

const CrumbText = styled.span`
  color: #666;
  font-size: 14px;
  text-transform: capitalize;
`;

const CrumbLink = styled(Link)`
  color: #4a4a4a;
  font-size: 14px;
  text-decoration: none;
  text-transform: capitalize;

  &:hover {
    text-decoration: underline;
  }
`;

function BreadCrumb({ customLabels = {}, items = null }) {
  const pathname = usePathname();

  // Split path และกรอง empty strings
  const pathSegments = pathname.split("/").filter((segment) => segment !== "");

  // แปลง path segment เป็น readable text
  const formatSegment = (segment) => {
    return segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // ฟังก์ชัน truncate text ถ้าเกิน 100 ตัวอักษร
  const truncateText = (text) => {
    if (!text || typeof text !== "string") return text;
    return text.length > 20 ? text.substring(0, 20) + "..." : text;
  };

  // ถ้ามี items prop ให้ใช้ items แทน pathSegments
  const breadcrumbItems = items || pathSegments.map((segment, index) => ({
    label: customLabels[segment] || formatSegment(segment),
    href: "/" + pathSegments.slice(0, index + 1).join("/"),
  }));

  return (
    <BreadCrumbContainer>
      <BreadCrumbItem>
        <HomeLink href="/dashboard">
        <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24"><path fill="#4a4a4a" d="M4 19v-9q0-.475.213-.9t.587-.7l6-4.5q.525-.4 1.2-.4t1.2.4l6 4.5q.375.275.588.7T20 10v9q0 .825-.588 1.413T18 21h-3q-.425 0-.712-.288T14 20v-5q0-.425-.288-.712T13 14h-2q-.425 0-.712.288T10 15v5q0 .425-.288.713T9 21H6q-.825 0-1.412-.587T4 19"></path></svg>
        </HomeLink>
      </BreadCrumbItem>

      {breadcrumbItems.map((item, index) => {
        const isLast = index === breadcrumbItems.length - 1;
        const label = typeof item === "string" ? item : item.label;
        const href = typeof item === "string" ? "#" : item.href;
        const truncatedLabel = truncateText(label);

        return (
          <React.Fragment key={`breadcrumb-${index}`}>
            <Separator>
              <ChevronRightIcon />
            </Separator>
            <BreadCrumbItem>
              {isLast ? (
                <CurrentPage title={label.length > 20 ? label : undefined}>
                  {truncatedLabel}
                </CurrentPage>
              ) : (
                <CrumbLink href={href} title={label.length > 20 ? label : undefined}>
                  {truncatedLabel}
                </CrumbLink>
              )}
            </BreadCrumbItem>
          </React.Fragment>
        );
      })}
    </BreadCrumbContainer>
  );
}

export default BreadCrumb;
