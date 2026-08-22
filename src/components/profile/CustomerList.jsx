"use client";

import React, { useState, useMemo, useEffect, useDeferredValue, useCallback } from "react";
import styled from "styled-components";
import dynamic from "next/dynamic";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SearchIcon from "@mui/icons-material/Search";
import HistoryIcon from "@mui/icons-material/History";
import AlertComponent from "@/components/AlertComponent";
import LoadingState from "@/components/LoadingState";
import { deleteAdmin } from "@/services/api/module/admin";
import { deleteSubAdmin } from "@/services/api/module/subAdmin";

const ActivityLogList = dynamic(() => import("@/components/profile/ActivityLogList"), {
  ssr: false,
});

const TH_SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const TH_MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  month: "short",
  year: "2-digit",
});

const TH_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const HEATMAP_DAY_LABELS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

const getHeatmapLevel = (count, maxCount) => {
  if (count <= 0 || maxCount <= 0) return 0;
  const ratio = count / maxCount;
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  return 4;
};

const formatHeatmapDate = (dateKey) =>
  TH_SHORT_DATE_FORMATTER.format(new Date(`${dateKey}T00:00:00.000Z`));

const HeatmapPanel = React.memo(function HeatmapPanel({
  usageHeatmap,
  selectedHeatmapCell,
  showOnlyPaidHeatmap,
  onSelectCell,
  onTogglePaidHeatmap,
}) {
  return (
    <HeatmapSection>
      <HeatmapHeader>
        <HeatmapTitle>Heatmap การใช้งานรายวัน</HeatmapTitle>
        <HeatmapHeaderRight>
          <HeatmapSummary>{`รวม ${usageHeatmap.totalEvents} งาน`}</HeatmapSummary>
          <HeatmapFilterLabel>
            <HeatmapFilterInput
              type="checkbox"
              checked={showOnlyPaidHeatmap}
              onChange={(e) => onTogglePaidHeatmap(e.target.checked)}
            />
            นับเฉพาะที่ stripeChargeId != free
          </HeatmapFilterLabel>
        </HeatmapHeaderRight>
      </HeatmapHeader>
      {usageHeatmap.totalEvents === 0 ? (
        <HeatmapEmptyText>ยังไม่มีข้อมูลการใช้งาน</HeatmapEmptyText>
      ) : (
        <>
          <HeatmapHoverInfo>
            {selectedHeatmapCell ? (
              <>
                <HeatmapHoverLine>{`${formatHeatmapDate(selectedHeatmapCell.dateKey)}: ${selectedHeatmapCell.count} งาน`}</HeatmapHoverLine>
                <HeatmapHoverLine>
                  {selectedHeatmapCell.emails.length > 0
                    ? `Email: ${selectedHeatmapCell.emails.join(", ")}`
                    : "Email: -"}
                </HeatmapHoverLine>
              </>
            ) : (
              "คลิกที่ช่องใน heatmap เพื่อดู วันที่, จำนวนงาน และอีเมล"
            )}
          </HeatmapHoverInfo>
          <HeatmapAxisHint>แกน Y: วันในสัปดาห์</HeatmapAxisHint>
          <HeatmapChartLayout>
            <HeatmapYAxisLabels>
              {HEATMAP_DAY_LABELS.map((dayLabel) => (
                <HeatmapYAxisLabel key={dayLabel}>{dayLabel}</HeatmapYAxisLabel>
              ))}
            </HeatmapYAxisLabels>
            <HeatmapScroll>
              <HeatmapChartBody>
                <HeatmapGrid>
                  {usageHeatmap.cells.map((cell) => (
                    <HeatmapCell
                      key={cell.dateKey}
                      $level={getHeatmapLevel(cell.count, usageHeatmap.maxCount)}
                      $inRange={cell.inRange}
                      $isSelected={selectedHeatmapCell?.dateKey === cell.dateKey}
                      title={`${formatHeatmapDate(cell.dateKey)}: ${cell.count} งาน`}
                      onClick={() => onSelectCell(cell)}
                    />
                  ))}
                </HeatmapGrid>
                <HeatmapMonthLabels $weekCount={usageHeatmap.weekCount}>
                  {usageHeatmap.monthLabels.map((monthLabel) => (
                    <HeatmapMonthLabel
                      key={`${monthLabel.weekIndex}-${monthLabel.label}`}
                      style={{ gridColumn: `${monthLabel.weekIndex + 1}` }}
                    >
                      {monthLabel.label}
                    </HeatmapMonthLabel>
                  ))}
                </HeatmapMonthLabels>
              </HeatmapChartBody>
            </HeatmapScroll>
          </HeatmapChartLayout>
          <HeatmapAxisHint>แกน X: เดือน/ช่วงเวลา</HeatmapAxisHint>
          <HeatmapLegend>
            <LegendLabel>น้อย</LegendLabel>
            <LegendScale>
              {[0, 1, 2, 3, 4].map((level) => (
                <LegendCell key={level} $level={level} />
              ))}
            </LegendScale>
            <LegendLabel>มาก</LegendLabel>
          </HeatmapLegend>
        </>
      )}
    </HeatmapSection>
  );
});

