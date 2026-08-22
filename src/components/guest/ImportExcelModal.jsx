"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import styled from "styled-components";
import * as XLSX from "xlsx";
import DeleteIcon from "../common/DeleteIcon";
import EditIcon from "../common/EditIcon";
import AlertComponent from "../AlertComponent";

// map ชื่อ header จากไฟล์ Excel -> ชื่อ key ที่ใช้ในระบบ
const HEADER_KEY_MAP = {
  ชื่อแขก: "guestName",
  "เลขที่นั่ง/โต๊ะ": "seatNumber", // จะ map เป็น tableNo ภายหลัง
  tableNo: "tableNo",
  table: "tableNo",
  โต๊ะ: "tableNo",
  จำนวน: "count",
  "จำนวน(รวมทั้งหมด)": "count",
  pax: "count",
  หมายเหตุ: "dietaryNotes",
  specialNote: "dietaryNotes",
  note: "dietaryNotes",
  อัปเดตล่าสุด: "updatedAt",
};

/**
 * @param {{
 *  open: boolean;
 *  onClose: () => void;
 *  onSave: (rows: any[]) => void;
 *  eventId?: string;
 *  guestData?: Array<{ guestName?: string; name?: string }>;
 *  onDownloadTemplate?: () => Promise<void>;
 * }} props
 */
