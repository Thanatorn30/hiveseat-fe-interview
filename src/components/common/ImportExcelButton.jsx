"use client";

import React, { useRef } from "react";
import styled from "styled-components";
import * as XLSX from "xlsx";
import { logger } from "@/utils/logger";

// map ชื่อ header จากไฟล์ Excel -> ชื่อ key ที่ใช้ในระบบ
const HEADER_KEY_MAP = {
  "ชื่อแขก": "guestName",
  "เลขที่นั่ง/โต๊ะ": "seatNumber",
  "จำนวน": "count",
  "หมายเหตุ": "dietaryNotes",
  "อัปเดตล่าสุด": "updatedAt",
};

/**
 * ปุ่มสำหรับเลือกไฟล์ Excel (.xlsx) แล้วแปลงเป็น array ของ object
 *
 * props:
 * - onImported: (rows) => void  // rows คือ array ของ object { [header]: value }
 */
function ImportExcelButton({ onImported, children }) {
  const inputRef = useRef(null);

  const handleClick = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.click();
    }
  };

  const handleChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) return;

      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: "",
        raw: false,
      });

      if (!rows.length) {
        onImported?.([]);
        return;
      }

      const [headerRow, ...dataRows] = rows;

      // แปลง header จาก Excel ให้เป็น key ตามที่กำหนดไว้ใน HEADER_KEY_MAP
      const headers = (headerRow || []).map((h, idx) => {
        const rawHeader = (h || "").toString().trim();
        const mappedKey = HEADER_KEY_MAP[rawHeader];

        // ถ้า header นี้อยู่ใน map ให้ใช้ชื่อ key ที่กำหนด
        if (mappedKey) return mappedKey;

        // ถ้าไม่รู้จัก header ให้ fallback เป็น col_1, col_2, ...
        return `col_${idx + 1}`;
      });

      const result = dataRows
        .filter((row) => row && row.some((cell) => cell !== "" && cell != null))
        .map((row) => {
          const obj = {};
          headers.forEach((key, index) => {
            obj[key] = row[index] ?? "";
          });
          return obj;
        });

      onImported?.(result);
      logger.log('🚀 ~ handleChange: ~ result:', result)
      if (!onImported) logger.log("Imported Excel rows:", result);
    } catch (error) {
      logger.error(error, "Import Excel failed");
    }
  };

  return (
    <>
      <Button type="button" onClick={handleClick}>
        {children || "Import Excel"}
      </Button>
      <HiddenInput
        ref={inputRef}
        type="file"
        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onChange={handleChange}
      />
    </>
  );
}

const Button = styled.button`
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  font-size: 12px;
  color: #374151;
  cursor: pointer;
`;

const HiddenInput = styled.input`
  display: none;
`;

export default ImportExcelButton;


