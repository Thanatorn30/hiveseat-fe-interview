"use client";

import React from "react";
import TeamInviteSection from "./TeamInviteSection";
import TeamMembersSection from "./TeamMembersSection";

function TeamTabContent({
  subAdmins = [],
  isLoading = false,
  onRefresh,
  packageName,
  isAllowInviteTeam = false,
  admin,
  quotaSlots = [],
  isLoadingQuotaSlots = false,
}) {
  return (
    <>
      <TeamInviteSection 
        onInviteSuccess={onRefresh}
        packageName={packageName}
        isAllowInviteTeam={isAllowInviteTeam}
        subAdmins={subAdmins}
        admin={admin}
        quotaSlots={quotaSlots}
        isLoadingQuotaSlots={isLoadingQuotaSlots}
      />
      <TeamMembersSection 
        subAdmins={subAdmins}
        isLoading={isLoading}
        onDelete={onRefresh}
      />
    </>
  );
}

export default TeamTabContent;