function ImportExcelModal({
  open,
  onClose,
  onSave,
  eventId,
  guestData = [],
  onDownloadTemplate,
}) {
  const [importedRows, setImportedRows] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingRowId, setEditingRowId] = useState(null);
  const [editingData, setEditingData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(null);
  const inputRef = useRef(null);
  const dropzoneRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    type: "info",
    description: "",
  });

  // สร้าง set ของชื่อแขกที่มีอยู่แล้ว (case-insensitive)
  const existingGuestNames = useMemo(() => {
    const names = new Set();
    guestData.forEach((guest) => {
      const name = (guest.guestName || guest.name || "").trim().toLowerCase();
      if (name) {
        names.add(name);
      }
    });
    return names;
  }, [guestData]);

  // เช็คว่า row ไหนซ้ำกับ guest list ที่มีอยู่
  const duplicateRowIds = useMemo(() => {
    const duplicates = new Set();
    importedRows.forEach((row) => {
      const guestName = (row.guestName || "").trim().toLowerCase();
      if (guestName && existingGuestNames.has(guestName)) {
        duplicates.add(row._tempId);
      }
    });
    return duplicates;
  }, [importedRows, existingGuestNames]);

  const hasDuplicates = duplicateRowIds.size > 0;

  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return importedRows;
    const term = searchTerm.toLowerCase();
    return importedRows.filter((row) => {
      const guestName = (row.guestName || "").toLowerCase();
      const tableNo = (row.tableNo || "").toString().toLowerCase();
      const dietaryNotes = (row.dietaryNotes || "").toLowerCase();
      return (
        guestName.includes(term) ||
        tableNo.includes(term) ||
        dietaryNotes.includes(term)
      );
    });
  }, [importedRows, searchTerm]);

  // Reset เมื่อเปิด modal ใหม่
  useEffect(() => {
    if (open) {
      setImportedRows([]);
      setSearchTerm("");
      setSelectedFileName(null);
    }
  }, [open]);

  if (!open) return null;

  const handleDownloadTemplate = async () => {
    if (!onDownloadTemplate) return;

    setIsDownloading(true);
    try {
      await onDownloadTemplate();
    } catch (error) {
      setAlertState({
        open: true,
        title: "ไม่สามารถดาวน์โหลดเทมเพลตได้",
        type: "error",
        description: "กรุณาลองใหม่อีกครั้ง",
      });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // เก็บชื่อไฟล์
    setSelectedFileName(file.name);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      if (!sheetName) {
        setAlertState({
          open: true,
          title: "ไม่พบข้อมูลในไฟล์ Excel",
          type: "error",
          description: "กรุณาตรวจสอบไฟล์ Excel อีกครั้ง",
        });
        return;
      }

      const worksheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(worksheet, {
        header: 1,
        defval: "",
        raw: false,
      });

      if (!rows.length) {
        setAlertState({
          open: true,
          title: "ไฟล์ Excel ไม่มีข้อมูล",
          type: "error",
          description: "กรุณาตรวจสอบไฟล์ Excel อีกครั้ง",
        });
        setImportedRows([]);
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
        .map((row, index) => {
          const obj = {};
          headers.forEach((key, idx) => {
            obj[key] = row[idx] ?? "";
          });
          // Map seatNumber เป็น tableNo เพื่อให้ตรงกับ API
          if (obj.seatNumber && !obj.tableNo) {
            obj.tableNo = obj.seatNumber;
          }
          // เพิ่ม temporary id สำหรับการลบ
          obj._tempId = `temp_${Date.now()}_${index}`;
          return obj;
        });

      setImportedRows(result);
    } catch (error) {
      console.error("Import Excel failed:", error);
      setAlertState({
        open: true,
        title: "ไม่สามารถอ่านไฟล์ Excel ได้",
        type: "error",
        description: "กรุณาตรวจสอบไฟล์อีกครั้ง",
      });
    }
  };

  const handleDeleteRow = (tempId) => {
    setImportedRows((prev) => prev.filter((row) => row._tempId !== tempId));
  };

  const handleDeleteAllDuplicates = () => {
    setImportedRows((prev) =>
      prev.filter((row) => !duplicateRowIds.has(row._tempId))
    );
  };

  const handleEditRow = (row) => {
    setEditingRowId(row._tempId);
    setEditingData({
      guestName: row.guestName || "",
      count: row.count || "",
      tableNo: row.tableNo || "",
      dietaryNotes: row.dietaryNotes || "",
    });
  };

  const handleUpdateRow = (tempId) => {
    setImportedRows((prev) =>
      prev.map((row) =>
        row._tempId === tempId ? { ...row, ...editingData } : row
      )
    );
    setEditingRowId(null);
    setEditingData({});
  };

  const handleCancelEdit = () => {
    setEditingRowId(null);
    setEditingData({});
  };

  const handleEditFieldChange = (field, value) => {
    setEditingData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (importedRows.length === 0) {
      setAlertState({
        open: true,
        title: "ไม่มีข้อมูลที่จะบันทึก",
        type: "error",
        description: "กรุณาเลือกไฟล์ Excel เพื่อนำเข้าข้อมูล",
      });
      return;
    }

    // ลบ _tempId ออกก่อนส่งไป
    const cleanedRows = importedRows.map(({ _tempId, ...rest }) => rest);
    onSave(cleanedRows);
    setImportedRows([]);
    setSearchTerm("");
    onClose();
  };

  const handleFileClick = () => {
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.click();
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith(".xlsx")) {
      const fakeEvent = { target: { files: [file] } };
      handleFileChange(fakeEvent);
    } else {
      setAlertState({
        open: true,
        title: "ไฟล์ไม่ถูกต้อง",
        type: "error",
        description: "กรุณาเลือกไฟล์ .xlsx เท่านั้น",
      });
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleRemoveFile = () => {
    setImportedRows([]);
    setSelectedFileName(null);
    setSearchTerm("");
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <>
      <AlertComponent
        open={alertState.open}
        title={alertState.title}
        type={alertState.type}
        description={alertState.description}
        onClose={() => setAlertState({ ...alertState, open: false })}
      />
      <Overlay>
        <ModalContainer>
          <Header>
            <Title>นำเข้ารายชื่อจากไฟล์</Title>
            {/* <CloseIcon type="button" onClick={onClose}>
              ×
            </CloseIcon> */}
          </Header>

          {/* Step 1: Download Template */}
          {!selectedFileName && (
            <StepContainer>
              <Step2Container>
                <div className="flex flex-col gap-2">
                  <StepTitle>ขั้นตอนที่ 1: ดาวน์โหลดเทมเพลตมาตรฐาน</StepTitle>
                  <StepDescription>
                    ดาวน์โหลดไฟล์เทมเพลต Excel (.xlsx)
                    เพื่อเพิ่มรายชื่อผู้ร่วมงาน
                  </StepDescription>
                </div>
                <DownloadButton
                  type="button"
                  onClick={handleDownloadTemplate}
                  disabled={isDownloading}
                >
                  {isDownloading ? (
                    <>
                      <Spinner />
                      <span>กำลังดาวน์โหลด...</span>
                    </>
                  ) : (
                    <>
                      <DownloadIcon>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={20}
                          height={20}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="17 8 12 3 7 8"></polyline>
                          <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                      </DownloadIcon>
                      <span>ดาวน์โหลดเทมเพลต (.xlsx)</span>
                    </>
                  )}
                </DownloadButton>
              </Step2Container>

              <Step2Container>
                <div className="flex flex-col gap-2">
                  <StepTitle>ขั้นตอนที่ 2: อัปโหลดไฟล์ที่เตรียมไว้</StepTitle>
                  <StepDescription>
                    ลากไฟล์ Excel ที่กรอกข้อมูลเรียบร้อยแล้วมาวางที่นี่
                    หรือกดปุ่มเพื่อเลือกไฟล์
                  </StepDescription>
                </div>
                <UploadSection
                  ref={dropzoneRef}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  $isDragging={isDragging}
                >
                  {!selectedFileName && (
                    <DropzoneArea $isDragging={isDragging}>
                      <DropzoneIcon>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width={48}
                          height={48}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="17 8 12 3 7 8"></polyline>
                          <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                      </DropzoneIcon>
                      <DropzoneText>
                        {isDragging ? (
                          <>วางไฟล์ที่นี่</>
                        ) : (
                          <>
                            ลากไฟล์มาวางที่นี่ หรือ{" "}
                            <UploadLinkButton
                              type="button"
                              onClick={handleFileClick}
                            >
                              กดเพื่อเลือกไฟล์
                            </UploadLinkButton>
                          </>
                        )}
                      </DropzoneText>
                      <FileTypeInfo>รองรับไฟล์: .xlsx</FileTypeInfo>
                    </DropzoneArea>
                  )}

                  <HiddenInput
                    ref={inputRef}
                    type="file"
                    accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={handleFileChange}
                  />

                  {importedRows.length > 0 && (
                    <FileInfo>
                      จำนวนรายชื่อที่นำเข้า: {importedRows.length}
                      {hasDuplicates && (
                        <>
                          <WarningText>
                            {" "}
                            {duplicateRowIds.size} รายชื่อที่ซ้ำกัน
                          </WarningText>
                          <DeleteDuplicatesButton
                            type="button"
                            onClick={handleDeleteAllDuplicates}
                          >
                            ลบรายการที่ซ้ำทั้งหมด
                          </DeleteDuplicatesButton>
                        </>
                      )}
                    </FileInfo>
                  )}
                </UploadSection>
              </Step2Container>
            </StepContainer>
          )}

          {importedRows?.length === 0 && !!selectedFileName && (
            <ErrorMessage>ไฟล์นี้ไม่มีข้อมูลรายชื่อ</ErrorMessage>
          )}

          {importedRows.length > 0 && (
            <SearchSection>
              <SearchInputWrapper>
                <SearchIcon>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={24}
                    height={24}
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M9.5 16q-2.725 0-4.612-1.888T3 9.5t1.888-4.612T9.5 3t4.613 1.888T16 9.5q0 1.1-.35 2.075T14.7 13.3l5.6 5.6q.275.275.275.7t-.275.7t-.7.275t-.7-.275l-5.6-5.6q-.75.6-1.725.95T9.5 16m0-2q1.875 0 3.188-1.312T14 9.5t-1.312-3.187T9.5 5T6.313 6.313T5 9.5t1.313 3.188T9.5 14"
                    ></path>
                  </svg>
                </SearchIcon>
                <SearchInput
                  type="text"
                  placeholder="ค้นหารายชื่อจากไฟล์"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm.trim() ? (
                  <SearchClearButton
                    type="button"
                    aria-label="ล้างคำค้นหา"
                    onClick={() => setSearchTerm("")}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={16}
                      height={16}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </SearchClearButton>
                ) : null}
              </SearchInputWrapper>
            </SearchSection>
          )}
          {selectedFileName && (
            <SelectedFileContainer>
              <FileIcon>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={20}
                  height={20}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
              </FileIcon>
              <FileName>{selectedFileName}</FileName>
              <RemoveFileButton
                type="button"
                onClick={handleRemoveFile}
                aria-label="ลบไฟล์"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={16}
                  height={16}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </RemoveFileButton>
            </SelectedFileContainer>
          )}
          {!!importedRows.length && (
            <GroupTextDuplicate>
              <CountText>{`จำนวนรายชื่อที่นำเข้า: ${importedRows.length} คน`}</CountText>

              {hasDuplicates && importedRows.length > 0 && (
                <GroupTextDuplicate>
                  <WarningText>
                    พบ {duplicateRowIds.size} รายชื่อที่ซ้ำกัน
                  </WarningText>
                  <DeleteDuplicatesButton
                    type="button"
                    onClick={handleDeleteAllDuplicates}
                  >
                    ลบรายการที่ซ้ำทั้งหมด
                  </DeleteDuplicatesButton>
                </GroupTextDuplicate>
              )}
            </GroupTextDuplicate>
          )}

          {importedRows.length > 0 && (
            <TableSection>
              <Table>
                <thead>
                  <tr>
                    <Th>ชื่อ</Th>
                    <Th>จำนวน(รวมทั้งหมด)</Th>
                    <Th>หมายเหตุ</Th>
                    <Th>จัดการ</Th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <Tr>
                      <Td colSpan={5} $align="center">
                        <EmptyMessage>ไม่พบรายชื่อที่ค้นหา</EmptyMessage>
                      </Td>
                    </Tr>
                  ) : (
                    filteredRows.map((row) => {
                      const isDuplicate = duplicateRowIds.has(row._tempId);
                      const isEditing = editingRowId === row._tempId;
                      return (
                        <Tr key={row._tempId} $isDuplicate={isDuplicate}>
                          <Td $align="center">
                            {isEditing ? (
                              <EditInput
                                type="text"
                                value={editingData.guestName || ""}
                                onChange={(e) =>
                                  handleEditFieldChange(
                                    "guestName",
                                    e.target.value
                                  )
                                }
                              />
                            ) : (
                              row.guestName || "-"
                            )}
                          </Td>
                          <Td>
                            {isEditing ? (
                              <EditInput
                                type="number"
                                value={editingData.count || ""}
                                onChange={(e) =>
                                  handleEditFieldChange("count", e.target.value)
                                }
                              />
                            ) : (
                              row.count || "-"
                            )}
                          </Td>

                          <Td $align="center">
                            {isEditing ? (
                              <EditInput
                                type="text"
                                value={editingData.dietaryNotes || ""}
                                onChange={(e) =>
                                  handleEditFieldChange(
                                    "dietaryNotes",
                                    e.target.value
                                  )
                                }
                              />
                            ) : (
                              row.dietaryNotes || "-"
                            )}
                          </Td>
                          <Td>
                            <ActionButtons>
                              {isEditing ? (
                                <>
                                  <SaveButton
                                    type="button"
                                    onClick={() => handleUpdateRow(row._tempId)}
                                    title="Save"
                                  >
                                    บันทึก
                                  </SaveButton>
                                  <CancelButton
                                    type="button"
                                    onClick={handleCancelEdit}
                                    title="Cancel"
                                  >
                                    ยกเลิก
                                  </CancelButton>
                                </>
                              ) : (
                                <>
                                  <EditButton
                                    type="button"
                                    onClick={() => handleEditRow(row)}
                                    title="Edit"
                                  >
                                    <EditIcon width={24} height={24} />
                                  </EditButton>
                                  <DeleteButton
                                    type="button"
                                    onClick={() => handleDeleteRow(row._tempId)}
                                    title="Delete"
                                  >
                                    <DeleteIcon width={24} height={24} />
                                  </DeleteButton>
                                </>
                              )}
                            </ActionButtons>
                          </Td>
                        </Tr>
                      );
                    })
                  )}
                </tbody>
              </Table>
            </TableSection>
          )}

          <Footer>
            <PrimaryButton
              type="button"
              onClick={handleSave}
              disabled={importedRows.length === 0 || hasDuplicates || isSaving}
            >
              {isSaving ? (
                <>
                  <Spinner />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                "บันทึก"
              )}
            </PrimaryButton>
            <SecondaryButton
              type="button"
              onClick={onClose}
              disabled={isSaving}
            >
              ยกเลิก
            </SecondaryButton>
          </Footer>
        </ModalContainer>
      </Overlay>
    </>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
