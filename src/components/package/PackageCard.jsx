"use client";

import React, { useMemo } from "react";
import styled from "styled-components";

const FEATURE_LABELS = {
  qrCheckIn: "รองรับการเช็คอินด้วย QR Code",
};

/**
 * Format วันที่เป็นภาษาไทย
 */
function formatThaiDate(dateString) {
  try {
    const date = new Date(dateString);
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return date.toLocaleDateString("th-TH", options);
  } catch (error) {
    console.error("Error formatting date:", error);
    return dateString;
  }
}

function PackageCard({
  packageData,
  onSelect,
  loading = false,
  AdminPurchasesData,
  packageId,
  isSubAdmin = false,
  adminPurchases = [],
  checkIsBigPackage
}) {
  const {
    name,
    description,
    price,
    oldPrice,
    eventQuota,
    maxGuest,
    features = {},
    stripePriceId
  } = packageData;

  const priceValue = Number(price ?? 0);
  const displayPrice =
    Number.isFinite(priceValue) && priceValue > 0
      ? new Intl.NumberFormat("th-TH", {
        style: "currency",
        currency: "THB",
        minimumFractionDigits: 0,
      }).format(priceValue)
      : "ฟรี";

  const oldPriceValue = Number(oldPrice ?? 0);
  const hasOldPrice = Number.isFinite(oldPriceValue) && oldPriceValue > 0;
  const displayOldPrice = hasOldPrice
    ? new Intl.NumberFormat("th-TH", {
      style: "currency",
      currency: "THB",
      minimumFractionDigits: 0,
    }).format(oldPriceValue)
    : null;

  const featureEntries = useMemo(() => {
    if (!features || typeof features !== "object") {
      return [];
    }

    return Object.entries(features).map(([key, value]) => ({
      key,
      label: FEATURE_LABELS[key] || key,
      value: typeof value === "number" ? value : undefined,
      enabled: Boolean(value),
    }));
  }, [features]);

  // หา adminPurchase ที่ตรงกับ packageId นี้
  const currentPurchase = useMemo(() => {
    if (!Array.isArray(adminPurchases) || !packageId) return null;
    return adminPurchases.find(
      (purchase) => purchase?.package?.id === packageId
    );
  }, [adminPurchases, packageId]);
  const isPurchased = Boolean(currentPurchase) || AdminPurchasesData === packageId;
  const isPurchasedNonBigPackage = isPurchased && packageData?.isBigPackage === false;

  // เช็คว่า package ที่ซื้อมี expirationDate หรือไม่
  const hasExpirationDate = Boolean(
    currentPurchase?.expirationDate || currentPurchase?.expiresAt
  );

  // ใช้ NEXT_PUBLIC_ prefix สำหรับ client-side environment variables
  const checkMegaEvent = process.env.NEXT_PUBLIC_STRIPE_PACKAGE_MEGA;


  // เช็คว่าเหลือเวลาก่อนหมดอายุ 14 วันหรือไม่
  const canRenew = useMemo(() => {
    if (!hasExpirationDate || !currentPurchase) return false;

    const expirationDateStr =
      currentPurchase.expirationDate || currentPurchase.expiresAt;
    if (!expirationDateStr) return false;

    try {
      const expirationDate = new Date(expirationDateStr);
      const currentDate = new Date();
      const daysUntilExpiration =
        (expirationDate.getTime() - currentDate.getTime()) /
        (1000 * 60 * 60 * 24);

      // ถ้าเหลือเวลา 14 วันหรือน้อยกว่า ให้สามารถต่ออายุได้
      return daysUntilExpiration <= 14;
    } catch (error) {
      console.error("Error parsing expiration date:", error);
      return false;
    }
  }, [hasExpirationDate, currentPurchase]);

  // วันที่หมดอายุ
  const expirationDateStr = useMemo(() => {
    if (!currentPurchase) return null;
    return currentPurchase.expirationDate || currentPurchase.expiresAt || null;
  }, [currentPurchase]);

  const ctaLabel = useMemo(() => {
    if (stripePriceId === "free") {
      return "ใช้งานฟรี";
    }
    if (isPurchasedNonBigPackage) {
      return "ซื้อแล้ว";
    }
    if (isPurchased) {
      // ถ้ามี expirationDate และ stripePriceId เท่ากับ checkMegaEvent ให้แสดง "ต่ออายุแพ็คเกจ"
      if (hasExpirationDate && !packageData?.isBigPackage) {
        return "ซื้ออีกครั้ง";
      }else if(checkIsBigPackage){
        return "ซื้อแพ็กเกจนี้เพิ่ม";
      }else{
        return "ซื้อแล้ว";
      }
    }
    return "เลือกแพ็กเกจ";
  }, [stripePriceId, isPurchased, hasExpirationDate, checkMegaEvent, packageData?.isBigPackage, isPurchasedNonBigPackage, checkIsBigPackage]);

  const checkFreePlan =
    stripePriceId === "free" ||
    name === "Free Plan" ||
    name === "Free" ||
    name === "free" ||
    name === "Free trial";

 

  const displayExpirationTime = useMemo(() => {
    if (!packageData.expirationTime) return null;
    return `${packageData.expirationTime} เดือน`;
  }, [packageData.expirationTime]);



  return (
    <CardRoot>
      <CardInner>
        <TopSection>
          <Name>{name}</Name>
          <Description>{description}</Description>

          <PriceRow>
            <Price >
              {`${displayPrice}`}
            </Price>
            {hasOldPrice && (
              <OldPrice data-free="false">{displayOldPrice}</OldPrice>
            )}

            {/* {priceValue > 0 && <Period>/ event</Period>} */}
            {stripePriceId !== "free" ? displayExpirationTime ? <TextYear>/ {displayExpirationTime}</TextYear> : <TextYear>/ อีเวนท์</TextYear> : null}
          </PriceRow>
        </TopSection>

        <Divider />
        <BottomSection>
          <FeatureList>
            {featureEntries.map(({ key, label, enabled, value }) => (
              <FeatureItem key={key}>
                <CheckIconSVG
                  xmlns="http://www.w3.org/2000/svg"
                  width={24}
                  height={24}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="#50bd00"
                    fillRule="evenodd"
                    d="M20.207 6.793a1 1 0 0 1 0 1.414l-9.5 9.5a1 1 0 0 1-1.414 0l-4.5-4.5a1 1 0 0 1 1.414-1.414L10 15.586l8.793-8.793a1 1 0 0 1 1.414 0"
                    clipRule="evenodd"
                  />
                </CheckIconSVG>

                <FeatureText>
                  {label}
                  {value && typeof value === "number"
                    ? `: ${value.toLocaleString("th-TH")}`
                    : ""}
                </FeatureText>
              </FeatureItem>
            ))}
          </FeatureList>
          {isPurchased && hasExpirationDate && expirationDateStr && !packageData?.isBigPackage && (
            <ExpirationNotice>
              <ExpirationText>
                หมดอายุ: {formatThaiDate(expirationDateStr)}
              </ExpirationText>
            </ExpirationNotice>
          )}
          {!checkFreePlan ? (
            isPurchased && hasExpirationDate && canRenew && !isPurchasedNonBigPackage ? (
              <RenewButton
                type="button"
                onClick={() => onSelect?.(packageData)}
                disabled={loading || isSubAdmin || isPurchasedNonBigPackage}
              >
                {loading ? "กำลังดำเนินการ..." : ctaLabel}
              </RenewButton>
            ) : (
              <PrimaryButton
                type="button"
                onClick={() => onSelect?.(packageData)}
                disabled={
                  loading ||
                  name === "Free Plan" ||
                  name === "Free" ||
                  name === "free" ||
                  name === "Free trial" ||
                  isPurchasedNonBigPackage ||
                  (isPurchased && hasExpirationDate && !canRenew && !checkIsBigPackage) ||
                  (isPurchased && !hasExpirationDate) ||
                  isSubAdmin 
                  
                }
              >
                {loading ? "กำลังดำเนินการ..." : ctaLabel}
              </PrimaryButton>
            )
          ) : (
            <MocUpButton></MocUpButton>
          )}
        </BottomSection>
      </CardInner>
    </CardRoot>
  );
}

