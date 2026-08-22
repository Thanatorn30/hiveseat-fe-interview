"use client";

import React, { useMemo, useState, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styled from "styled-components";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Link from "next/link";
import { confirmPaymentIntent } from "@/services/api/module/payments";
import { useAdminPurchases } from "@/hooks/useAdminPurchases";
import { useAdmin } from "@/hooks/useAdmin";
import { getPackageById } from "@/services/api/module/packages";
import { logger } from "@/utils/logger";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripeLoadFailureMessage =
  "ยังไม่ได้กำหนดค่า NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY หรือไม่สามารถโหลด Stripe ได้";

function CheckoutForm({ paymentIntentId, packageId, packageData }) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const { fetchPurchases, purchases } = useAdminPurchases();

  const { admin, fetchAdmin } = useAdmin();

  useEffect(() => {
    fetchAdmin();
  }, [fetchAdmin]);

  useEffect(() => {
    fetchPurchases({ packageId });
  }, [fetchPurchases, packageId]);

  const resolvedPurchase = useMemo(() => {
    if (!purchases?.length) return null;
    if (packageId) {
      return (
        purchases.find((purchase) => purchase.packageId === packageId) ||
        purchases[0]
      );
    }
    return purchases[0];
  }, [purchases, packageId]);

  const purchaseId = resolvedPurchase?.id;

  const handleSubmit = useCallback(
    async (event) => {
      event.preventDefault();
      setErrorMessage("");
      setInfoMessage("");

      if (!stripe || !elements) {
        setErrorMessage("Stripe ยังไม่พร้อมใช้งาน");
        return;
      }

      setIsSubmitting(true);

      try {
        let ensuredAdmin = admin;
        if (!ensuredAdmin) {
          ensuredAdmin = await fetchAdmin();
        }

        const { error: submitError } = await elements.submit();
        if (submitError) {
          throw submitError;
        }

        // PaymentElement จะจัดการ email ผ่าน billingDetails อัตโนมัติ
        // ไม่จำเป็นต้องส่ง receipt_email แยก เพราะ Stripe จะใช้ email จาก PaymentElement
        const { error, paymentIntent } = await stripe.confirmPayment({
          elements,
          redirect: "if_required",
        });

        if (error) {
          throw error;
        }

        const resolvedIntent =
          paymentIntent ||
          (await stripe.retrievePaymentIntent(paymentIntentId)).paymentIntent;

        if (!resolvedIntent) {
          throw new Error("ไม่พบข้อมูลการชำระเงิน");
        }

        const targetPurchaseId =
          ensuredAdmin?.adminPurchases?.[0]?.id ?? purchaseId ?? undefined;

        logger.log("resolvedIntent", resolvedIntent);
        logger.log("targetPurchaseId", targetPurchaseId);

        if (resolvedIntent.status === "succeeded") {
          const response = await confirmPaymentIntent({
            paymentIntentId: resolvedIntent.id,
            purchaseId: targetPurchaseId,
          });

          if (response?.message === "success") {
            const successParams = new URLSearchParams({
              packageId: packageId || "",
              paymentIntentId: resolvedIntent.id,
            });
            router.replace(`/package/success?${successParams.toString()}`);
            return;
          }

          setErrorMessage(
            response?.message || "ไม่สามารถยืนยันผลการชำระเงินจากเซิร์ฟเวอร์ได้"
          );
          return;
        }

        if (
          resolvedIntent.status === "processing" ||
          resolvedIntent.status === "requires_action"
        ) {
          setInfoMessage(
            "ระบบได้รับคำขอชำระเงินแล้ว โปรดสแกนหรือทำรายการบนแอปธนาคารให้เสร็จ จากนั้นรอให้สถานะอัปเดตเป็นสำเร็จ"
          );
          return;
        }

        throw new Error(
          `การชำระเงินยังไม่สำเร็จ (สถานะ: ${resolvedIntent.status})`
        );
      } catch (error) {
        logger.error(error, "confirm payment error");
        setErrorMessage(error?.message || "ไม่สามารถยืนยันการชำระเงินได้");
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      elements,
      stripe,
      router,
      paymentIntentId,
      packageId,
      admin,
      fetchAdmin,
      purchaseId,
    ]
  );

  return (
    <PaymentForm onSubmit={handleSubmit}>
      <PaymentSection>
        <SectionTitle>ข้อมูลการชำระเงิน</SectionTitle>
        <StripeElementWrapper>
          <PaymentElement
            options={{
              fields: {
                billingDetails: {
                  email: "auto",
                },
              },
            }}
          />
        </StripeElementWrapper>
      </PaymentSection>

      {infoMessage ? <InfoText>{infoMessage}</InfoText> : null}
      {errorMessage ? <ErrorText>{errorMessage}</ErrorText> : null}

      <SubmitButton
        type="submit"
        disabled={isSubmitting || !stripe || !elements}
      >
        {isSubmitting ? (
          <>
            <Spinner />
            กำลังประมวลผล...
          </>
        ) : (
          "ดำเนินการชำระเงิน"
        )}
      </SubmitButton>
    </PaymentForm>
  );
}

export default function PackageCheckoutPage() {
  const searchParams = useSearchParams();
  const clientSecret = searchParams.get("clientSecret");
  const paymentIntentId = searchParams.get("paymentIntentId");
  const packageId = searchParams.get("packageId");
  const [stripeInstance, setStripeInstance] = useState(null);
  const [stripeError, setStripeError] = useState("");
  const [packageData, setPackageData] = useState(null);
  const [isLoadingPackage, setIsLoadingPackage] = useState(true);

  useEffect(() => {
    let mounted = true;
    if (!publishableKey) {
      setStripeError(stripeLoadFailureMessage);
      return;
    }

    loadStripe(publishableKey)
      .then((stripe) => {
        if (mounted) {
          if (!stripe) {
            setStripeError(stripeLoadFailureMessage);
            return;
          }
          setStripeInstance(stripe);
        }
      })
      .catch((error) => {
        logger.error(error, "โหลด Stripe ล้มเหลว");
        if (mounted) {
          setStripeError(stripeLoadFailureMessage);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!packageId) {
      setIsLoadingPackage(false);
      return;
    }

    let mounted = true;
    setIsLoadingPackage(true);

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
          setIsLoadingPackage(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, [packageId]);

  const options = useMemo(() => {
    if (!clientSecret) return undefined;
    return {
      clientSecret,
      appearance: {
        theme: "stripe",
        variables: {
          colorPrimary: "#000000",
          borderRadius: "6px",
          colorBackground: "#ffffff",
          colorText: "#1e293b",
          colorDanger: "#dc2626",
          fontFamily: "system-ui, -apple-system, sans-serif",
          spacingUnit: "4px",
          colorTextSecondary: "#64748b",
          colorTextPlaceholder: "#9ca3af",
          colorBorder: "#d1d5db",
        },
      },
    };
  }, [clientSecret]);

  if (!clientSecret || !paymentIntentId) {
    return (
      <PageRoot>
        <FallbackCard>
          <Title>ไม่พบข้อมูลการชำระเงิน</Title>
          <Subtitle>
            กรุณาเริ่มต้นเลือกแพ็กเกจอีกครั้งเพื่อสร้างรายการชำระเงินใหม่
          </Subtitle>
          <PrimaryLink href="/package">กลับไปเลือกแพ็กเกจ</PrimaryLink>
        </FallbackCard>
      </PageRoot>
    );
  }

  const priceValue = packageData?.price ? Number(packageData.price) : 0;
  const displayPrice =
    Number.isFinite(priceValue) && priceValue > 0
      ? new Intl.NumberFormat("th-TH", {
          style: "currency",
          currency: "THB",
          minimumFractionDigits: 0,
        }).format(priceValue)
      : "ฟรี";

  return (
    <PageRoot>
      <CheckoutContainer>
        <Breadcrumb>
          <BreadcrumbLink href="/package">แพ็กเกจ</BreadcrumbLink>
          <BreadcrumbSeparator>›</BreadcrumbSeparator>
          <BreadcrumbText>ชำระเงิน</BreadcrumbText>
        </Breadcrumb>

        <CheckoutContent>
          <LeftColumn>
            <CheckoutCard>
              {stripeError ? <ErrorText>{stripeError}</ErrorText> : null}

              {options && stripeInstance ? (
                <Elements options={options} stripe={stripeInstance}>
                  <CheckoutForm
                    paymentIntentId={paymentIntentId}
                    packageId={packageId}
                    packageData={packageData}
                  />
                </Elements>
              ) : (
                <LoadingText>กำลังโหลดแบบฟอร์มการชำระเงิน...</LoadingText>
              )}
            </CheckoutCard>
          </LeftColumn>

          <RightColumn>
            <OrderSummaryCard>
              <OrderSummaryHeader>
                <OrderSummaryTitle>สรุปการสั่งซื้อ</OrderSummaryTitle>
              </OrderSummaryHeader>

              {isLoadingPackage ? (
                <LoadingText>กำลังโหลดข้อมูล...</LoadingText>
              ) : packageData ? (
                <>
                  <PackageInfo>
                    <PackageName>{packageData.name || "แพ็กเกจ"}</PackageName>
                    {packageData.description && (
                      <PackageDescription>
                        {packageData.description}
                      </PackageDescription>
                    )}

                    <PackageFeatures>
                      {packageData.eventQuota && (
                        <FeatureItem>
                          <FeatureIcon>✓</FeatureIcon>
                          <FeatureText>
                            จำนวนอีเวนต์สูงสุด:{" "}
                            {packageData.eventQuota.toLocaleString("th-TH")}
                          </FeatureText>
                        </FeatureItem>
                      )}
                      {packageData.maxGuest && (
                        <FeatureItem>
                          <FeatureIcon>✓</FeatureIcon>
                          <FeatureText>
                            จำนวนผู้ร่วมงานสูงสุด:{" "}
                            {packageData.maxGuest.toLocaleString("th-TH")}
                          </FeatureText>
                        </FeatureItem>
                      )}
                      {packageData.features?.qrCheckIn && (
                        <FeatureItem>
                          <FeatureIcon>✓</FeatureIcon>
                          <FeatureText>
                            รองรับการเช็คอินด้วย QR Code
                          </FeatureText>
                        </FeatureItem>
                      )}
                    </PackageFeatures>
                  </PackageInfo>

                  <Divider />

                  <PriceSummary>
                    <PriceRow>
                      <PriceLabel>ยอดรวม</PriceLabel>
                      <PriceValue>{displayPrice}</PriceValue>
                    </PriceRow>
                  </PriceSummary>
                </>
              ) : (
                <LoadingText>ไม่พบข้อมูลแพ็กเกจ</LoadingText>
              )}
            </OrderSummaryCard>
          </RightColumn>
        </CheckoutContent>
      </CheckoutContainer>
    </PageRoot>
  );
}

const PageRoot = styled.div`
  min-height: 100vh;
  padding: 40px 0px 0px;
  background: #ffffff;
  @media (max-width: 1240px) {
    padding: 0;
  }
  @media (max-width: 820px) {
    padding: 0;
  }
`;

const CheckoutContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 32px;
  font-size: 14px;
  color: #64748b;
`;

const BreadcrumbLink = styled(Link)`
  color: #64748b;
  text-decoration: none;
  transition: color 0.2s;

  &:hover {
    color: #1e293b;
  }
`;

const BreadcrumbSeparator = styled.span`
  color: #94a3b8;
`;

const BreadcrumbText = styled.span`
  color: #1e293b;
  font-weight: 500;
`;

const CheckoutContent = styled.div`
  display: grid;
  grid-template-columns: 1.4fr 0.6fr;
  gap: 40px;
  margin-bottom: 20px;

  @media (max-width: 968px) {
    grid-template-columns: 1fr;
    gap: 24px;
  }
`;

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
`;

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 24px;
  height: fit-content;

  @media (max-width: 968px) {
    position: static;
    order: -1;
  }
`;

const CheckoutCard = styled.div`
  background: #ffffff;
  border-radius: 8px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
`;

const OrderSummaryCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  border: 1px solid #e2e8f0;
`;

const HeaderSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e2e8f0;
`;

const Title = styled.h1`
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.6;
`;

const PaymentForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 40px;
`;

const PaymentSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: 2rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.625rem;
  }
`;

const StripeElementWrapper = styled.div`
  & > div {
    padding: 0;
  }

  /* Override Stripe default styles */
  input,
  .Input,
  input[type="text"],
  input[type="email"],
  input[type="tel"],
  input[type="number"] {
    padding: 12px 16px !important;
    border: 1px solid #d1d5db !important;
    border-radius: 6px !important;
    font-size: 14px !important;
    background: #ffffff !important;
    transition: border-color 0.2s !important;
    color: #1e293b !important;
    font-family: system-ui, -apple-system, sans-serif !important;

    &:focus {
      outline: none !important;
      border-color: #1e293b !important;
      box-shadow: 0 0 0 1px #1e293b !important;
    }

    &::placeholder {
      color: #9ca3af !important;
    }
  }

  label,
  .Label {
    font-size: 14px !important;
    font-weight: 500 !important;
    color: #374151 !important;
    margin-bottom: 8px !important;
    display: block !important;
  }

  /* Payment method selection */
  .Tab,
  button[role="tab"] {
    border: 1px solid #d1d5db !important;
    border-radius: 6px !important;
    padding: 12px 16px !important;
    background: #ffffff !important;
    color: #1e293b !important;
    font-size: 14px !important;

    &:hover {
      border-color: #1e293b !important;
    }

    &[aria-selected="true"] {
      border-color: #000000 !important;
      background: #000000 !important;
      color: #ffffff !important;
    }
  }
`;

const SubmitButton = styled.button`
  width: 100%;
  margin-top: 8px;
  padding: 14px 32px;
  border-radius: 6px;
  border: none;
  font-size: 1rem;
  font-weight: 500;
  background: #007fff;
  color: #ffffff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &:hover:not(:disabled) {
    background: #004d9b;
  }

  &:active:not(:disabled) {
    background: #004d9b;
  }
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

const LoadingText = styled.p`
  margin: 20px 0;
  text-align: center;
  font-size: 14px;
  color: #64748b;
`;

const InfoText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #0c4a6e;
  background: #e0f2fe;
  padding: 12px 16px;
  border-radius: 6px;
  line-height: 1.5;
`;

const ErrorText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #dc2626;
  background: #fef2f2;
  padding: 12px 16px;
  border-radius: 6px;
  line-height: 1.5;
`;

const FallbackCard = styled(CheckoutCard)`
  align-items: center;
  text-align: center;
  max-width: 600px;
  margin: 0 auto;
  padding: 40px;
`;

const PrimaryLink = styled(Link)`
  margin-top: 16px;
  display: inline-block;
  padding: 12px 24px;
  border-radius: 6px;
  background: #000000;
  color: #ffffff;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s ease;

  &:hover {
    background: #1a1a1a;
  }
`;

const OrderSummaryHeader = styled.div`
  padding-bottom: 16px;
  border-bottom: 1px solid #e2e8f0;
`;

const OrderSummaryTitle = styled.h2`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 700;
  color: #1a2b5b;
  letter-spacing: -0.01em;
  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

const PackageInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PackageName = styled.h3`
  margin: 0;
  font-size: 1.15rem;
  font-weight: 600;
  color: #1e293b;
`;

const PackageDescription = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #4a4a4a;
  line-height: 1.5;
`;

const PackageFeatures = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
`;

const FeatureItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
`;

const FeatureIcon = styled.span`
  color: #10b981;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
  margin-top: 2px;
`;

const FeatureText = styled.span`
  font-size: 0.875rem;
  color: #4a4a4a;
`;

const Divider = styled.hr`
  margin: 0;
  border: none;
  border-top: 1px solid #e2e8f0;
`;

const PriceSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
`;

const PriceRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const PriceLabel = styled.span`
  font-size: 1.15rem;
  font-weight: 500;
  color: #4a4a4a;
`;

const PriceValue = styled.span`
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
`;
