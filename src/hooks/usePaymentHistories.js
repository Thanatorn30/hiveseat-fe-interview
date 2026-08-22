"use client";

import { useCallback, useState } from "react";
import {
  getPaymentHistories,
  getPaymentHistoryById,
} from "@/services/api/module/payments";

export function usePaymentHistories(initialFilters) {
  const [defaultFilters] = useState(() => initialFilters ?? {});
  const [paymentHistories, setPaymentHistories] = useState([]);
  const [selectedPaymentHistory, setSelectedPaymentHistory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPaymentHistories = useCallback(
    async (filters = defaultFilters) => {
      setIsLoading(true);
      setError("");
      try {
        const response = await getPaymentHistories(filters);
        const data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];
        setPaymentHistories(data);
        return data;
      } catch (err) {
        console.error("fetchPaymentHistories error:", err);
        const message = err?.message || "ไม่สามารถดึงรายการ Payment History ได้";
        setError(message);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [defaultFilters]
  );

  const fetchPaymentHistoryById = useCallback(async (id) => {
    if (!id) {
      setError("กรุณาระบุรหัส Payment History");
      return null;
    }

    setIsLoading(true);
    setError("");
    try {
      const response = await getPaymentHistoryById(id);
      const data = response?.data ?? response ?? null;
      setSelectedPaymentHistory(data);
      return data;
    } catch (err) {
      console.error("fetchPaymentHistoryById error:", err);
      const message = err?.message || "ไม่สามารถดึงข้อมูล Payment History ได้";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    paymentHistories,
    selectedPaymentHistory,
    isLoading,
    error,
    fetchPaymentHistories,
    fetchPaymentHistoryById,
    setPaymentHistories,
    setSelectedPaymentHistory,
  };
}

