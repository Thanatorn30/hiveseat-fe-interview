"use client";

import React, { useEffect, useState } from "react";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";
import { useFormik } from "formik";
import {
  allGuestGroup,
  createGuestGroup,
  deleteGuestGroup,
  updateGuestGroup,
} from "@/services/api/module/guestGroup";
import AlertComponent from "@/components/AlertComponent";

/**
 * @param {{
 *  open: boolean;
 *  eventId: string;
 *  onClose: () => void;
 *  groups?: Array<{ id: string; name: string }>;
 *  onSaveGroup?: (groupName: string) => void;
 *  onEditGroup?: (id: string, newName: string) => void;
 *  onDeleteGroup?: (id: string) => void;
 * }} props
 */
function CreateGroupModal({
  open,
  eventId,
  onClose,
  groups = [],
  onSaveGroup,
  onEditGroup,
  onDeleteGroup,
}) {
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [allGroups, setAllGroups] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [alertModal, setAlertModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    title: "",
    description: "",
    type: "confirm",
    onConfirm: null,
  });
  const formik = useFormik({
    initialValues: {
      groupName: "",
    },
    validate: (values) => {
      const errors = {};
      if (!values.groupName || !values.groupName.trim()) {
        errors.groupName = "กรุณาระบุชื่อกลุ่ม";
      } else if (values.groupName.length > 50) {
        errors.groupName = "ชื่อกลุ่มต้องไม่เกิน 50 ตัวอักษร";
      }
      return errors;
    },
    onSubmit: async (values) => {
      await handleCreateGroup(values.groupName.trim());
    },
  });

  // fetch group
  const fetchGuestGroup = async (eventId) => {
    try {
      const response = await allGuestGroup(eventId);
      if (response && response.data) {
        const groupsData = Array.isArray(response.data) ? response.data : [];
        setAllGroups(groupsData);
      } else if (Array.isArray(response)) {
        setAllGroups(response);
      } else {
        setAllGroups([]);
      }
    } catch (error) {
      console.error("Error fetching guest groups", error);
      const errorMessage = error?.response?.data?.message || error?.message;
      if (errorMessage) {
        console.error(errorMessage);
      }
      setAllGroups([]);
    }
  };

  // create group
  const handleCreateGroup = async (groupName) => {
    if (!eventId) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "กรุณาระบุ eventId สำหรับ กลุ่มผู้เข้าร่วมงาน",
        type: "error",
      });
      return;
    }

    if (!groupName || !groupName.trim()) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "กรุณาระบุชื่อกลุ่ม",
        type: "error",
      });
      return;
    }

    try {
      const response = await createGuestGroup({
        eventId,
        name: groupName.trim(),
      });

      if (response && response.message) {
        setAlertModal({
          open: true,
          title:
            response.message === "success" || response.status === 201
              ? "สำเร็จ"
              : "แจ้งเตือน",
          type:
            response.message === "success" || response.status === 201
              ? "success"
              : "info",
        });
        if (response.message === "success" || response.status === 201) {
          formik.resetForm();
          fetchGuestGroup(eventId);
        }
      } else {
        setAlertModal({
          open: true,
          title: "สร้างกลุ่มสำเร็จ",
          type: "success",
        });
        formik.resetForm();
        fetchGuestGroup(eventId);
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message || error?.message || "ไม่สามารถสร้างได้";
      setAlertModal({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: errorMessage,
        type: "error",
      });
    }
  };

  // update group
  const handleUpdateGroup = async (id, groupName) => {
    if (isSaving) return; // ป้องกันการเรียกซ้ำ

    // if (!id || !groupName || !groupName.trim()) {
    //   alert("กรุณาระบุชื่อกลุ่ม");
    //   return;
    // }

    setIsSaving(true);
    try {
      const response = await updateGuestGroup({
        id,
        name: groupName.trim(),
      });

      if (response && response.message) {
        setAlertModal({
          open: true,
          title: "สร้างกลุ่มสำเร็จ",
          type: "success",
        });
        setEditingId(null);
        setEditingName("");
        await fetchGuestGroup(eventId);
      } else {
        setAlertModal({
          open: true,
          title: "อัปเดตกลุ่มสำเร็จ",
          type: "success",
        });
        setEditingId(null);
        setEditingName("");
        await fetchGuestGroup(eventId);
      }
    } catch (error) {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "ไม่สามารถอัปเดตได้";
      setAlertModal({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: errorMessage,
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete group
  const handleDeleteGroup = async (id) => {
    if (!id) {
      setAlertModal({
        open: true,
        title: "แจ้งเตือน",
        description: "ไม่พบ ID ของกลุ่ม",
        type: "error",
      });
      return;
    }

    // แสดง confirm modal
    setConfirmModal({
      open: true,
      title: "ยืนยันการลบ",
      description: "คุณต้องการลบหรือไม่?",
      type: "confirm",
      onConfirm: async () => {
        setConfirmModal((prev) => ({ ...prev, open: false }));
        try {
          const response = await deleteGuestGroup(id);

          if (response && response.message) {
            setAlertModal({
              open: true,
              title: "ลบกลุ่มสำเร็จ",
              type: "success",
            });
            fetchGuestGroup(eventId);
          }
        } catch (error) {
          const errorMessage =
            error?.response?.data?.message ||
            error?.message ||
            "ไม่สามารถลบกลุ่มได้";
          setAlertModal({
            open: true,
            title: "เกิดข้อผิดพลาด",
            description: errorMessage,
            type: "error",
          });
        }
      },
    });
  };

  useEffect(() => {
    if (open) {
      fetchGuestGroup(eventId);
    }
  }, [open]);

  if (!open) return null;

  // Logic for Button action
  const handleEdit = (group) => {
    setEditingId(group.id);
    setEditingName(group.name);
  };

  const handleSaveEdit = async (id, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!isSaving) {
      await handleUpdateGroup(id, editingName);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleDelete = async (id) => {
    await handleDeleteGroup(id);
  };
  // Logic for Button action

  const handleSubmit = (e) => {
    e.preventDefault();
    formik.handleSubmit(e);
  };

  return (
    <Overlay>
      <ModalCard>
        <Header>
          <Title>สร้างกลุ่มผู้เข้าร่วมงาน</Title>
        </Header>

        <FormSection onSubmit={handleSubmit}>
          <InputWrapper>
            <AppInput
              formik={formik}
              name="groupName"
              label="ชื่อกลุ่ม"
              placeholder="กรุณาระบุชื่อกลุ่ม"
              required
            />
          </InputWrapper>
          <SaveButton type="submit">บันทึก</SaveButton>
        </FormSection>

        <GroupsSection>
          <SectionTitle>รายการกลุ่ม</SectionTitle>
          <GroupsTable>
            <thead>
              <tr>
                <Th>ลำดับ</Th>
                <Th $align="left">ชื่อกลุ่ม</Th>
                <Th>จัดการ</Th>
              </tr>
            </thead>
            <tbody>
              {allGroups.length === 0 ? (
                <Tr>
                  <Td colSpan={3} $align="center">
                    <EmptyMessage>ยังไม่มีกลุ่ม</EmptyMessage>
                  </Td>
                </Tr>
              ) : (
                allGroups.map((group, index) => (
                  <Tr key={group.id}>
                    <Td>{index + 1}</Td>
                    <Td $align="left">
                      {editingId === group.id ? (
                        <EditInput
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSaveEdit(group.id, e);
                            } else if (e.key === "Escape") {
                              handleCancelEdit();
                            }
                          }}
                          autoFocus
                        />
                      ) : (
                        group.name
                      )}
                    </Td>
                    <Td>
                      <ActionButtons>
                        {editingId === group.id ? (
                          <>
                            <ActionButtonSave
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                handleSaveEdit(group.id, e);
                              }}
                            >
                              บันทึก
                            </ActionButtonSave>
                            <ActionButtonCancel
                              type="button"
                              onClick={handleCancelEdit}
                            >
                              ยกเลิก
                            </ActionButtonCancel>
                          </>
                        ) : (
                          <>
                            <ActionButtonSave
                              type="button"
                              onClick={() => handleEdit(group)}
                            >
                              แก้ไข
                            </ActionButtonSave>
                            <ActionButtonCancel
                              type="button"
                              onClick={() => handleDelete(group.id)}
                            >
                              ลบ
                            </ActionButtonCancel>
                          </>
                        )}
                      </ActionButtons>
                    </Td>
                  </Tr>
                ))
              )}
            </tbody>
          </GroupsTable>
        </GroupsSection>

        <Footer>
          <SecondaryButton type="button" onClick={onClose}>
            ปิด
          </SecondaryButton>
        </Footer>
      </ModalCard>

      <AlertComponent
        open={alertModal.open}
        onClose={() => setAlertModal({ ...alertModal, open: false })}
        title={alertModal.title}
        description={alertModal.description}
        type={alertModal.type}
      />

      <AlertComponent
        open={confirmModal.open}
        onClose={() => setConfirmModal((prev) => ({ ...prev, open: false }))}
        onConfirm={confirmModal.onConfirm || (() => {})}
        title={confirmModal.title}
        description={confirmModal.description}
        type={confirmModal.type}
        confirmButtonLabel="ยืนยัน"
        cancelButtonLabel="ยกเลิก"
      />
    </Overlay>
  );
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
`;

const ModalCard = styled.div`
  width: 600px;
  max-width: 95vw;
  max-height: 90vh;
  background: #ffffff;
  border-radius: 16px;
  padding: 18px 20px 16px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.25);
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.625rem;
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

