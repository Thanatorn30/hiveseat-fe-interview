"use client";

import React, { useEffect, useState } from "react";
import PackagePageWrapper from "@/components/package/PackagePageWrapper";

async function fetchPackages(authorization) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const url = `${baseUrl}/api/packages`;
  
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Normalize response structure
    const normalized = Array.isArray(data?.data)
      ? data.data
      : Array.isArray(data)
      ? data
      : [];
    
    return normalized;
  } catch (error) {
    return [];
  }
}

export default function PackagePage() {
  const [packagesData, setPackagesData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadPackages = async () => {
      const token =
        typeof window !== "undefined" ? window.localStorage.getItem("token") : null;
      const authorization = token ? `Bearer ${token}` : null;

      try {
        const data = await fetchPackages(authorization);
        if (isActive) {
          setPackagesData(data);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadPackages();

    return () => {
      isActive = false;
    };
  }, []);

  return <PackagePageWrapper packagesData={packagesData} isLoading={isLoading} />;
}