function CustomerList({ customers = [], isLoading = false, onDelete }) {
  const PAGE_SIZE = 50;
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [deferHeavySections, setDeferHeavySections] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    customerId: null,
    customerName: "",
    customerRole: null,
  });
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });
  const [activityLogModal, setActivityLogModal] = useState({
    open: false,
    customerId: null,
    customerName: "",
  });
  const [partnerModal, setPartnerModal] = useState({
    open: false,
    customerName: "",
    subAdmins: [],
  });
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState(null);
  const [showOnlyPaidHeatmap, setShowOnlyPaidHeatmap] = useState(false);

  useEffect(() => {
    if (!showAnalytics) {
      setDeferHeavySections(false);
      return undefined;
    }

    let timeoutId = null;
    let idleCallbackId = null;

    const enableDeferredSections = () => setDeferHeavySections(true);

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
      idleCallbackId = window.requestIdleCallback(enableDeferredSections, { timeout: 500 });
    } else {
      timeoutId = window.setTimeout(enableDeferredSections, 0);
    }

    return () => {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      if (idleCallbackId && typeof window !== "undefined" && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleCallbackId);
      }
    };
  }, [showAnalytics]);

  const usageHeatmap = useMemo(() => {
    if (!showAnalytics || !deferHeavySections) {
      return {
        cells: [],
        monthLabels: [],
        weekCount: 0,
        emailsByDate: {},
        maxCount: 0,
        totalEvents: 0,
      };
    }

    const eventCountByDate = {};
    const emailsByDateMap = {};
    let totalEvents = 0;
    const customersForHeatmap = showOnlyPaidHeatmap
      ? customers.filter(
          (customer) =>
            Array.isArray(customer?.adminPurchases) &&
            customer.adminPurchases.some(
              (purchase) =>
                purchase?.stripeChargeId &&
                String(purchase.stripeChargeId).toLowerCase() !== "free"
            )
        )
      : customers;

    customersForHeatmap.forEach((customer) => {
      if (!Array.isArray(customer?.events)) return;

      customer.events.forEach((event) => {
        if (!event?.eventDate) return;
        const dateKey = String(event.eventDate).slice(0, 10);
        if (!dateKey) return;

        eventCountByDate[dateKey] = (eventCountByDate[dateKey] || 0) + 1;
        if (!emailsByDateMap[dateKey]) {
          emailsByDateMap[dateKey] = new Set();
        }
        if (customer?.email) {
          emailsByDateMap[dateKey].add(customer.email);
        }
        totalEvents += 1;
      });
    });

    const dateKeys = Object.keys(eventCountByDate).sort();
    if (dateKeys.length === 0) {
      return {
        cells: [],
        monthLabels: [],
        weekCount: 0,
        emailsByDate: {},
        maxCount: 0,
        totalEvents: 0,
      };
    }

    const firstDate = new Date(`${dateKeys[0]}T00:00:00.000Z`);
    const lastDate = new Date(`${dateKeys[dateKeys.length - 1]}T00:00:00.000Z`);
    const startDate = new Date(firstDate);
    const endDate = new Date(lastDate);

    startDate.setUTCDate(startDate.getUTCDate() - startDate.getUTCDay());
    endDate.setUTCDate(endDate.getUTCDate() + (6 - endDate.getUTCDay()));

    const cells = [];
    const current = new Date(startDate);
    while (current <= endDate) {
      const dateKey = current.toISOString().slice(0, 10);
      cells.push({
        dateKey,
        count: eventCountByDate[dateKey] || 0,
        inRange: dateKey >= dateKeys[0] && dateKey <= dateKeys[dateKeys.length - 1],
      });
      current.setUTCDate(current.getUTCDate() + 1);
    }

    const monthLabelMap = new Map();
    cells.forEach((cell, index) => {
      if (!cell.inRange) return;
      const date = new Date(`${cell.dateKey}T00:00:00.000Z`);
      if (date.getUTCDate() !== 1) return;

      const monthKey = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      if (monthLabelMap.has(monthKey)) return;
      monthLabelMap.set(monthKey, {
        weekIndex: Math.floor(index / 7),
        label: TH_MONTH_YEAR_FORMATTER.format(date),
      });
    });

    if (monthLabelMap.size === 0) {
      const firstDateForLabel = new Date(`${dateKeys[0]}T00:00:00.000Z`);
      monthLabelMap.set("start", {
        weekIndex: 0,
        label: TH_MONTH_YEAR_FORMATTER.format(firstDateForLabel),
      });
    }

    const emailsByDate = {};
    Object.entries(emailsByDateMap).forEach(([dateKey, emailSet]) => {
      emailsByDate[dateKey] = Array.from(emailSet).sort((a, b) => a.localeCompare(b));
    });

    return {
      cells,
      monthLabels: Array.from(monthLabelMap.values()),
      weekCount: Math.ceil(cells.length / 7),
      emailsByDate,
      maxCount: Math.max(...Object.values(eventCountByDate)),
      totalEvents,
    };
  }, [customers, showOnlyPaidHeatmap, deferHeavySections, showAnalytics]);

  const parsePriceToNumber = (priceValue) => {
    if (typeof priceValue === "number") return priceValue;
    if (typeof priceValue !== "string") return 0;
    const parsed = Number(priceValue.replace(/,/g, "").trim());
    return Number.isFinite(parsed) ? parsed : 0;
  };
  const formatCurrency = (value) =>
    `฿${value.toLocaleString("th-TH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const getDateKey = (dateValue) => {
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return null;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const isCountableSalesRole = (role) => role !== "ownerhiveseat";

  const totalSales = useMemo(() => {
    if (!showAnalytics || !deferHeavySections) return 0;
    return customers.reduce((sum, customer) => {
      if (!isCountableSalesRole(customer?.role)) return sum;
      if (!Array.isArray(customer?.adminPurchases)) return sum;
      const customerTotal = customer.adminPurchases.reduce((purchaseSum, purchase) => {
        return purchaseSum + parsePriceToNumber(purchase?.package?.price);
      }, 0);
      return sum + customerTotal;
    }, 0);
  }, [customers, deferHeavySections, showAnalytics]);

  const dailySalesSummary = useMemo(() => {
    if (!showAnalytics || !deferHeavySections) {
      return {
        todaySales: 0,
        yesterdaySales: 0,
        diffFromYesterday: 0,
      };
    }

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const todayKey = getDateKey(today);
    const yesterdayKey = getDateKey(yesterday);

    let todaySales = 0;
    let yesterdaySales = 0;

    customers.forEach((customer) => {
      if (!isCountableSalesRole(customer?.role)) return;
      if (!Array.isArray(customer?.adminPurchases)) return;

      customer.adminPurchases.forEach((purchase) => {
        const purchaseDateKey = getDateKey(purchase?.purchaseDate || purchase?.createdAt);
        if (!purchaseDateKey) return;

        const price = parsePriceToNumber(purchase?.package?.price);

        if (purchaseDateKey === todayKey) {
          todaySales += price;
        } else if (purchaseDateKey === yesterdayKey) {
          yesterdaySales += price;
        }
      });
    });

    return {
      todaySales,
      yesterdaySales,
      diffFromYesterday: todaySales - yesterdaySales,
    };
  }, [customers, deferHeavySections, showAnalytics]);

  const customerSearchIndex = useMemo(
    () =>
      customers.map((customer) => ({
        customer,
        emailLower: (customer.email || "").toLowerCase(),
      })),
    [customers]
  );

  // Filter customers by email
  const filteredCustomers = useMemo(() => {
    if (!deferredSearchTerm.trim()) {
      return customers;
    }

    const term = deferredSearchTerm.trim().toLowerCase();
    return customerSearchIndex
      .filter((entry) => entry.emailLower.includes(term))
      .map((entry) => entry.customer);
  }, [customers, deferredSearchTerm, customerSearchIndex]);

  useEffect(() => {
    setCurrentPage(1);
  }, [deferredSearchTerm, customers]);

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / PAGE_SIZE));

  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return filteredCustomers.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredCustomers, currentPage]);

  const customerRows = useMemo(() => {
    return paginatedCustomers.map((customer) => {
      const latestPurchase =
        Array.isArray(customer.adminPurchases) && customer.adminPurchases.length > 0
          ? customer.adminPurchases[0]
          : null;
      const packageInfo = latestPurchase?.package || null;
      const packageName = packageInfo?.name || "-";
      const packagePrice = packageInfo?.price || latestPurchase?.amountPaid || null;

      const formattedPrice = packagePrice
        ? typeof packagePrice === "number"
          ? `฿${packagePrice.toLocaleString()}`
          : packagePrice.includes(".")
            ? `฿${parseFloat(packagePrice).toLocaleString()}`
            : `฿${packagePrice}`
        : "-";

      const payDate = latestPurchase?.createdAt
        ? TH_SHORT_DATE_FORMATTER.format(new Date(latestPurchase.createdAt))
        : "-";

      const startDate = customer.updatedAt
        ? TH_SHORT_DATE_FORMATTER.format(new Date(customer.updatedAt))
        : "-";

      return {
        customer,
        packageName,
        formattedPrice,
        payDate,
        startDate,
      };
    });
  }, [paginatedCustomers]);

  const handleTogglePaidHeatmap = useCallback((isChecked) => {
    setShowOnlyPaidHeatmap(isChecked);
    setSelectedHeatmapCell(null);
  }, []);

  const handleSelectHeatmapCell = useCallback(
    (cell) => {
      setSelectedHeatmapCell((prev) =>
        prev?.dateKey === cell.dateKey
          ? null
          : {
              dateKey: cell.dateKey,
              count: cell.count,
              emails: usageHeatmap.emailsByDate[cell.dateKey] || [],
            }
      );
    },
    [usageHeatmap.emailsByDate]
  );

  const handleDeleteClick = (customer) => {
    setDeleteModal({
      open: true,
      customerId: customer.id,
      customerName: customer.fullname || customer.name || "ลูกค้า",
      customerRole: customer?.role ?? null,
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal.customerId) return;

    const isSubAdmin =
      deleteModal.customerRole === "subadmin" ||
      deleteModal.customerRole === "subAdmin" ||
      deleteModal.customerRole === null

  

    try {
      if (isSubAdmin) {
        await deleteSubAdmin(deleteModal.customerId);
      } else {
        await deleteAdmin(deleteModal.customerId);
      }

      if (onDelete) {
        await onDelete(deleteModal.customerId);
      }

      setAlertState({
        open: true,
        title: "ลบสำเร็จ",
        description: `ลบข้อมูล ${deleteModal.customerName} เรียบร้อยแล้ว`,
        type: "success",
      });
      setDeleteModal({ open: false, customerId: null, customerName: "", customerRole: null });
    } catch (error) {
      setAlertState({
        open: true,
        title: "ลบล้มเหลว",
        description: error.message || "ไม่สามารถลบข้อมูลได้",
        type: "error",
      });
      setDeleteModal({ open: false, customerId: null, customerName: "", customerRole: null });
    }
  };

  const handleActivityLogClick = (customer) => {
    setActivityLogModal({
      open: true,
      customerId: customer.id,
      customerName: customer.fullname || customer.name || "ลูกค้า",
    });
  };

  const handlePartnerClick = (customer) => {
    if (!Array.isArray(customer?.subAdmins) || customer.subAdmins.length === 0) return;
    setPartnerModal({
      open: true,
      customerName: customer.fullname || customer.name || "ลูกค้า",
      subAdmins: customer.subAdmins,
    });
  };

  const formatSubAdminCreatedAt = (subAdmin) => {
    const createdAt = subAdmin?.createdAt || subAdmin?.created || subAdmin?.createAt || null;
    if (!createdAt) return "-";
    const parsedDate = new Date(createdAt);
    if (Number.isNaN(parsedDate.getTime())) return "-";
    return TH_DATE_TIME_FORMATTER.format(parsedDate);
  };

  if (isLoading) {
    return (
      <Card>
        <Header>
          <Title>รายชื่อลูกค้าทั้งหมด</Title>
        </Header>
        <LoadingStateWrapper>
          <LoadingState message="กำลังโหลดข้อมูลลูกค้า..." />
        </LoadingStateWrapper>
      </Card>
    );
  }

  if (!customers || customers.length === 0) {
    return (
      <Card>
        <Header>
          <Title>Customer List</Title>
          <Subtitle>รายชื่อลูกค้าทั้งหมด</Subtitle>
        </Header>
        <EmptyState>
          <EmptyText>ไม่มีข้อมูลลูกค้า</EmptyText>
        </EmptyState>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <Header>
          <Title>{`รายชื่อลูกค้าทั้งหมด ${customers.length} คน`}</Title>
        </Header>
        <AnalyticsGateSection>
          <AnalyticsGateHeader>
            <AnalyticsGateTitle>ส่วนวิเคราะห์ (Heatmap + สรุปยอดขาย)</AnalyticsGateTitle>
            {!showAnalytics ? (
              <AnalyticsGateButton
                type="button"
                onClick={() => {
                  setShowAnalytics(true);
                  setSelectedHeatmapCell(null);
                }}
              >
                โหลดข้อมูลวิเคราะห์
              </AnalyticsGateButton>
            ) : (
              <AnalyticsGateButton
                type="button"
                onClick={() => {
                  setShowAnalytics(false);
                  setSelectedHeatmapCell(null);
                }}
              >
                ซ่อนข้อมูลวิเคราะห์
              </AnalyticsGateButton>
            )}
          </AnalyticsGateHeader>
          {!showAnalytics ? (
            <AnalyticsGateHint>
              เปิดหน้านี้ให้เร็วที่สุดโดยเลื่อนการคำนวณส่วนวิเคราะห์ไปทำเมื่อกดโหลดเท่านั้น
            </AnalyticsGateHint>
          ) : (
            <>
              <HeatmapPanel
                usageHeatmap={usageHeatmap}
                selectedHeatmapCell={selectedHeatmapCell}
                showOnlyPaidHeatmap={showOnlyPaidHeatmap}
                onSelectCell={handleSelectHeatmapCell}
                onTogglePaidHeatmap={handleTogglePaidHeatmap}
              />
              <SummarySection>
                <SummaryLabel>ยอดขายรวม (อ้างอิงวันที่ 12/01/2026)</SummaryLabel>
                {deferHeavySections ? (
                  <SummaryValue>{formatCurrency(totalSales)}</SummaryValue>
                ) : (
                  <SummaryLoadingText>กำลังคำนวณ...</SummaryLoadingText>
                )}
                <SummaryStatsRow>
                  <SummaryStatCard>
                    <SummaryStatLabel>ยอดขายวันนี้</SummaryStatLabel>
                    {deferHeavySections ? (
                      <SummaryStatValue>{formatCurrency(dailySalesSummary.todaySales)}</SummaryStatValue>
                    ) : (
                      <SummaryStatLoadingText>กำลังคำนวณ...</SummaryStatLoadingText>
                    )}
                  </SummaryStatCard>
                  <SummaryStatCard>
                    <SummaryStatLabel>เทียบเมื่อวาน</SummaryStatLabel>
                    {deferHeavySections ? (
                      <SummaryStatDelta $positive={dailySalesSummary.diffFromYesterday >= 0}>
                        {`${dailySalesSummary.diffFromYesterday >= 0 ? "+" : "-"}${formatCurrency(
                          Math.abs(dailySalesSummary.diffFromYesterday)
                        )}`}
                      </SummaryStatDelta>
                    ) : (
                      <SummaryStatLoadingText>กำลังคำนวณ...</SummaryStatLoadingText>
                    )}
                  </SummaryStatCard>
                </SummaryStatsRow>
              </SummarySection>
            </>
          )}
        </AnalyticsGateSection>
        <SearchContainer>
          <SearchInputWrapper>
            <SearchIconWrapper>
              <SearchIcon fontSize="small" />
            </SearchIconWrapper>
            <SearchInput
              type="text"
              placeholder="ค้นหาอีเมลลูกค้า..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchInputWrapper>
        </SearchContainer>

        <TableContainer>
          <Table>
            <thead>
              <tr>
                <Th align="left">Full Name</Th>
                <Th align="left">Partner</Th>
                <Th align="left">Phone</Th>
                <Th align="left">Email</Th>
                <Th align="left">Package</Th>
                <Th align="right">Price</Th>
                <Th align="right">Pay Date</Th>
                <Th align="right">Start Date</Th>
                <Th align="right">Role</Th>
                <Th align="center">Action</Th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <Tr>
                  <Td colSpan={10} align="center">
                    <EmptyText>ไม่พบข้อมูลที่ค้นหา</EmptyText>
                  </Td>
                </Tr>
              ) : (
                customerRows.map(({ customer, packageName, formattedPrice, payDate, startDate }) => {
                  return (
                    <Tr key={customer.id} $isPartnerRow={customer?.subAdmins?.length > 0}>
                      <Td align="left">
                        <NameText>{customer.fullname || "-"}</NameText>
                      </Td>
                      <Td align="left">
                        {customer?.subAdmins?.length > 0 ? (
                          <PartnerBadgeButton type="button" onClick={() => handlePartnerClick(customer)}>
                            Partner
                          </PartnerBadgeButton>
                        ) : (
                          <Text>-</Text>
                        )}
                      </Td>
                      <Td align="left">
                        <Text>{customer.phoneNumber || "-"}</Text>
                      </Td>
                      <Td align="left">
                        <Text>{customer.email || "-"}</Text>
                      </Td>
                      <Td align="left">
                        <Text>{packageName}</Text>
                      </Td>
                      <Td align="right">
                        <PriceText>{formattedPrice}</PriceText>
                      </Td>
                      <Td align="right">
                        <Text>{payDate}</Text>
                      </Td>
                      <Td align="right">
                        <Text>{startDate}</Text>
                      </Td>
                      <Td align="right">
                        <Text>{customer?.role || "Sub Admin"}</Text>
                      </Td>
                      <Td align="center">
                        <ActionButtons>
                          <ActivityLogButton
                            type="button"
                            aria-label="View activity log"
                            onClick={() => handleActivityLogClick(customer)}
                          >
                            <HistoryIcon fontSize="small" />
                          </ActivityLogButton>
                          <DeleteButton
                            type="button"
                            aria-label="Delete customer"
                            onClick={() => handleDeleteClick(customer)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </DeleteButton>
                        </ActionButtons>
                      </Td>
                    </Tr>
                  );
                })
              )}
            </tbody>
          </Table>
        </TableContainer>
        {filteredCustomers.length > PAGE_SIZE && (
          <PaginationContainer>
            <PaginationSummary>
              {`แสดง ${(currentPage - 1) * PAGE_SIZE + 1}-${Math.min(
                currentPage * PAGE_SIZE,
                filteredCustomers.length
              )} จาก ${filteredCustomers.length} รายการ`}
            </PaginationSummary>
            <PaginationControls>
              <PaginationButton
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                ก่อนหน้า
              </PaginationButton>
              <PaginationPage>{`${currentPage} / ${totalPages}`}</PaginationPage>
              <PaginationButton
                type="button"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                ถัดไป
              </PaginationButton>
            </PaginationControls>
          </PaginationContainer>
        )}
      </Card>

      <AlertComponent
        open={deleteModal.open}
        onClose={() =>
          setDeleteModal({ open: false, customerId: null, customerName: "", customerRole: null })
        }
        onConfirm={handleConfirmDelete}
        title="ยืนยันการลบ"
        description={`คุณต้องการลบ ${deleteModal.customerName} หรือไม่?`}
        type="confirm"
        confirmButtonLabel="ลบ"
        cancelButtonLabel="ยกเลิก"
      />

      <AlertComponent
        open={alertState.open}
        onClose={() => setAlertState({ ...alertState, open: false })}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />

      {partnerModal.open && (
        <PartnerModalOverlay
          onClick={() => setPartnerModal({ open: false, customerName: "", subAdmins: [] })}
        >
          <PartnerModalCard onClick={(e) => e.stopPropagation()}>
            <PartnerModalHeader>
              <PartnerModalTitle>{`Partner ของ ${partnerModal.customerName}`}</PartnerModalTitle>
              <PartnerModalCloseButton
                type="button"
                aria-label="Close partner modal"
                onClick={() => setPartnerModal({ open: false, customerName: "", subAdmins: [] })}
              >
                ปิด
              </PartnerModalCloseButton>
            </PartnerModalHeader>

            <PartnerList>
              {partnerModal.subAdmins.map((subAdmin, index) => (
                <PartnerListItem key={subAdmin?.id || `${subAdmin?.email || "subadmin"}-${index}`}>
                  <PartnerListName>
                    {subAdmin?.fullname || subAdmin?.name || subAdmin?.email || "ไม่ระบุชื่อ"}
                  </PartnerListName>
                  <PartnerListMeta>{`Created: ${formatSubAdminCreatedAt(subAdmin)}`}</PartnerListMeta>
                </PartnerListItem>
              ))}
            </PartnerList>
          </PartnerModalCard>
        </PartnerModalOverlay>
      )}

      {/* Activity Log Modal (lazy mount) */}
      {activityLogModal.open && (
        <ActivityLogList
          adminId={activityLogModal.customerId}
          customerName={activityLogModal.customerName}
          open={activityLogModal.open}
          onClose={() => setActivityLogModal({ open: false, customerId: null, customerName: "" })}
        />
      )}
    </>
  );
}

const Card = styled.section`
  background: #ffffff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  padding: 16px 18px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const TableContainer = styled.div`
  overflow-x: auto;
  margin-top: 4px;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