const FormSection = styled.form`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e5e7eb;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
`;

const InputWrapper = styled.div`
  flex: 1;
  min-width: 0;
`;

const SaveButton = styled.button`
  padding: 12px 24px;
  border-radius: 8px;
  border: none;
  background: #007fff;
  font-size: 1rem;
  font-weight: 500;
  color: #ffffff;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: background 0.2s ease;

  &:hover {
    background: #004d9b;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    width: 100%;
    padding: 12px;
  }
`;

const GroupsSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-height: 0;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 14px;
  font-weight: 500;
  color: #4a4a4a;
`;

const GroupsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
`;

const Th = styled.th`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
`;

const Td = styled.td`
  padding: 10px 8px;
  text-align: ${(p) => p.$align || "center"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
`;

const Tr = styled.tr`
  &:hover {
    background: #f9fafb;
  }
`;

const EditInput = styled.input`
  width: 100%;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #007fff;
  font-size: 13px;
  outline: none;

  &:focus {
    border-color: #004d9b;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
`;

const ActionButtonSave = styled.button`
width: 65px;
  padding: 6px 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #007fff;
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    background: #004d9b;
    border: 1px solid #004d9b;
  }
`;

const ActionButtonCancel = styled.button`
  width: 65px;
  padding: 6px 12px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  color: #007fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;

// const DeleteActionButton = styled(ActionButton)`
//   border-color: #fca5a5;
//   color: #dc2626;

//   &:hover {
//     background: #fef2f2;
//   }
// `;

const EmptyMessage = styled.div`
  padding: 20px;
  color: #9ca3af;
  font-size: 13px;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
`;

const SecondaryButton = styled.button`
  padding: 8px 16px;
  border-radius: 12px;
  border: 1px solid #007fff;
  background: #ffffff;
  color: #007fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;

export default CreateGroupModal;
