"use client";

import React, { useState } from "react";
import styled from "styled-components";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";
import { deleteSubAdmin } from "@/services/api/module/subAdmin";

function TeamMembersSection({ subAdmins = [], isLoading = false, onDelete }) {
  const [deleteConfirm, setDeleteConfirm] = useState({
    open: false,
    id: null,
    loading: false,
  });
  const [errorAlert, setErrorAlert] = useState({
    open: false,
    title: "",
    description: "",
  });

  // Map ข้อมูลจาก API response
  const mappedMembers = subAdmins.map((subAdmin) => {
    // ตรวจสอบ status จาก password หรือ isAcceptPdpa
    // ถ้ามี password แสดงว่า active, ถ้าไม่มีแสดงว่า pending
    const hasPassword = subAdmin.password && subAdmin.password.trim() !== "";
    const status = hasPassword ? "active" : "pending";
    
    return {
      id: subAdmin.id,
      name: subAdmin.fullname || subAdmin.email || "N/A",
      email: subAdmin.email || "",
      role: subAdmin?.role || "ผู้ถูกเชิญ",
      status: status,
    };
  });

  const handleDeleteClick = (id) => {
    setDeleteConfirm({
      open: true,
      id: id,
      loading: false,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm.id) return;

    setDeleteConfirm((prev) => ({ ...prev, loading: true }));
    try {
      await deleteSubAdmin(deleteConfirm.id);
      setDeleteConfirm({ open: false, id: null, loading: false });
      if (onDelete) {
        onDelete();
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "ไม่สามารถลบชื่อผู้ใช้งานได้";
      setDeleteConfirm({ open: false, id: null, loading: false });
      setErrorAlert({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: errorMessage,
      });
    }
  };

  const handleCancelDelete = () => {
    setDeleteConfirm({ open: false, id: null, loading: false });
  };

  if (isLoading) {
    return (
      <Card>
        <LoadingState message="กำลังโหลดข้อมูล..." fullscreen={false} size="md" />
      </Card>
    );
  }

  return (
    <Card>
      <Header>
        <Title>รายชื่อผู้ใช้งาน Reseller</Title>
      </Header>

      {mappedMembers.length === 0 ? (
        <EmptyState>
          <EmptyText>ไม่มีชื่อผู้ใช้งานที่ได้ส่งคำเชิญ</EmptyText>
        </EmptyState>
      ) : (
        <TableWrapper>
          <Table>
            <TableHead>
              <tr>
                <Th align="left">Email</Th>
                <Th>Role</Th>
                <Th>Status</Th>
                {/* <Th>Action</Th> */}
              </tr>
            </TableHead>
            <TableBody>
              {mappedMembers.map((member) => (
                <Tr key={member.id}>
                  <Td align="left">
                    <Name>{member.email}</Name>
                  </Td>
                  <Td>
                    <RoleBadge>{member.role}</RoleBadge>
                  </Td>
                  <Td>
                    <StatusPill data-status={member.status}>
                      {member.status === "active" ? "Active" : "Pending"}
                    </StatusPill>
                  </Td>
                  {/* <Td align="center">
                    <IconButton 
                      type="button" 
                      aria-label="Remove member"
                      onClick={() => handleDeleteClick(member.id)}
                    >
                      <DeleteOutlineOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Td> */}
                </Tr>
              ))}
            </TableBody>
          </Table>
        </TableWrapper>
      )}

      <AlertComponent
        open={deleteConfirm.open}
        title="ยืนยันการลบ"
        description="คุณต้องการลบชื่อผู้ใช้งานนี้หรือไม่?"
        type="confirm"
        confirmButtonLabel="ลบ"
        cancelButtonLabel="ยกเลิก"
        confirmLoading={deleteConfirm.loading}
        onConfirm={handleConfirmDelete}
        onClose={handleCancelDelete}
      />

      <AlertComponent
        open={errorAlert.open}
        title={errorAlert.title}
        description={errorAlert.description}
        type="error"
        onClose={() => setErrorAlert({ open: false, title: "", description: "" })}
      />
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: auto;
  max-height: 100vh;
  overflow-y: auto;
  margin-bottom: 20px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
  @media (max-width: 820px) {
    font-size: 1rem;
  }
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 1rem;
  color: #6b7280;
`;

const TableWrapper = styled.div`
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  table-layout: auto;
  min-width: 600px;

  @media (max-width: 768px) {
    min-width: 100%;
  }
`;

const TableHead = styled.thead``;

const TableBody = styled.tbody``;

const Th = styled.th`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "center"};
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;
  border-bottom: 1px solid #e5e7eb;
  white-space: nowrap;
  min-width: fit-content;

  @media (max-width: 768px) {
    padding: 10px 12px;
    font-size: 0.875rem;
    white-space: normal;
    word-wrap: break-word;
    min-width: fit-content;
  }
`;


const Td = styled.td`
  padding: 12px 16px;
  text-align: ${(p) => p.align || "center"};
  color: #4a4a4a;
  font-size: 1rem;
  border-bottom: 1px solid #f3f4f6;
  word-wrap: break-word;
  word-break: break-word;
  min-width: 80px;
  white-space: nowrap;

  @media (max-width: 768px) {
    padding: 10px 12px;
    font-size: 0.875rem;
    min-width: fit-content;
    white-space: nowrap;
    max-width: none;
  }
`;


const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const Name = styled.div`
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;
`;

const Email = styled.div`
  font-size: 11px;
  color: #6b7280;
`;

const RoleBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 1rem;
  color: #4a4a4a;
  background: #e5e7eb;
`;

const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 70px;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 500;
  background: ${(p) =>
    p["data-status"] === "active"
      ? "rgba(16, 185, 129, 0.12)"
      : "rgba(234, 179, 8, 0.16)"};
  color: ${(p) =>
    p["data-status"] === "active" ? "#16a34a" : "#92400e"};
`;

const IconButton = styled.button`
  width: 100%;
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #ef4444;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    opacity: 0.7;
  }
`;

const EmptyState = styled.div`
  padding: 32px 16px;
  text-align: center;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #6b7280;
`;

export default TeamMembersSection;