`;

const Th = styled.th`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  font-weight: 500;
  color: #6b7280;
  border-bottom: 1px solid #e5e7eb;
  background: #f9fafb;
  white-space: nowrap;
`;

const Td = styled.td`
  padding: 10px 12px;
  text-align: ${(p) => p.align || "center"};
  color: #374151;
  border-bottom: 1px solid #f3f4f6;
  white-space: nowrap;
`;

const Tr = styled.tr`
  background: ${(p) => (p.$isPartnerRow ? "#f0f9ff" : "transparent")};

  &:hover {
    background: ${(p) => (p.$isPartnerRow ? "#e0f2fe" : "#f9fafb")};
  }
`;

const NameText = styled.div`
  font-size: 13px;
  font-weight: 500;
  color: #111827;
`;

const Text = styled.div`
  font-size: 12px;
  color: #374151;
`;

const PartnerBadgeButton = styled.button`
  border: none;
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.4;
  color: #075985;
  background: #e0f2fe;
  cursor: pointer;
  transition: filter 0.2s ease;

  &:hover {
    filter: brightness(0.96);
  }
`;

const PriceText = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: #059669;
`;

const ActionButtons = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const ActivityLogButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #007fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #eff6ff;
  }
`;

const DeleteButton = styled.button`
  border: none;
  background: transparent;
  padding: 4px;
  cursor: pointer;
  color: #ef4444;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s;

  &:hover {
    background-color: #fef2f2;
  }