`;

const ModalContainer = styled.div`
  width: 90vw;
  max-width: 800px;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 16px;
  padding: 18px 20px 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow: hidden;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  font-weight: 600;
  color: #4a4a4a;
  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

const CloseIcon = styled.button`
  border: none;
  background: transparent;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  color: #6b7280;
`;

const SearchSection = styled.section`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const StepContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 16px;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  width: 100%;
`;

const SearchIcon = styled.div`
  position: absolute;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  pointer-events: none;
  z-index: 1;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const SearchClearButton = styled.button`
  position: absolute;
  right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition: color 0.2s ease;
  padding: 0;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    color: #111827;
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }
`;

const SearchInput = styled.input`
  flex: 1;
  width: 100%;
  padding: 14px 44px 14px 40px;
  border: none;
  border-bottom: 1px solid #e5e7eb;
  font-size: 14px;
  background: #ffffff;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
    border-color: #2563eb;
  }
`;

const StepIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
`;

const StepItem = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  opacity: ${(p) => (p.$active ? 1 : 0.4)};
`;

const StepNumber = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  background: ${(p) => (p.$active ? "#2563eb" : "#e5e7eb")};
  color: ${(p) => (p.$active ? "#ffffff" : "#6b7280")};
  transition: all 0.2s;
`;

