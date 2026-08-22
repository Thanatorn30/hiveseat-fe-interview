"use client";

import React from "react";
import BillingPlanSection from "./BillingPlanSection";
import InvoiceHistorySection from "./InvoiceHistorySection";

function BillingTabContent({ paymentHistories = [], isLoading = false, error = "" }) {
  return (
    <>
      <BillingPlanSection
        paymentHistories={paymentHistories}
        isLoading={isLoading}
      />
      <InvoiceHistorySection
        paymentHistories={paymentHistories}
        isLoading={isLoading}
        error={error}
      />
    </>
  );
}

export default BillingTabContent;