const MocUpButton = styled.div`
  height: 40px;
`;

const CardRoot = styled.article`
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  /* box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06); */
  transition: box-shadow 0.3s ease;
  /* 
  &:hover {
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
      0 4px 6px -2px rgba(0, 0, 0, 0.05);
  } */
`;

const CardInner = styled.div`
  height: 100%;
  border-radius: 18px;
  background: #ffffff;
  padding: 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const TopSection = styled.div`
  height: 200px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  @media (max-width: 768px) {
    height: 140px;
  }
`;

const Name = styled.h4`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 600;
  color: #1a2b5b;
  @media (max-width: 820px) {
    font-size: 1.25rem;
  }
`;

const Description = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #4a4a4a;
`;

const PriceRow = styled.div`
  margin-top: 8px;
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    gap: 4px;
    margin-top: 6px;
  }
`;

const Price = styled.span`
  font-size: 32px;
  font-weight: 700;
  color: #007fff;

  &[data-free="true"] {
    font-size: inherit;
    color: #007fff;
  }

  @media (max-width: 1200px) {
    font-size: 28px;
  }
  @media (max-width: 820px) {
    font-size: 24px;
  }
  @media (max-width: 768px) {
    font-size: 22px;
  }
  @media (max-width: 480px) {
    font-size: 20px;
  }
`;

