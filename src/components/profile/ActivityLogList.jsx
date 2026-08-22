"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";
import { getActivityLogById } from "@/services/api/module/admin";

function ActivityLogList({ adminId, customerName, open, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchDate, setSearchDate] = useState("");
  const [selectedModule, setSelectedModule] = useState("");
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  const fetchActivityLogs = useCallback(async () => {
    if (!adminId) return;

    setLoading(true);
    try {
      const response = await getActivityLogById(adminId);
      setLogs(response.data || []);
    } catch (error) {
      setLogs([]);
      setAlertState({
        open: true,
        title: "โหลดข้อมูลไม่สำเร็จ",
        description: error.message || "ไม่สามารถโหลด Activity Log ได้",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [adminId]);

  useEffect(() => {
    if (open && adminId) {
      fetchActivityLogs();
    }
  }, [open, adminId, fetchActivityLogs]);

  // Get unique modules from logs
  const uniqueModules = useMemo(() => {
    const modules = new Set();
    logs.forEach((log) => {
      const module = log.module || log.modelType;
      if (module) {
        modules.add(module);
      }
    });
    return Array.from(modules).sort();
  }, [logs]);

  // Filter logs by date and module
  const filteredLogs = useMemo(() => {
    let filtered = logs;

    // Filter by date
    if (searchDate) {
      const searchDateObj = new Date(searchDate);
      const searchDateStr = searchDateObj.toISOString().split("T")[0]; // YYYY-MM-DD

      filtered = filtered.filter((log) => {
        const logDate = log.createdAt || log.created_at;
        if (!logDate) return false;

        const logDateObj = new Date(logDate);
        const logDateStr = logDateObj.toISOString().split("T")[0]; // YYYY-MM-DD

        return logDateStr === searchDateStr;
      });
    }

    // Filter by module
    if (selectedModule) {
      filtered = filtered.filter((log) => {
        const logModule = log.module || log.modelType;
        return logModule === selectedModule;
      });
    }

    return filtered;
  }, [logs, searchDate, selectedModule]);

  if (!open) return null;

  return (
    <>
      <ModalOverlay onClick={onClose}>
        <ModalCard onClick={(e) => e.stopPropagation()}>
          <ModalHeader>
            <ModalTitle>Activity Log - {customerName}</ModalTitle>
            <ModalCloseButton type="button" onClick={onClose}>
              ×
            </ModalCloseButton>
          </ModalHeader>
          <ModalBody>
            {loading ? (
              <LoadingStateWrapper>
                <LoadingState message="กำลังโหลดข้อมูล..." />
              </LoadingStateWrapper>
            ) : logs.length === 0 ? (
              <EmptyState>
                <EmptyText>ไม่มี Activity Log</EmptyText>
              </EmptyState>
            ) : (
              <>
                <SearchContainer>
                  <FilterGroup>
                    <FilterItem>
                      <SearchLabel>ค้นหาตามวันที่:</SearchLabel>
                      <DateInput
                        type="date"
                        value={searchDate}
                        onChange={(e) => setSearchDate(e.target.value)}
                      />
                    </FilterItem>
                    <FilterItem>
                      <SearchLabel>กรองตาม Module:</SearchLabel>
                      <SelectInput
                        value={selectedModule}
                        onChange={(e) => setSelectedModule(e.target.value)}
                      >
                        <option value="">ทั้งหมด</option>
                        {uniqueModules.map((module) => (
                          <option key={module} value={module}>
                            {module}
                          </option>
                        ))}
                      </SelectInput>
                    </FilterItem>
                  </FilterGroup>
                  {(searchDate || selectedModule) && (
                    <ClearButton
                      type="button"
                      onClick={() => {
                        setSearchDate("");
                        setSelectedModule("");
                      }}
                    >
                      ล้างการค้นหา
                    </ClearButton>
                  )}
                </SearchContainer>
                <TableContainer>
                  <Table>
                    <thead>
                      <tr>
                        <Th align="left">Action</Th>
                        <Th align="left">Module</Th>
                        <Th align="left">Event Log</Th>
                        <Th align="left">IP</Th>
                        <Th align="left">Created At</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.length === 0 ? (
                        <Tr>
                          <Td colSpan={5} align="center">
                            <EmptyText>ไม่พบข้อมูลที่ค้นหา</EmptyText>
                          </Td>
                        </Tr>
                      ) : (
                        filteredLogs.map((log, index) => {
                      const formattedDate = log.createdAt || log.created_at
                        ? new Date(log.createdAt || log.created_at).toLocaleString("th-TH", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "-";

                      return (
                        <Tr key={log.id || index}>
                          <Td align="left">
                            <ActionText>{log.action || "-"}</ActionText>
                          </Td>
                          <Td align="left">
                            <Text>{log.module || log.modelType || "-"}</Text>
                          </Td>
                          <Td align="left">
                            <EventLogText>
                              {log.metadata
                                ? typeof log.metadata === "object"
                                  ? JSON.stringify(log.metadata, null, 2)
                                  : log.metadata
                                : "-"}
                            </EventLogText>
                          </Td>
                          <Td align="left">
                            <Text>{log.ipAddress || log.ip || "-"}</Text>
                          </Td>
                          <Td align="left">
                            <Text>{formattedDate}</Text>
                          </Td>
                        </Tr>
                      );
                    })
                      )}
                    </tbody>
                  </Table>
                </TableContainer>
              </>
            )}
          </ModalBody>
          <ModalFooter>
            <SecondaryButton type="button" onClick={onClose}>
              ปิด
            </SecondaryButton>
          </ModalFooter>
        </ModalCard>
      </ModalOverlay>

      <AlertComponent
        open={alertState.open}
        onClose={() => setAlertState({ ...alertState, open: false })}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />
    </>
  );
}

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 1000px;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 14px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`;

const ModalTitle = styled.h2`
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #111827;
`;

const ModalCloseButton = styled.button`
  border: none;
  background: transparent;
  font-size: 28px;
  line-height: 1;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #f3f4f6;
  }
`;

const ModalBody = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;

const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  flex-shrink: 0;
`;

const SecondaryButton = styled.button`
  padding: 8px 16px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f9fafb;
    border-color: #9ca3af;
  }
`;

const TableContainer = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
`;

const Th = styled.th`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "left"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "left"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  vertical-align: top;
`;

const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const ActionText = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #111827;
`;

const Text = styled.div`
  font-size: 12px;
  color: #374151;
`;

const EventLogText = styled.div`
  font-size: 12px;
  color: #374151;
  white-space: pre-wrap;
  word-wrap: break-word;
  max-width: 400px;
`;

const EmptyState = styled.div`
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #6b7280;
`;

const LoadingStateWrapper = styled.div`
  padding: 40px 20px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SearchContainer = styled.div`
  margin-bottom: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
`;

const FilterGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
`;

const FilterItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const SearchLabel = styled.label`
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  white-space: nowrap;
`;

const DateInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 13px;
  color: #111827;
  background: #ffffff;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: #007fff;
    box-shadow: 0 0 0 3px rgba(0, 127, 255, 0.1);
  }

  &::-webkit-calendar-picker-indicator {
    cursor: pointer;
  }
`;

const SelectInput = styled.select`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 13px;
  color: #111827;
  background: #ffffff;
  cursor: pointer;
  min-width: 150px;

  &:focus {
    outline: none;
    border-color: #007fff;
    box-shadow: 0 0 0 3px rgba(0, 127, 255, 0.1);
  }
`;

const ClearButton = styled.button`
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #6b7280;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  align-self: flex-start;

  &:hover {
    background: #f3f4f6;
    border-color: #9ca3af;
    color: #374151;
  }
`;

export default ActivityLogList;

