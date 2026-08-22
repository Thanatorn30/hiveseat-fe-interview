"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormik } from "formik";
import styled from "styled-components";
import AppInput from "@/components/formComponent/AppInput";
import AlertComponent from "@/components/AlertComponent";
import { createSubAdmin } from "@/services/api/module/subAdmin";
import { getQoutaSlots } from "@/services/api/module/qoutaSlot";
import LoadingState from "@/components/LoadingState";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSlotId(slot) {
  return slot?.id ?? slot?._id ?? slot?.value ?? slot?.slotId ?? "";
}

function isSlotDisabled(slot) {
  const used = Number(slot?.used ?? 0);
  const credit = Number(slot?.credit ?? 0);
  if (!Number.isFinite(used) || !Number.isFinite(credit)) return false;
  return credit > 0 && used >= credit;
}

function TeamInviteSection({
  onInviteSuccess,
  packageName,
  isAllowInviteTeam,
  subAdmins,
  admin,
  quotaSlots = [],
  isLoadingQuotaSlots = false,
}) {
  const [successAlert, setSuccessAlert] = useState({ open: false, description: "" });
  const [errorAlert, setErrorAlert] = useState({ open: false, title: "", description: "" });
  const [localQuotaSlots, setLocalQuotaSlots] = useState(
    Array.isArray(quotaSlots) ? quotaSlots : []
  );
  const normalizedQuotaSlots = Array.isArray(localQuotaSlots) ? localQuotaSlots : [];
  const selectOptions = useMemo(() => {
    return normalizedQuotaSlots.map((slot) => {
      const id = getSlotId(slot);
      const packName = slot?.adminPurchase?.package?.name || "แพ็กเกจ";
      const exp = slot?.adminPurchase?.expirationDate;
      const expDate = exp ? new Date(exp) : null;
      const expDateStr =
        expDate && !Number.isNaN(expDate.getTime())
          ? expDate.toLocaleDateString("th-TH", {
            year: "numeric",
            month: "numeric",
            day: "numeric",
          })
          : null;
      const slotUsed = Number(slot?.used ?? 0);
      const slotCredit = Number(slot?.credit ?? 0);
      const disabled = isSlotDisabled(slot);
      const optionName = `${packName} จำนวนที่ใช้: ${slotUsed}/${slotCredit}${expDateStr ? ` (หมดอายุ: ${expDateStr})` : ""
        }`;
      return {
        id: String(id),
        name: disabled ? `${optionName} (เต็มแล้ว)` : optionName,
        disabled,
      };
    });
  }, [normalizedQuotaSlots]);

  const inviteCredit = admin.eventCredit
  const adminInvited = subAdmins.length


  useEffect(() => {
    setLocalQuotaSlots(Array.isArray(quotaSlots) ? quotaSlots : []);
  }, [quotaSlots]);


  const formik = useFormik({
    initialValues: {
      email: "",
      qoutaSlotId: "",
    },
    validate: (values) => {
      const errors = {};
      if (!values.email) {
        errors.email = "กรุณากรอกอีเมล";
      } else if (!emailRegex.test(values.email)) {
        errors.email = "รูปแบบอีเมลไม่ถูกต้อง";
      }
      if (isAllowInviteTeam && !values.qoutaSlotId) {
        errors.qoutaSlotId = "กรุณาเลือกโควตา";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        setSuccessAlert((prev) => ({ ...prev, open: false }));
        setErrorAlert((prev) => ({ ...prev, open: false }));
        const payload = {
          email: values.email,
          isAllowInviteTeam: isAllowInviteTeam,
          qoutaSlotId: values.qoutaSlotId,
        };
        await createSubAdmin(payload);
        try {
          const quotaResponse = await getQoutaSlots();
          const latestSlots = Array.isArray(quotaResponse)
            ? quotaResponse
            : Array.isArray(quotaResponse?.data)
              ? quotaResponse.data
              : Array.isArray(quotaResponse?.result)
                ? quotaResponse.result
                : [];
          setLocalQuotaSlots(latestSlots);
        } catch (refreshQuotaError) {
          // ถ้า refresh โควตาไม่สำเร็จ ไม่บล็อก flow การเชิญผู้ใช้
        }
        setSuccessAlert({ open: true });
        resetForm();
        // เรียก callback เพื่อ refresh sub-admins list
        if (onInviteSuccess) {
          onInviteSuccess();
        }
      } catch (error) {
        const message = "อีเมลนี้ถูกใช้งานแล้ว";
        setErrorAlert({ open: true, title: "เกิดข้อผิดพลาด", description: message });
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    if (isLoadingQuotaSlots) return;
    const firstAvailableSlot = normalizedQuotaSlots.find(
      (slot) => !isSlotDisabled(slot)
    );
    const defaultSlotId = firstAvailableSlot
      ? String(getSlotId(firstAvailableSlot))
      : "";
    if (!formik.values.qoutaSlotId || !selectOptions.some((opt) => opt.id === formik.values.qoutaSlotId && !opt.disabled)) {
      formik.setFieldValue("qoutaSlotId", defaultSlotId, false);
    }
  }, [isLoadingQuotaSlots, normalizedQuotaSlots, selectOptions, formik.values.qoutaSlotId]);

  return (
    <Card>
      <Header>
        <Title>{`จัดการบัญชี Reseller`}</Title>
      </Header>

      <Form onSubmit={formik.handleSubmit} noValidate>
        <FormRow>
          <QuotaInputWrapper>
            {isLoadingQuotaSlots ? (
              <LoadingWrap>
                <LoadingState message="กำลังโหลดข้อมูลโควตา..." />
              </LoadingWrap>
            ) : (
              <AppInput
                formik={formik}
                name="qoutaSlotId"
                type="select"
                label="เลือกโควตาที่นำไป Reseller"
                placeholder="เลือกโควตา"
                data={selectOptions}
                value={formik.values.qoutaSlotId}
                onChange={(value) => formik.setFieldValue("qoutaSlotId", String(value))}
                disabled={!isAllowInviteTeam || formik.isSubmitting}
              />
            )}
          </QuotaInputWrapper>
          <EmailActionWrapper>
            <AppInput
              formik={formik}
              name="email"
              type="email"
              placeholder="กรอกอีเมลลูกค้า Reseller"
              label="อีเมลลูกค้า Reseller"
              required
              disabled={!isAllowInviteTeam || formik.isSubmitting}
            />
            <InviteButton
              type="submit"
              disabled={
                formik.isSubmitting ||
                Boolean(formik.errors.email) ||
                Boolean(formik.errors.qoutaSlotId) ||
                !isAllowInviteTeam ||
                isLoadingQuotaSlots ||
                selectOptions.every((item) => item.disabled)
              }
            >
              {formik.isSubmitting ? (
                <>
                  <ButtonSpinner />
                  กำลังส่ง...
                </>
              ) : (
                "ส่งคำเชิญ"
              )}
            </InviteButton>
          </EmailActionWrapper>
        </FormRow>
       
      </Form>

      <AlertComponent
        open={successAlert.open}
        title="ส่งคำเชิญสำเร็จ"
        description={successAlert.description}
        type="success"
        onClose={() => setSuccessAlert({ open: false, description: "" })}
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
  /* border: 1px solid #e5e7eb; */
  /* padding: 14px 18px 16px; */
  display: flex;
  flex-direction: column;
  gap: 8px;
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

const Form = styled.form`
  margin-top: 4px;
`;

const FormRow = styled.div`
  margin-top: 4px;
  display: flex;
  align-items: flex-end;
  gap: 12px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
`;

const QuotaInputWrapper = styled.div`
  width: 100%;
  /* flex: 1 1 280px; */
  min-width: 0;
`;

const EmailActionWrapper = styled.div`
  width: 100%;
  /* flex: 1.2 1 420px; */
  min-width: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: end;
  gap: 10px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    align-items: stretch;
  }
`;

const LoadingWrap = styled.div`
  width: 100%;
  min-height: 72px;
  display: flex;
  align-items: center;
`;

const InviteButton = styled.button`
  width: 144px;
  padding: 10px 18px;
  border-radius: 999px;
  border: none;
  background: #007fff;
  color: #f9fafb;
  font-weight: 500;
  font-size: 0.95rem;
  cursor: pointer;
  min-height: 46px;
  align-self: end;
  white-space: nowrap;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    &:hover {
      background: #007fff;
      color: #ffffff;
    }
  }

  &:hover:not(:disabled) {
    background: #004d9b;
    color: #ffffff;
  }

  @media (max-width: 768px) {
    width: 100%;
    min-width: 0;
    padding: 8px 16px;
  }
`;

const ButtonSpinner = styled.span`
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin-right: 8px;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export default TeamInviteSection;