const StepLabel = styled.div`
  font-size: 11px;
  color: #6b7280;
  text-align: center;
  white-space: nowrap;
`;

const StepConnector = styled.div`
  flex: 1;
  height: 2px;
  background: ${(p) => (p.$completed ? "#2563eb" : "#e5e7eb")};
  margin: 0 8px;
  transition: background 0.2s;
`;

const Step1Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 2px dashed #d1d5db;
  border-radius: 12px;
  background: #f9fafb;
  text-align: center;
`;

const Step2Container = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const StepTitle = styled.h3`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
  @media (max-width: 820px) {
    font-size: 1rem;
  }
`;

const StepDescription = styled.p`
  margin: 0;
  font-size: 13px;
  color: #4a4a4a;
  line-height: 1.5;
`;

const DownloadButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  background: #007fff;
  font-size: 1rem;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.2s;
  align-self: center;

  &:hover:not(:disabled) {
    background: #004d9b;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const DownloadIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const UploadSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;
`;

const DropzoneArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 24px;
  border: 2px dashed ${(p) => (p.$isDragging ? "#2563eb" : "#d1d5db")};
  border-radius: 12px;
  background: ${(p) => (p.$isDragging ? "#eff6ff" : "#f9fafb")};
  transition: all 0.2s;
  cursor: pointer;
  min-height: 200px;
