"use client";

import React, { useMemo } from "react";
import styled from "styled-components";
import { CSVLink } from "react-csv";
import { downloadFile } from "@/services/api/module/downloadFile";

/**
 * ปุ่มสำหรับดาวน์โหลดข้อมูลเป็นไฟล์ CSV
 * - ถ้าไม่ได้ส่ง downloadPath มา จะใช้ react-csv download จาก prop data/headers
 * - ถ้าส่ง downloadPath มา จะ call API ผ่าน downloadFile แล้ว trigger download เอง
 *
 * @param {Object} props
 * @param {Array<Object>|Array<Array<any>>} [props.data] - ข้อมูลสำหรับ export (กรณีใช้ react-csv)
 * @param {Array<{label: string, key: string}>} [props.headers] - header ของ csv (react-csv)
 * @param {string} [props.filename] - ชื่อไฟล์ที่ต้องการดาวน์โหลด
 * @param {React.ReactNode} [props.children] - ข้อความบนปุ่ม (default: "Download CSV")
 * @param {string} [props.downloadPath] - ถ้ามีจะใช้ API path เช่น "/api/download/guest/template"
 */
function CsvDownloadButton({
  data,
  headers,
  filename = "export.csv",
  children,
  downloadPath,
}) {
  const csvData = useMemo(() => data || [], [data]);

  const handleApiDownload = async () => {
    if (!downloadPath) return;
    try {
      const blob = await downloadFile(downloadPath);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // สามารถเปลี่ยนเป็น toast / alert ได้ตามต้องการ
      console.error("download csv error", error);
    }
  };

  // กรณีใช้ API ดาวน์โหลดไฟล์จาก backend
  if (downloadPath) {
    return (
      <StyledButton type="button" onClick={handleApiDownload}>
        {children || "Download CSV"}
      </StyledButton>
    );
  }

  // กรณีใช้ react-csv จาก data ในฝั่ง client
  return (
    <StyledCsvLink data={csvData} headers={headers} filename={filename}>
      {children || "Download CSV"}
    </StyledCsvLink>
  );
}

const baseStyles = `
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
  text-decoration: none;

  &:hover {
    background: #f9fafb;
  }
`;

const StyledCsvLink = styled(CSVLink)`
  ${baseStyles}
`;

const StyledButton = styled.button`
  ${baseStyles}
`;

export default CsvDownloadButton;