const OldPrice = styled.span`
  font-size: 1rem;
  font-weight: 500;
  color: #b3b3b3;
  text-decoration: line-through;
  margin-right: 8px;

  @media (max-width: 820px) {
    font-size: 0.9375rem;
  }
  @media (max-width: 480px) {
    font-size: 0.875rem;
    margin-right: 4px;
  }
`;

const Divider = styled.div`
  height: 1px;
  width: 100%;
  background: #e5e7eb;
`;

const FeatureList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: #4a4a4a;
`;

const FeatureItem = styled.li`
  display: flex;
  align-items: flex-start;
  gap: 10px;
`;

const TextYear = styled.p`
  font-size: 1rem;
  color: #007fff;
  font-weight: 500;
  margin: 0;

  @media (max-width: 820px) {
    font-size: 0.9375rem;
  }
  @media (max-width: 768px) {
    font-size: 0.875rem;
  }
  @media (max-width: 480px) {
    font-size: 0.8125rem;
  }
`;

const CheckIconSVG = styled.svg`
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  margin-top: -2px;
`;

const FeatureText = styled.span`
  font-size: 0.875rem;
  color: #4a4a4a;
  flex: 1;
`;

const BottomSection = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  flex: 1;
`;

const PrimaryButton = styled.button`
  width: 100%;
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
    border: none ;
    color: #ffffff;
    background-color: #004d9b;
    cursor: not-allowed;
  }
`;

const RenewButton = styled.button`
  width: 100%;
  padding: 14px 32px;
  border-radius: 12px;
  border: 1px solid #f97316;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  background: #f97316;
  color: #ffffff;
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background: #ea580c;
    border-color: #ea580c;
  }

  &:disabled {
    background: #f97316;
    color: #ffffff;
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ExpirationNotice = styled.div`
  padding: 12px;
  border-radius: 8px;
  background: #fff7ed;
  border: 1px solid #fed7aa;
  margin-top: 8px;
`;

const ExpirationText = styled.p`
  margin: 0;
  font-size: 0.875rem;
  color: #c2410c;
  font-weight: 500;
  text-align: center;
`;

export default PackageCard;
