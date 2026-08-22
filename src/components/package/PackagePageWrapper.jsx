"use client";

import React, { useState } from "react";
import {
  PageRoot,
  HeaderBlock,
  Title,
  Subtitle,
  ToggleBar,
  TogglePill,
  ToggleOption,
  CardsGrid,
} from "./PackagePageStyles";
import LoadingState from "@/components/LoadingState";
import PackageList from "./PackageList";

const TAB_INDIVIDUAL = "individual";
const TAB_ORGANIZER = "organizer";

export default function PackagePageWrapper({ packagesData, isLoading = false }) {
  const [activeTab, setActiveTab] = useState(TAB_INDIVIDUAL);

  const checkIsBigPackage = packagesData.some((item) => item.isBigPackage);

  return (
    <PageRoot>
      <HeaderBlock>
        <Title>รายละเอียดแพ็กเกจ</Title>
        <Subtitle>
          เลือกแพ็กเกจที่เหมาะสมสำหรับอีเวนต์ของคุณ
        </Subtitle>
      </HeaderBlock>

      {isLoading ? (
        <LoadingState message="กำลังโหลดแพ็กเกจ..." />
      ) : (
        <>
          {checkIsBigPackage && (
            <ToggleBar>
              <TogglePill>
                <ToggleOption
                  type="button"
                  $active={activeTab === TAB_INDIVIDUAL}
                  onClick={() => setActiveTab(TAB_INDIVIDUAL)}
                >
                  สำหรับบุคคล
                </ToggleOption>
                <ToggleOption
                  type="button"
                  $active={activeTab === TAB_ORGANIZER}
                  onClick={() => setActiveTab(TAB_ORGANIZER)}
                >
                  สำหรับผู้จัดงาน
                </ToggleOption>
              </TogglePill>
            </ToggleBar>
          )}

          <CardsGrid>
            <PackageList packagesData={packagesData} activeTab={activeTab} />
          </CardsGrid>
        </>
      )}
    </PageRoot>
  );
}