`;

const PartnerModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(17, 24, 39, 0.52);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
`;

const PartnerModalCard = styled.div`
  width: min(560px, 100%);
  max-height: 70vh;
  overflow: auto;
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 20px 45px rgba(2, 6, 23, 0.18);
  padding: 14px;
`;

const PartnerModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
`;

const PartnerModalTitle = styled.h4`
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #111827;
`;

const PartnerModalCloseButton = styled.button`
  border: 1px solid #d1d5db;
  background: #ffffff;
  color: #374151;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  cursor: pointer;

  &:hover {
    background: #f9fafb;
  }
`;

const PartnerList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const PartnerListItem = styled.li`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 12px;
  background: #f9fafb;
`;

const PartnerListName = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: #111827;
`;

const PartnerListMeta = styled.div`
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
`;

const EmptyState = styled.div`
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const EmptyText = styled.p`
  margin: 0;
  font-size: 13px;
  color: #6b7280;
`;

const LoadingStateWrapper = styled.div`
  padding: 40px 20px;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SearchContainer = styled.div`
  margin-top: 12px;
  margin-bottom: 8px;
`;

const SearchInputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  transition: border-color 0.2s;

  &:focus-within {
    border-color: #007fff;
  }
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  left: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
  pointer-events: none;
  z-index: 1;
