"use client";

import { useCallback, useState } from "react";
import {
  getAdminPurchases,
  getAdminPurchaseById,
  createAdminPurchase,
  updateAdminPurchase,
  deleteAdminPurchase,
} from "@/services/api/module/adminPurchases";

export function useAdminPurchases(initialFilters) {
  const [defaultFilters] = useState(() => initialFilters ?? {});
  const [purchases, setPurchases] = useState([]);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchPurchases = useCallback(
    async (filters = defaultFilters) => {
      setIsLoading(true);
      setError("");
      try {
        const response = await getAdminPurchases(filters);
        const data = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];
        setPurchases(data);
        return data;
      } catch (err) {
        console.error("fetchPurchases error:", err);
        const message = err?.message || "ไม่สามารถดึงรายการสั่งซื้อได้";
        setError(message);
        return [];
      } finally {
        setIsLoading(false);
      }
    },
    [defaultFilters]
  );

  const fetchPurchaseById = useCallback(async (id) => {
    if (!id) {
      setError("กรุณาระบุรหัสธุรกรรม");
      return null;
    }
    setIsLoading(true);
    setError("");
    try {
      const response = await getAdminPurchaseById(id);
      const data = response?.data ?? response ?? null;
      setSelectedPurchase(data);
      return data;
    } catch (err) {
      console.error("fetchPurchaseById error:", err);
      const message = err?.message || "ไม่สามารถดึงข้อมูลธุรกรรมได้";
      setError(message);
      setSelectedPurchase(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCreatePurchase = useCallback(async (payload) => {
    setIsLoading(true);
    setError("");
    try {
      const response = await createAdminPurchase(payload);
      await fetchPurchases();
      return { success: true, data: response?.data ?? response };
    } catch (err) {
      console.error("createAdminPurchase error:", err);
      const message = err?.message || "ไม่สามารถบันทึกข้อมูลการสั่งซื้อได้";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchPurchases]);

  const handleUpdatePurchase = useCallback(async (id, payload) => {
    setIsLoading(true);
    setError("");
    try {
      const response = await updateAdminPurchase(id, payload);
      await fetchPurchases();
      if (selectedPurchase?.id === id) {
        setSelectedPurchase(response?.data ?? response ?? null);
      }
      return { success: true, data: response?.data ?? response };
    } catch (err) {
      console.error("updateAdminPurchase error:", err);
      const message = err?.message || "ไม่สามารถอัปเดตข้อมูลการสั่งซื้อได้";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchPurchases, selectedPurchase]);

  const handleDeletePurchase = useCallback(async (id) => {
    setIsLoading(true);
    setError("");
    try {
      await deleteAdminPurchase(id);
      await fetchPurchases();
      if (selectedPurchase?.id === id) {
        setSelectedPurchase(null);
      }
      return { success: true };
    } catch (err) {
      console.error("deleteAdminPurchase error:", err);
      const message = err?.message || "ไม่สามารถลบข้อมูลการสั่งซื้อได้";
      setError(message);
      return { success: false, error: message };
    } finally {
      setIsLoading(false);
    }
  }, [fetchPurchases, selectedPurchase]);

  return {
    purchases,
    selectedPurchase,
    isLoading,
    error,
    fetchPurchases,
    fetchPurchaseById,
    handleCreatePurchase,
    handleUpdatePurchase,
    handleDeletePurchase,
    setSelectedPurchase,
    setError,
  };
}

