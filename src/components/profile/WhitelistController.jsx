"use client";

import React, { useMemo, useState } from "react";
import styled from "styled-components";
import { useFormik } from "formik";
import Modal from "react-bootstrap/Modal";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import AddIcon from "@mui/icons-material/Add";
import LoadingState from "@/components/LoadingState";
import AlertComponent from "@/components/AlertComponent";
import AppInput from "@/components/formComponent/AppInput";
import {
  createWhitelist,
  updateWhitelist,
  deleteWhitelist,
} from "@/services/api/module/whitelist";

const normalizePackageId = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : value;
};

function WhitelistController({
  whitelists = [],
  packages = [],
  isLoading = false,
  onChanged,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editModal, setEditModal] = useState({
    open: false,
    whitelist: null,
  });
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    whitelist: null,
  });
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });

  const packageOptions = useMemo(
    () =>
      (Array.isArray(packages) ? packages : []).map((pkg) => ({
        id: pkg.id,
        name: pkg.name || `Package #${pkg.id}`,
      })),
    [packages]
  );

  const createFormik = useFormik({
    initialValues: {
      email: "",
      packageId: "",
    },
    validate: (values) => {
      const errors = {};

      if (!values.email?.trim()) {
        errors.email = "กรุณาระบุ Email";
      } else if (!/\S+@\S+\.\S+/.test(values.email.trim())) {
        errors.email = "รูปแบบ Email ไม่ถูกต้อง";
      }

      if (!values.packageId) {
        errors.packageId = "กรุณาเลือก Package";
      }

      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      setIsSubmitting(true);
      try {
        await createWhitelist({
          email: values.email.trim(),
          packageId: normalizePackageId(values.packageId),
        });

        resetForm();
        setAlertState({
          open: true,
          title: "สำเร็จ",
          description: "เพิ่ม Whitelist สำเร็จ",
          type: "success",
        });

        if (onChanged) {
          await onChanged();
        }
      } catch (error) {
        setAlertState({
          open: true,
          title: "เกิดข้อผิดพลาด",
          description: error?.message || "ไม่สามารถเพิ่ม Whitelist ได้",
          type: "error",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const editFormik = useFormik({
    initialValues: {
      packageId: "",
      isUsed: false,
    },
    validate: (values) => {
      const errors = {};
      if (!values.packageId) {
        errors.packageId = "กรุณาเลือก Package";
      }
      return errors;
    },
    onSubmit: async (values) => {
      if (!editModal.whitelist?.id) return;
      setIsSubmitting(true);
      try {
        await updateWhitelist(editModal.whitelist.id, {
          packageId: normalizePackageId(values.packageId),
          isUsed: Boolean(values.isUsed),
        });

        setEditModal({ open: false, whitelist: null });
        setAlertState({
          open: true,
          title: "สำเร็จ",
          description: "อัปเดต Whitelist สำเร็จ",
          type: "success",
        });

        if (onChanged) {
          await onChanged();
        }
      } catch (error) {
        setAlertState({
          open: true,
          title: "เกิดข้อผิดพลาด",
          description: error?.message || "ไม่สามารถอัปเดต Whitelist ได้",
          type: "error",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const handleOpenEdit = (item) => {
    setEditModal({ open: true, whitelist: item });
    editFormik.setValues({
      packageId: item?.packageId ?? item?.package?.id ?? "",
      isUsed: Boolean(item?.isUsed),
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.whitelist?.id) return;

    setIsSubmitting(true);
    try {
      await deleteWhitelist(deleteModal.whitelist.id);
      setDeleteModal({ open: false, whitelist: null });
      setAlertState({
        open: true,
        title: "สำเร็จ",
        description: "ลบ Whitelist สำเร็จ",
        type: "success",
      });

      if (onChanged) {
        await onChanged();
      }
    } catch (error) {
      setAlertState({
        open: true,
        title: "เกิดข้อผิดพลาด",
        description: error?.message || "ไม่สามารถลบ Whitelist ได้",
        type: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <Header>
          <Title>Whitelist</Title>
          <Subtitle>กำลังโหลดข้อมูล...</Subtitle>
        </Header>
        <LoadingState message="กำลังโหลดข้อมูล Whitelist..." />
      </Card>
    );
  }

  return (
    <Card>
      <Header>
        <Title>Whitelist</Title>
        <Subtitle>กำหนดสิทธิ์แพ็กเกจให้ผู้ใช้งานรายอีเมล</Subtitle>
      </Header>

      <CreateForm onSubmit={createFormik.handleSubmit}>
        <FieldGrid>
          <AppInput
            formik={createFormik}
            name="email"
            label="Email"
            placeholder="example@company.com"
            required
          />
          <AppInput
            formik={createFormik}
            name="packageId"
            type="select"
            label="Package"
            placeholder="เลือก Package"
            data={packageOptions}
            required
          />
        </FieldGrid>
        <CreateButton type="submit" disabled={isSubmitting}>
          <AddIcon fontSize="small" />
          สร้าง Whitelist
        </CreateButton>
      </CreateForm>

      {whitelists.length === 0 ? (
        <EmptyState>ยังไม่มีข้อมูล Whitelist</EmptyState>
      ) : (
        <TableWrapper>
          <StyledTable>
            <thead>
              <tr>
                <th>#</th>
                <th>Email</th>
                <th>Package</th>
                <th>ใช้งานแล้ว</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {whitelists.map((item, index) => (
                <tr key={item.id || `${item.adminId}-${item.packageId}-${index}`}>
                  <td>{index + 1}</td>
                  <td>{item?.admin?.email || "-"}</td>
                  <td>{item?.package?.name || "-"}</td>
                  <td>
                    <UsedBadge $used={Boolean(item?.isUsed)}>
                      {item?.isUsed ? "ใช่" : "ไม่"}
                    </UsedBadge>
                  </td>
                  <td>
                    <ActionRow>
                      <IconButton type="button" onClick={() => handleOpenEdit(item)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        type="button"
                        onClick={() =>
                          setDeleteModal({
                            open: true,
                            whitelist: item,
                          })
                        }
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </ActionRow>
                  </td>
                </tr>
              ))}
            </tbody>
          </StyledTable>
        </TableWrapper>
      )}

      <Modal
        show={editModal.open}
        onHide={() => setEditModal({ open: false, whitelist: null })}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>แก้ไข Whitelist</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <FieldGrid>
            <AppInput
              formik={editFormik}
              name="packageId"
              type="select"
              label="Package"
              placeholder="เลือก Package"
              data={packageOptions}
              required
            />
            {/* <AppInput
              formik={editFormik}
              name="isUsed"
              type="switch"
              label="ใช้งานแล้ว"
            /> */}
          </FieldGrid>
        </Modal.Body>
        <Modal.Footer>
          <ModalButton
            type="button"
            $variant="secondary"
            onClick={() => setEditModal({ open: false, whitelist: null })}
          >
            ยกเลิก
          </ModalButton>
          <ModalButton
            type="button"
            onClick={editFormik.handleSubmit}
            disabled={isSubmitting}
          >
            บันทึก
          </ModalButton>
        </Modal.Footer>
      </Modal>

      <AlertComponent
        open={deleteModal.open}
        type="confirm"
        title="ยืนยันการลบ Whitelist"
        description="คุณต้องการลบรายการนี้ใช่หรือไม่?"
        onClose={() => setDeleteModal({ open: false, whitelist: null })}
        onConfirm={handleConfirmDelete}
        confirmLoading={isSubmitting}
        confirmButtonLabel="ลบรายการ"
        cancelButtonLabel="ยกเลิก"
      />

      <AlertComponent
        open={alertState.open}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
        onClose={() => setAlertState({ open: false })}
        onConfirm={() => setAlertState({ open: false })}
      />
    </Card>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h3`
  margin: 0;
  color: #1f2937;
  font-size: 1.25rem;
  font-weight: 600;
`;

const Subtitle = styled.p`
  margin: 0;
  color: #6b7280;
  font-size: 0.95rem;
`;

const CreateForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FieldGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(1, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 768px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const CreateButton = styled.button`
  align-self: end;
  border: none;
  border-radius: 12px;
  background: #007fff;
  color: #ffffff;
  padding: 8px 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
  cursor: pointer;

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  border: 1px dashed #d1d5db;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  color: #6b7280;
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    border-bottom: 1px solid #e5e7eb;
    padding: 10px 8px;
    text-align: left;
    font-size: 0.9rem;
  }

  th {
    color: #374151;
    font-weight: 600;
  }

  td {
    color: #4b5563;
  }
`;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const IconButton = styled.button`
  width: 32px;
  height: 32px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #ffffff;
  color: #4b5563;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const UsedBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  color: #ffffff;
  background: ${({ $used }) => ($used ? "#0fb050" : "#f63a3a")};
`;

const ModalButton = styled.button`
  border: ${({ $variant }) =>
    $variant === "secondary" ? "1px solid #d1d5db" : "none"};
  border-radius: 10px;
  background: ${({ $variant }) => ($variant === "secondary" ? "#fff" : "#007fff")};
  color: ${({ $variant }) => ($variant === "secondary" ? "#4b5563" : "#fff")};
  padding: 8px 14px;
  font-weight: 500;
  cursor: pointer;

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

export default WhitelistController;