`;

const SearchInput = styled.input`
  flex: 1;
  width: 100%;
  padding: 8px 12px 8px 40px;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  background: transparent;
  color: #111827;

  &::placeholder {
    color: #9ca3af;
  }

  &:focus {
    outline: none;
  }
`;

const PaginationContainer = styled.div`
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const PaginationSummary = styled.span`
  font-size: 11px;
  color: #6b7280;
`;

const PaginationControls = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const PaginationButton = styled.button`
  border: 1px solid #e5e7eb;
  background: #ffffff;
  color: #111827;
  border-radius: 6px;
  padding: 6px 10px;
  font-size: 12px;
  cursor: pointer;

  &:disabled {
    cursor: not-allowed;
    color: #9ca3af;
    background: #f9fafb;
  }
`;

const PaginationPage = styled.span`
  font-size: 12px;
  color: #374151;
`;

const HeatmapSection = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  background: #fafafa;
`;

const HeatmapHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
`;

const HeatmapHeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
`;

const HeatmapTitle = styled.h3`
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #111827;
`;

const HeatmapSummary = styled.span`
  font-size: 11px;
  color: #6b7280;
`;

const HeatmapFilterLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #374151;
  user-select: none;
`;

const HeatmapFilterInput = styled.input`
  margin: 0;
`;