`;

const DropzoneIcon = styled.div`
  color: #4a4a4a;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DropzoneText = styled.div`
  font-size: 14px;
  color: #4a4a4a;
  text-align: center;
`;

const UploadLinkButton = styled.button`
  border: none;
  background: transparent;
  color: #007fff;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
  font-size: inherit;

  &:hover {
    color: #004d9b;
  }
`;

const HiddenInput = styled.input`
  display: none;
`;

const FileTypeInfo = styled.div`
  font-size: 1rem;
  color: #4a4a4a;
  padding: 4px 0;
  line-height: 1.4;

  strong {
    color: #007fff;
    font-weight: 600;
    font-size: 1rem;
  }
`;

const SelectedFileContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #f0f9ff;
  border: 1px solid #bae6fd;
  border-radius: 8px;
  margin-top: 12px;
`;

const FileIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  color: #2563eb;
  flex-shrink: 0;
`;

const FileName = styled.span`
  flex: 1;
  font-size: 13px;
  color: #1e40af;
  font-weight: 500;
  word-break: break-all;
`;

const RemoveFileButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  background: transparent;
  color: #dc2626;
  cursor: pointer;
  border-radius: 4px;
  flex-shrink: 0;
  transition: background 0.2s;

  &:hover {
    background: #fee2e2;
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

const FileInfo = styled.div`
  font-size: 12px;
  color: #6b7280;
  padding: 4px 0;
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 11px;
  }

  @media (max-width: 480px) {
    gap: 6px;
    font-size: 10px;
  }
