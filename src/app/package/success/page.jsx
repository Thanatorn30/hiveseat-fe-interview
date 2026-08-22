"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import styled from "styled-components";
import Link from "next/link";
import { getPackageById } from "@/services/api/module/packages";
import { useAdmin } from "@/hooks/useAdmin";
import { useAdminPurchases } from "@/hooks/useAdminPurchases";
import { getPaymentReceipt, getPaymentIntent, createPaymentHistory } from "@/services/api/module/payments";
import { logger } from "@/utils/logger";

export default function PackageSuccessPage() {
  const searchParams = useSearchParams();
  const packageId = searchParams.get("packageId");
  const paymentIntentId = searchParams.get("payment_intent") || searchParams.get("paymentIntentId");
  const [packageData, setPackageData] = useState(null);
  const [paymentIntentData, setPaymentIntentData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPrinting, setIsPrinting] = useState(false);
  const [paymentHistoryCreated, setPaymentHistoryCreated] = useState(false);
  const { admin, fetchAdmin } = useAdmin();
  const { purchases, fetchPurchases } = useAdminPurchases();

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  useEffect(() => {
    if (packageId) {
      fetchPurchases({ packageId });
    }
  }, [packageId, fetchPurchases]);

  useEffect(() => {
    if (!packageId) {
      setIsLoading(false);
      return;
    }

    let mounted = true;
    setIsLoading(true);

    getPackageById(packageId)
      .then((data) => {
        if (mounted) {
          const normalized = data?.data ?? data ?? null;
          setPackageData(normalized);
        }
      })
      .catch((error) => {
        logger.error(error, "getPackageById error");
        if (mounted) {
          setPackageData(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [packageId]);

  // หา paymentIntentId จากหลายแหล่ง
  const resolvedPaymentIntentId = useMemo(() => {
    // 1. ตรวจสอบจาก URL params ก่อน
    if (paymentIntentId) {
      return paymentIntentId;
    }
    
    // 2. ลองหาจาก admin.adminPurchases
    if (admin?.adminPurchases?.length && packageId) {
      const adminPurchase = admin.adminPurchases.find(
        (p) => p.packageId === packageId
      ) || admin.adminPurchases[0];
      
      if (adminPurchase) {
        return (
          adminPurchase.paymentIntentId ||
          adminPurchase.stripePaymentIntentId ||
          adminPurchase.payment_intent_id ||
          null
        );
      }
    }
    
    // 3. ลองหาจาก purchases ที่ fetch มา
    if (purchases?.length && packageId) {
      const purchase = purchases.find((p) => p.packageId === packageId) || purchases[0];
      if (purchase) {
        return (
          purchase.paymentIntentId ||
          purchase.stripePaymentIntentId ||
          purchase.payment_intent_id ||
          null
        );
      }
    }
    
    return null;
  }, [paymentIntentId, admin, purchases, packageId]);

  // หา adminPurchasesId จาก adminPurchases หรือ purchases
  const resolvedAdminPurchasesId = useMemo(() => {
    // 1. ลองหาจาก admin.adminPurchases
    if (admin?.adminPurchases?.length && packageId) {
      const adminPurchase = admin.adminPurchases.find(
        (p) => p.packageId === packageId
      ) || admin.adminPurchases[0];
      
      if (adminPurchase?.id) {
        return adminPurchase.id;
      }
    }
    
    // 2. ลองหาจาก purchases ที่ fetch มา
    if (purchases?.length && packageId) {
      const purchase = purchases.find((p) => p.packageId === packageId) || purchases[0];
      if (purchase?.id) {
        return purchase.id;
      }
    }
    
    return null;
  }, [admin, purchases, packageId]);

  // Fetch payment intent data
  useEffect(() => {
    if (!resolvedPaymentIntentId) {
      return;
    }

    let mounted = true;
    
    getPaymentIntent(resolvedPaymentIntentId)
      .then((data) => {
        if (mounted) {
          // Normalize response - อาจจะเป็น data.data หรือ data โดยตรง
          const normalized = data?.data ?? data ?? null;
          setPaymentIntentData(normalized);
        }
      })
      .catch((error) => {
        logger.error(error, "getPaymentIntent error");
        if (mounted) {
          setPaymentIntentData(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [resolvedPaymentIntentId]);

  // Create payment history when payment is successful
  useEffect(() => {
    // ตรวจสอบว่ามีข้อมูลครบถ้วนและ payment success แล้ว
    if (
      !paymentHistoryCreated &&
      paymentIntentData?.status === "succeeded" &&
      resolvedPaymentIntentId &&
      packageId &&
      admin?.id &&
      resolvedAdminPurchasesId
    ) {
      let mounted = true;
      
      // ดึง receipt URL ก่อน
      getPaymentReceipt(resolvedPaymentIntentId)
        .then((receiptResponse) => {
          if (!mounted) return;
          
          // ตรวจสอบ receipt URL ในหลายรูปแบบที่ backend อาจจะ return
          const receiptUrl =
            receiptResponse?.receiptUrl ||
            receiptResponse?.receipt_url ||
            receiptResponse?.data?.receiptUrl ||
            receiptResponse?.data?.receipt_url ||
            receiptResponse?.url ||
            receiptResponse?.data?.url ||
            receiptResponse?.charge?.receipt_url ||
            receiptResponse?.charges?.data?.[0]?.receipt_url;

      const payload = {
        paymentIntentId: resolvedPaymentIntentId,
        packageId: packageId,
        adminId: admin.id,
        adminPurchasesId: resolvedAdminPurchasesId,
        amount: paymentIntentData.amount, // amount ใน cents
        currency: paymentIntentData.currency || "thb",
        status: paymentIntentData.status,
        paymentMethodTypes: paymentIntentData.payment_method_types || [],
            receipt: receiptUrl || null, // เพิ่ม field receipt
      };

          return createPaymentHistory(payload);
        })
        .then((data) => {
          if (mounted) {
            setPaymentHistoryCreated(true);
          }
        })
        .catch((error) => {
          logger.error(error, "Error creating payment history");
          // ไม่ throw error เพื่อไม่ให้กระทบ UX
          // แต่ยังคง set flag เพื่อไม่ให้เรียกซ้ำ
          if (mounted) {
            setPaymentHistoryCreated(true);
          }
        });

      return () => {
        mounted = false;
      };
    }
  }, [paymentIntentData, resolvedPaymentIntentId, packageId, admin, resolvedAdminPurchasesId, paymentHistoryCreated]);

  // คำนวณ amount จาก payment intent (amount เป็น cents)
  const priceValue = useMemo(() => {
    // ใช้ amount จาก payment intent ก่อน (แปลงจาก cents เป็นบาท)
    if (paymentIntentData?.amount) {
      return Number(paymentIntentData.amount) / 100;
    }
    // ถ้าไม่มี payment intent data ให้ใช้จาก package data
    return packageData?.price ? Number(packageData.price) : 0;
  }, [paymentIntentData, packageData]);

  const displayPrice = useMemo(() => {
    if (Number.isFinite(priceValue) && priceValue > 0) {
      const currency = paymentIntentData?.currency?.toUpperCase() || "THB";
      return new Intl.NumberFormat("th-TH", {
        style: "currency",
        currency: currency,
        minimumFractionDigits: 2,
      }).format(priceValue);
    }
    return "0.00";
  }, [priceValue, paymentIntentData]);

  // แสดง payment method types
  const paymentMethodTypes = useMemo(() => {
    if (paymentIntentData?.payment_method_types) {
      const types = paymentIntentData.payment_method_types;
      const typeMap = {
        card: "บัตรเครดิต/เดบิต",
        promptpay: "พร้อมเพย์",
        bank_transfer: "โอนเงิน",
        cash: "เงินสด",
      };
      return types.map((type) => typeMap[type] || type).join(", ");
    }
    return "Credit Card";
  }, [paymentIntentData]);

  // Transaction ID จาก payment intent id
  const transactionId = useMemo(() => {
    if (paymentIntentData?.id) {
      return paymentIntentData.id;
    }
    if (resolvedPaymentIntentId) {
      return resolvedPaymentIntentId;
    }
    if (packageId) {
      return packageId.slice(0, 12);
    }
    return null;
  }, [paymentIntentData, resolvedPaymentIntentId, packageId]);

  const handlePrint = async () => {
    setIsPrinting(true);

    try {
      // ตรวจสอบว่ามี paymentIntentId หรือไม่
      // paymentIntentId คือค่า "id" จาก PaymentIntent object (เช่น "pi_3SfzlJLvbJCA0ZAI0e9wIIhc")
      if (!resolvedPaymentIntentId) {
        logger.warn("No paymentIntentId found, printing current page");
        // ถ้าไม่มี paymentIntentId ให้พิมพ์หน้าปัจจุบัน
        setTimeout(() => {
          window.print();
          setIsPrinting(false);
        }, 100);
        return;
      }

      // ดึง receipt จาก backend API
      // Backend จะใช้ paymentIntentId ไปดึง PaymentIntent จาก Stripe
      // และดึง receipt_url จาก Charge object ที่เกี่ยวข้อง
      try {
        const response = await getPaymentReceipt(resolvedPaymentIntentId);
        
        // ตรวจสอบ receipt URL ในหลายรูปแบบที่ backend อาจจะ return
        // Receipt URL มักจะอยู่ใน Charge object: charge.receipt_url
        const receiptUrl =
          response?.receiptUrl ||
          response?.receipt_url ||
          response?.data?.receiptUrl ||
          response?.data?.receipt_url ||
          response?.url ||
          response?.data?.url ||
          response?.charge?.receipt_url ||
          response?.charges?.data?.[0]?.receipt_url;

        logger.log("response---->",response)

        if (receiptUrl) {
          // เปิด receipt จาก Stripe ในหน้าต่างใหม่
          // Stripe receipt page สามารถพิมพ์ได้โดยตรง
          const receiptWindow = window.open(receiptUrl, "_blank");
          
          // รอให้หน้าต่างเปิดเสร็จแล้วแสดง print dialog
          if (receiptWindow) {
            receiptWindow.addEventListener("load", () => {
              setTimeout(() => {
                receiptWindow.print();
                setIsPrinting(false);
              }, 500);
            });
          } else {
            // ถ้าเปิดหน้าต่างไม่ได้ (อาจถูก popup blocker) ให้พิมพ์หน้าปัจจุบันแทน
            logger.warn("Could not open receipt window, printing current page");
            setTimeout(() => {
              window.print();
              setIsPrinting(false);
            }, 100);
          }
          return;
        } else {
          logger.warn("No receipt URL in response, printing current page");
          // ถ้าไม่มี receipt URL ให้พิมพ์หน้าปัจจุบัน
          setTimeout(() => {
            window.print();
            setIsPrinting(false);
          }, 100);
        }
      } catch (apiError) {
        logger.error(apiError, "Error fetching receipt from API");
        // ถ้า API error ให้พิมพ์หน้าปัจจุบันแทน
        setTimeout(() => {
          window.print();
          setIsPrinting(false);
        }, 100);
      }
    } catch (error) {
      logger.error(error, "Unexpected error in handlePrint");
      // ถ้าเกิด error ให้พิมพ์หน้าปัจจุบันแทน
      setTimeout(() => {
        window.print();
        setIsPrinting(false);
      }, 100);
    }
  };

  const handleClose = () => {
    window.location.href = "/dashboard";
  };

  return (
    <PageRoot>
      <SuccessCard>
        <IconWrapper>
          <CheckmarkIcon viewBox="0 0 24 24" fill="none">
            <CheckmarkPath
              d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
              fill="white"
            />
          </CheckmarkIcon>
        </IconWrapper>
        <Title>ชำระเงินสำเร็จ</Title>

        {!isLoading && (
          <PaymentDetails>
            <DetailRow>
              <DetailLabel>ชนิดการชำระเงิน</DetailLabel>
              <DetailValue>{paymentMethodTypes}</DetailValue>
            </DetailRow>
            <DetailRow>
              <DetailLabel>ธนาคาร</DetailLabel>
              <DetailValue>Stripe</DetailValue>
            </DetailRow>
            {admin?.email && (
              <DetailRow>
                <DetailLabel>อีเมล</DetailLabel>
                <DetailValue>{admin.email}</DetailValue>
              </DetailRow>
            )}
            <DetailRow>
              <DetailLabel $bold>จำนวนเงินที่ชำระ</DetailLabel>
              <DetailValue $bold>{displayPrice}</DetailValue>
            </DetailRow>
            {transactionId && (
              <DetailRow>
                <DetailLabel>รหัสธุรกรรม</DetailLabel>
                <DetailValue>{transactionId}</DetailValue>
              </DetailRow>
            )}
            {paymentIntentData?.status && (
              <DetailRow>
                <DetailLabel>สถานะ</DetailLabel>
                <DetailValue>
                  {paymentIntentData.status === "succeeded" ? "สำเร็จ" : paymentIntentData.status}
                </DetailValue>
              </DetailRow>
            )}
          </PaymentDetails>
        )}

        <Actions>
          <PrintButton onClick={handlePrint} disabled={isPrinting}>
            {isPrinting ? "กำลังโหลด..." : "พิมพ์รายละเอียดการชำระเงิน"}
          </PrintButton>
          <CloseButton onClick={handleClose}>ปิด</CloseButton>
        </Actions>
      </SuccessCard>
    </PageRoot>
  );
}

const PageRoot = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  padding: 0px;

  @media (max-width: 820px) {
    padding: 24px 20px;
  }

  @media print {
    padding: 0;
    background: #ffffff;
    min-height: auto;
  }
`;

const SuccessCard = styled.div`
  width: min(600px, 95vw);
  background: #ffffff;
  border-radius: 12px;
  padding: 40px 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  text-align: center;

  @media print {
    width: 100%;
    max-width: 100%;
    padding: 20px;
    box-shadow: none;
    border: none;
    border-radius: 0;
    page-break-inside: avoid;
  }
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CheckmarkIcon = styled.svg`
  width: 64px;
  height: 64px;
  background: #10b981;
  border-radius: 50%;
  display: block;
  padding: 0;
`;

const CheckmarkPath = styled.path`
  fill: #ffffff;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #10b981;
  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const PaymentDetails = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 8px;
`;

const DetailRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 16px;
`;

const DetailLabel = styled.span`
  text-align: left;
  font-size: 1rem;
  color: #4a4a4a;
  font-weight: ${(props) => (props.$bold ? "600" : "400")};
`;

const DetailValue = styled.span`
  text-align: right;
  font-size: 1rem;
  color: #4a4a4a;
  font-weight: ${(props) => (props.$bold ? "700" : "400")};
`;

const Actions = styled.div`
  display: flex;
  flex-direction: row;
  gap: 12px;
  width: 100%;

  @media print {
    display: none;
  }
  @media (max-width: 820px) {
    flex-direction: column;
    gap: 12px;
  }
`;

const PrintButton = styled.button`
  flex: 1;
  padding: 14px 32px;
  border-radius: 6px;
  border: none;
  background: #007fff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #004d9b;
  }

  &:active:not(:disabled) {
    background: #004d9b;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const CloseButton = styled.button`
  flex: 1;
  padding: 14px 32px;
  border-radius: 6px;
  border: 1px solid ;
  background: #ffffff;
  color: #007fff;
  font-size: 1rem;
  font-weight: 500;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    border: 1px solid #004d9b;
    color: #004d9b;
  }

  &:active {
    border: 1px solid #004d9b;
    color: #004d9b;
  }
`;