const HeatmapScroll = styled.div`
  overflow-x: auto;
  padding-bottom: 4px;
`;

const HeatmapChartLayout = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
`;

const HeatmapChartBody = styled.div`
  min-width: max-content;
`;

const HeatmapYAxisLabels = styled.div`
  display: grid;
  grid-template-rows: repeat(7, 12px);
  gap: 3px;
  padding-top: 1px;
`;

const HeatmapYAxisLabel = styled.span`
  font-size: 10px;
  line-height: 12px;
  color: #6b7280;
`;

const HeatmapGrid = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: repeat(7, 12px);
  grid-auto-columns: 12px;
  gap: 3px;
  min-width: max-content;
`;

const HeatmapCell = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 2px;
  cursor: ${({ $inRange }) => ($inRange ? "pointer" : "default")};
  background: ${({ $level, $inRange }) => {
    if (!$inRange) return "transparent";
    if ($level === 0) return "#ebedf0";
    if ($level === 1) return "#c6e48b";
    if ($level === 2) return "#7bc96f";
    if ($level === 3) return "#239a3b";
    return "#196127";
  }};
  border: ${({ $isSelected, $inRange }) => {
    if (!$inRange) return "1px solid transparent";
    if ($isSelected) return "1px solid #111827";
    return "none";
  }};