`;

const WarningText = styled.span`
  color: #dc2626;
  font-weight: 500;
`;

const GroupTextDuplicate = styled.div`
  display: flex;
  align-items: center;
  justify-content: end;
  gap: 8px;
`;

const DeleteDuplicatesButton = styled.button`
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid #dc2626;
  background: #ffffff;
  font-size: 11px;
  font-weight: 500;
  color: #dc2626;
  cursor: pointer;
  transition: all 0.2s;
  &:hover {
    background: #fef2f2;
    border-color: #b91c1c;
  }
`;

const TableSection = styled.div`
  flex: 1;
  overflow-y: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
`;

const Th = styled.th`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  position: sticky;
  top: 0;
  z-index: 1;
`;

const Td = styled.td`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
`;

const Tr = styled.tr`
  background: ${(p) => (p.$isDuplicate ? "#ffd0d0" : "transparent")};
  &:hover {
    background: ${(p) => (p.$isDuplicate ? "#ffc0c0" : "#f9fafb")};
  }
`;

const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
`;

const EditButton = styled.button`
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 4px;
  &:hover {
    opacity: 0.7;
  }
`;

const DeleteButton = styled.button`
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
  padding: 4px;
  &:hover {
    opacity: 0.7;
  }
`;

const CountText = styled.p`
  font-size: 14px;
  color: #4a4a4a;
  text-align: right;
  margin: 0;
`;

const SaveButton = styled.button`
  padding: 8px 4px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  cursor: pointer;
  color: #007fff;
  font-size: 0.875rem;
  font-weight: 500;
  width: 50px;
  @media (max-width: 820px) {
    font-size: 0.875rem;
  }
  &:hover {
    background-color: #004d9b;
    color: #ffffff;
  }
`;

const CancelButton = styled.button`
  width: 50px;
  padding: 8px 4px;
  border-radius: 12px;
  border: 1px solid #ff6161;
  background: #ffffff;
  cursor: pointer;
  font-size: 0.875rem;
  color: #ff6161;
  font-weight: 500;
  &:hover {
    background-color: #ff6161;
    color: #ffffff;
  }
`;

const EditInput = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  font-size: 12px;
  &:focus {
    outline: none;
    border-color: #004d9b;
  }
`;

const EmptyMessage = styled.div`
  padding: 20px;
  color: #9ca3af;
  font-size: 13px;
`;

const ErrorMessage = styled.div`
  color: #ff6161;
  font-size: 13px;
`;

const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-top: 4px;
`;

const SecondaryButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  color: #007fff;
  border: 1px solid #007fff;
  background: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s ease;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;

const PrimaryButton = styled.button`
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: none;
  background: #007fff;
  font-size: 1rem;
  font-weight: 500;
  color: #f9fafb;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity 0.2s ease, background 0.2s ease;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:not(:disabled):hover {
    background: #1d4ed8;
  }
`;

const Spinner = styled.div`
  width: 14px;
  height: 14px;
  border: 2px solid rgba(249, 250, 251, 0.3);
  border-top-color: #f9fafb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export default ImportExcelModal;
