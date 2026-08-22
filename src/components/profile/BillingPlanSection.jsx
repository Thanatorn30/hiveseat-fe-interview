"use client";

import React, { useMemo } from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";

function BillingPlanSection({ paymentHistories = [], isLoading = false }) {
  const router = useRouter();
  // Calculate total amount and latest payment
  const planInfo = useMemo(() => {
    if (!Array.isArray(paymentHistories) || paymentHistories.length === 0) {
      return {
        planName: "Free trial",
        planDesc: "No active subscription",
        status: "Inactive",
        totalAmount: 0,
        packageName: null,
      };
    }

    // Get latest payment
    const latestPayment = paymentHistories
      .filter((p) => p.status === "succeeded")
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      })[0];

    // Get package name from latest payment's adminPurchase
    const packageName = latestPayment?.adminPurchase?.package?.name || 
                        latestPayment?.adminPurchases?.package?.name ||
                        null;

    // Get package description from latest payment's adminPurchase
    const packageDescription = latestPayment?.adminPurchase?.package?.description || 
                                latestPayment?.adminPurchases?.package?.description ||
                                null;

    // Format purchase date
    let formattedPurchaseDate = null;
    if (latestPayment?.createdAt) {
      const purchaseDate = new Date(latestPayment.createdAt);
      formattedPurchaseDate = purchaseDate.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }

    // Calculate total amount (in cents)
    const totalAmountInCents = paymentHistories
      .filter((p) => p.status === "succeeded")
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const totalAmount = totalAmountInCents / 100;

    // Format currency
    const currency = latestPayment?.currency?.toUpperCase() || "THB";
    let formattedAmount = "";
    if (currency === "THB") {
      formattedAmount = `฿${totalAmount.toFixed(2)}`;
    } else {
      formattedAmount = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
      }).format(totalAmount);
    }

    return {
      planName: packageName || "Pro Plan",
      planDesc: packageDescription || "ไม่มีรายละเอียดแพ็คเกจ",
      purchaseDate: formattedPurchaseDate,
      status: latestPayment ? "Active" : "Inactive",
      totalAmount: totalAmount,
      packageName: packageName,
    };
  }, [paymentHistories]);

  return (
    <Card>
      <TopRow>
        <PlanInfo>
          <PlanName>{`แพ็คเกจปัจจุบัน: ${planInfo.planName}`}</PlanName>
          {/* {planInfo.planDesc && (
            <PlanDesc>{planInfo.planDesc}</PlanDesc>
          )} */}
          {planInfo.purchaseDate && (
            <PurchaseDate>วันที่ซื้อล่าสุด: {planInfo.purchaseDate}</PurchaseDate>
          )}
        </PlanInfo>
        <SecondaryButton type="button" onClick={() => router.push("/package")}>อัปเกรดแพ็คเกจ</SecondaryButton>

      </TopRow>

      {/* <BottomRow>
        <SecondaryButton type="button" onClick={() => router.push("/package")}>อัปเกรดแพ็คเกจ</SecondaryButton>
      </BottomRow> */}
    </Card>
  );
}

const Card = styled.section`
  /* background: #007fff; */
  border-radius: 14px;
  padding: 16px 18px 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  
`;

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  @media (max-width: 820px) {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }

`;

const PlanInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  @media (max-width: 820px) {
    align-items: center;
    justify-content: center;
    
  }
`;

const PlanName = styled.div`
 margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: #4a4a4a;
`;

const PackageName = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #4a4a4a;
  opacity: 0.9;
`;

const PlanDesc = styled.div`
  font-size: 12px;
  color: #ffffff;
  opacity: 0.9;
`;

const PurchaseDate = styled.div`
  font-size: 1rem;
  color: #4a4a4a;
`;

const StatusBadge = styled.span`
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background: ${(props) => (props.$isActive ? "#03c94f" : "#6b7280")};
  color: #f9fafb;
  font-size: 11px;
  font-weight: 500;
`;

const BottomRow = styled.div`
  display: flex;
  gap: 8px;
`;

const PrimaryButton = styled.button`
  padding: 7px 14px;
  border-radius: 999px;
  border: none;
  background: #ffffff;
  color: #374151;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
`;

const SecondaryButton = styled.button`
  padding: 14px 32px;
  border-radius: 12px;
  border: 1px solid #007fff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #ffffff;
  color: #007fff;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }

  &:disabled {
    background: #007fff;
    color: #ffffff;
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export default BillingPlanSection;