`;

const HeatmapMonthLabels = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $weekCount }) => $weekCount || 1}, 12px);
  gap: 3px;
  margin-top: 6px;
  min-width: max-content;
`;

const HeatmapMonthLabel = styled.span`
  font-size: 10px;
  color: #6b7280;
  white-space: nowrap;
  transform: translateX(-1px);
`;

const HeatmapHoverInfo = styled.div`
  margin-bottom: 8px;
  font-size: 11px;
  color: #374151;
  height: 50px;
  overflow: auto;
`;

const HeatmapHoverLine = styled.div`
  margin: 0;
`;

const HeatmapAxisHint = styled.div`
  font-size: 10px;
  color: #6b7280;
  margin-bottom: 6px;
`;

const HeatmapLegend = styled.div`
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
`;

const LegendLabel = styled.span`
  font-size: 10px;
  color: #6b7280;
`;

const LegendScale = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const LegendCell = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 2px;
  background: ${({ $level }) => {
    if ($level === 0) return "#ebedf0";
    if ($level === 1) return "#c6e48b";
    if ($level === 2) return "#7bc96f";
    if ($level === 3) return "#239a3b";
    return "#196127";
  }};
`;

const HeatmapEmptyText = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const AnalyticsGateSection = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const AnalyticsGateHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
`;

const AnalyticsGateTitle = styled.h3`
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: #111827;
`;

const AnalyticsGateHint = styled.p`
  margin: 0;
  font-size: 12px;
  color: #6b7280;
`;

const AnalyticsGateButton = styled.button`
  border: 1px solid #dbeafe;
  background: #eff6ff;
  color: #1d4ed8;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 12px;
  cursor: pointer;
`;

const SummarySection = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
`;

const SummaryLabel = styled.span`
  font-size: 12px;
  color: #6b7280;
`;

const SummaryValue = styled.span`
  font-size: 16px;
  font-weight: 700;
  color: #047857;
`;

const SummaryLoadingText = styled.span`
  font-size: 13px;
  color: #6b7280;
`;

const SummaryStatsRow = styled.div`
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
`;

const SummaryStatCard = styled.div`
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 8px;
  background: #f9fafb;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const SummaryStatLabel = styled.span`
  font-size: 11px;
  color: #6b7280;
`;

const SummaryStatValue = styled.span`
  font-size: 14px;
  font-weight: 700;
  color: #111827;
`;

const SummaryStatLoadingText = styled.span`
  font-size: 12px;
  color: #6b7280;
`;

const SummaryStatDelta = styled.span`
  font-size: 14px;
  font-weight: 700;
  color: ${({ $positive }) => ($positive ? "#047857" : "#b91c1c")};
`;

export default CustomerList;

