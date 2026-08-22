"use client";

import React from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";
import CardEventEmptyState from "@/components/CardEventEmptyState";
import SelectPackage from "@/components/modal/SelectPackage";

/**
 * Decode JWT token เพื่อดู role
 */
function decodeToken(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    return null;
  }
}

/**
 * @typedef {Object} EventData
 * @property {string} title
 * @property {string} location
 * @property {string} layoutLabel
 * @property {number} totalGuest
 * @property {number} capacity
 * @property {number} assignedGuests
 * @property {number} unassignedGuests
 */

/**
 * @param {{
 *   eventData: EventData | EventData[];
 *   onViewDetails?: (event: EventData) => void;
 *   eventQuota?: number | string;
 *   adminPurchases?: Array<any>;
 * }} props
 */
function CardEventDetail({
  eventData,
  onViewDetails,
  eventQuota,
  adminPurchases = [],
  admin,
  quotaSlots = [],
  isQuotaLoading = false,
  quotaSlotsError = "",
}) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortBy, setSortBy] = React.useState("newest");
  const [currentPage, setCurrentPage] = React.useState(1);
  const [itemsPerPage, setItemsPerPage] = React.useState(10);
  const [isSelectPackageOpen, setIsSelectPackageOpen] = React.useState(false);

  // ตรวจสอบ role จาก token
  const [isSubAdmin, setIsSubAdmin] = React.useState(false);


  const adminId = admin?.id;

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        const decoded = decodeToken(token);
        const userRole = decoded?.role;
        setIsSubAdmin(userRole === "subadmin" || userRole === "subAdmin");
      }
    }
  }, []);

  // รองรับทั้ง object เดียวและ array
  const events = Array.isArray(eventData)
    ? eventData
    : eventData
    ? [eventData]
    : [];

  // Filter events ที่ ownerId === admin.id เท่านั้น
  const filteredByAdminId = React.useMemo(() => {
    if (!adminId) return [];
    return events.filter((ev) => ev?.ownerId === adminId);
  }, [events, adminId]);

  // คำนวณ total active events (events ที่มี guest assigned และ ownerId === admin.id)
  const activeEventsCount = filteredByAdminId.filter((ev) => {
    const guestStatusCounts = ev?.guestStatusCounts || {};
    return (guestStatusCounts?.assignedTrue ?? 0) > 0;
  }).length;

  // เช็คว่ามี quota สำหรับเพิ่ม event หรือไม่
  const eventCount = filteredByAdminId.length;
  const hasEventQuota = admin?.eventCredit  && admin?.eventCredit > 0

  // เช็คว่า package หมดอายุหรือไม่
  const isPackageExpired = React.useMemo(() => {
    if (!Array.isArray(adminPurchases) || adminPurchases.length === 0) {
      return false;
    }

    // หา adminPurchase ที่มี expirationDate
    const purchaseWithExpiration = adminPurchases.find(
      (purchase) => purchase?.expirationDate || purchase?.expiresAt
    );

    if (!purchaseWithExpiration) {
      return false;
    }

    const expirationDateStr =
      purchaseWithExpiration.expirationDate || purchaseWithExpiration.expiresAt;

    if (!expirationDateStr) {
      return false;
    }

    try {
      const expirationDate = new Date(expirationDateStr);
      const currentDate = new Date();
      // ตั้งเวลาเป็น 00:00:00 เพื่อเปรียบเทียบแค่วันที่
      expirationDate.setHours(0, 0, 0, 0);
      currentDate.setHours(0, 0, 0, 0);

      // ถ้าวันที่ปัจจุบัน >= expirationDate ถือว่าหมดอายุ
      return currentDate >= expirationDate;
    } catch (error) {
      console.error("Error parsing expiration date:", error);
      return false;
    }
  }, [adminPurchases]);

  // Filter และ sort events (กรองจาก filteredByAdminId)
  const filteredEvents = filteredByAdminId.filter((ev) => {
    const eventName = (ev?.eventName || "").toLowerCase();
    const search = searchTerm.toLowerCase();
    return eventName.includes(search);
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    if (sortBy === "newest") {
      const dateA = new Date(a?.eventDate || 0);
      const dateB = new Date(b?.eventDate || 0);
      return dateB - dateA;
    } else if (sortBy === "oldest") {
      const dateA = new Date(a?.eventDate || 0);
      const dateB = new Date(b?.eventDate || 0);
      return dateA - dateB;
    }
    return 0;
  });

  // Reset to page 1 when search, sort, or itemsPerPage changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy, itemsPerPage]);

  // Handler for items per page change
  const handleItemsPerPageChange = (e) => {
    const newItemsPerPage = parseInt(e.target.value, 10);
    setItemsPerPage(newItemsPerPage);
  };

  // Calculate pagination
  const totalPages = Math.ceil(sortedEvents.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedEvents = sortedEvents.slice(startIndex, endIndex);

  // Pagination handlers
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrevious = () => {
    if (currentPage > 1) {
      handlePageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      handlePageChange(currentPage + 1);
    }
  };

  const handleAddEvent = () => {
    if (admin?.isBigPackage) {
      setIsSelectPackageOpen(true);
      return;
    }
    router.push("/seating-layout");
  };

  const handleCloseSelectPackage = () => {
    setIsSelectPackageOpen(false);
  };

  const handleConfirmSelectPackage = ({ quotaSlotId }) => {
    setIsSelectPackageOpen(false);
    router.push(`/seating-layout?quotaSlotId=${encodeURIComponent(quotaSlotId)}`);
  };

  // ถ้าไม่มี events ที่ ownerId === admin.id ให้แสดง empty state
  if (!adminId || filteredByAdminId.length === 0) {
    return <CardEventEmptyState />;
  }

  return (
    <TableContainer>
      <TableHeader>
        <HeaderLeft>
          <TableTitle>จำนวนอีเวนท์</TableTitle>
          <TableSubtitle>
            อีเวนท์ที่มีการจัดที่นั่ง: {activeEventsCount} อีเวนท์
          </TableSubtitle>
        </HeaderLeft>
        <HeaderRight>
          <SearchInput
            type="text"
            placeholder="ค้นหาชื่ออีเวนท์"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <SortSelect
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">เรียงตามวันที่อีเวนท์: ใหม่ → เก่า</option>
            <option value="oldest">เรียงตามวันที่: เก่า → ใหม่</option>
          </SortSelect>
        </HeaderRight>
      </TableHeader>

      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>ชื่ออีเวนท์</TableHeaderCell>
           
            <TableHeaderCell>สถานที่</TableHeaderCell>
            <TableHeaderCell>วันที่</TableHeaderCell>
            <TableHeaderCell>{`มีที่นั่ง(คน)`}</TableHeaderCell>
            <TableHeaderCell>{`ยังไม่มีที่นั่ง(คน)`}</TableHeaderCell>
            <TableHeaderCell>จำนวนแขกทั้งงาน</TableHeaderCell>
            <TableHeaderCell>แพ็กเกจ</TableHeaderCell>
            <TableHeaderCell>สถานะ</TableHeaderCell>
            <TableHeaderCell>จัดการ</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {paginatedEvents.map((ev, index) => {
            const {
              id = "",
              eventName = "",
              packageName = "",
              eventDate = "",
              location = "",
              guestStatusCounts = {},
            } = ev || {};


            const countGuestAssigned = guestStatusCounts?.assignedTrue ?? 0;
            const countGuestUnassigned = guestStatusCounts?.assignedFalse ?? 0;
            const countGuestTotal = guestStatusCounts?.total ?? 0;
            const isActive = countGuestAssigned > 0;

            // Format date
            const formattedDate = eventDate
              ? new Date(eventDate).toLocaleDateString("th-TH", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "-";

            return (
              <TableRow key={id || `${eventName}-${index}`}>
                <TableCell $isEventName data-label="ชื่ออีเวนท์">
                  <EventNameContainer>{eventName || "-"}</EventNameContainer>
                </TableCell>
               
                <TableCell data-label="สถานที่">{location || "-"}</TableCell>
                <TableCell data-label="วันที่">{formattedDate}</TableCell>
                <TableCell data-label="มีที่นั่ง(คน)">
                  {countGuestAssigned}
                </TableCell>
                <TableCell data-label="ยังไม่มีที่นั่ง(คน)">
                  {countGuestUnassigned}
                </TableCell>
                <TableCell data-label="จำนวนแขกทั้งงาน">{ev.totalGuest}</TableCell>
                <TableCell data-label="แพ็กเกจ">
                  {packageName || ev?.package?.name || "-"}
                </TableCell>
                <TableCell data-label="สถานะ">
                  <StatusBadge $isActive={isActive}>
                    {isActive ? "Active" : "Inactive"}
                  </StatusBadge>
                </TableCell>
                
                <TableCell data-label="จัดการ">
                  <ActionButton
                    onClick={() => router.push(`/seating-layout/${id}`)}
                    disabled={adminId && ev?.ownerId !== adminId}
                  >
                    จัดการที่นั่ง
                  </ActionButton>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {!!hasEventQuota && !isSubAdmin && !isPackageExpired || admin?.isBigPackage && (
        <AddEventButton onClick={handleAddEvent}>
          <AddIcon>+</AddIcon>
          <AddText>เพิ่มอีเวนท์</AddText>
        </AddEventButton>
      )}
      <SelectPackage
        isOpen={isSelectPackageOpen}
        onClose={handleCloseSelectPackage}
        onConfirm={handleConfirmSelectPackage}
        quotaSlots={quotaSlots}
        isLoading={isQuotaLoading}
        fetchError={quotaSlotsError}
      />

      {sortedEvents.length > 0 && (
        <PaginationContainer>
          <PaginationLeft>
            <PaginationInfo>
              แสดง {startIndex + 1} ถึง{" "}
              {Math.min(endIndex, sortedEvents.length)} จาก{" "}
              {sortedEvents.length} ผลลัพธ์
            </PaginationInfo>
            <ItemsPerPageContainer>
              <ItemsPerPageLabel>แสดง:</ItemsPerPageLabel>
              <ItemsPerPageSelect
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={30}>30</option>
              </ItemsPerPageSelect>
            </ItemsPerPageContainer>
          </PaginationLeft>
          {totalPages > 1 && (
            <PaginationControls>
              <PaginationButton
                onClick={handlePrevious}
                disabled={currentPage === 1}
                $disabled={currentPage === 1}
              >
                ก่อนหน้า
              </PaginationButton>
              <PageNumbers>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => {
                    // Show first page, last page, current page, and pages around current
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <PaginationButton
                          key={page}
                          onClick={() => handlePageChange(page)}
                          $active={currentPage === page}
                          $isPageNumber
                        >
                          {page}
                        </PaginationButton>
                      );
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return (
                        <PaginationEllipsis key={page}>...</PaginationEllipsis>
                      );
                    }
                    return null;
                  }
                )}
              </PageNumbers>
              <PaginationButton
                onClick={handleNext}
                disabled={currentPage === totalPages}
                $disabled={currentPage === totalPages}
              >
                ถัดไป
              </PaginationButton>
            </PaginationControls>
          )}
        </PaginationContainer>
      )}
    </TableContainer>
  );
}

const TableContainer = styled.div`
  width: 100%;
  background: #ffffff;
  border-radius: 16px;
  border: 1px solid #e5e7eb;
  padding: 24px;
  overflow-x: auto;
  overflow-y: auto;
  max-height: 100vh;
  margin-bottom: 20px;

  @media (max-width: 1024px) {
    padding: 20px;
  }

  @media (max-width: 768px) {
    padding: 16px;
    border-radius: 12px;
  }
`;

const TableHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 16px;
  flex-wrap: wrap;

  @media (max-width: 1024px) {
    gap: 12px;
    margin-bottom: 20px;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
    margin-bottom: 16px;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TableTitle = styled.h3`
  margin: 0;
  font-size: 1.625rem;
  font-weight: 700;
  color: #4a4a4a;

  @media (max-width: 1024px) {
    font-size: 1.375rem;
  }

  @media (max-width: 768px) {
    font-size: 18px;
  }
`;

const TableSubtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: #10b981;
  font-weight: 500;

  @media (max-width: 768px) {
    font-size: 13px;
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  @media (max-width: 1024px) {
    gap: 10px;
    flex-wrap: wrap;
  }

  @media (max-width: 768px) {
    width: 100%;
    flex-direction: column;
    gap: 10px;
  }
`;

const SearchInput = styled.input`
  padding: 8px 12px 8px 36px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  background: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: 12px center;
  background-size: 16px;
  width: 200px;
  transition: border-color 0.15s ease;

  &:focus {
    outline: none;
    border-color: #007fff;
  }

  &::placeholder {
    color: #9ca3af;
  }

  @media (max-width: 1024px) {
    width: 180px;
    font-size: 13px;
  }

  @media (max-width: 768px) {
    width: 100%;
  }
`;

const SortSelect = styled.select`
  padding: 8px 32px 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  color: #111827;
  background: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7280' d='M6 9L1 4h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 12px;
  cursor: pointer;
  appearance: none;
  transition: border-color 0.15s ease;
  min-width: 200px;

  &:focus {
    outline: none;
    border-color: #007fff;
  }

  @media (max-width: 1024px) {
    min-width: 180px;
    font-size: 13px;
    padding: 8px 28px 8px 10px;
  }

  @media (max-width: 768px) {
    width: 100%;
    min-width: auto;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;

  @media (max-width: 1024px) {
    min-width: 700px;
  }

  @media (max-width: 768px) {
    min-width: 100%;
  }
`;

const TableHead = styled.thead`
  @media (max-width: 768px) {
    display: none;
  }
`;

const TableBody = styled.tbody``;

const TableRow = styled.tr`
  border-bottom: 1px solid #e5e7eb;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: #f9fafb;
  }

  &:last-child {
    border-bottom: none;
    @media (max-width: 768px) {
      border-bottom: 1px solid #e5e7eb;
    }
  }

  @media (max-width: 1024px) {
    &:hover {
      background-color: transparent;
    }
  }

  @media (max-width: 768px) {
    display: block;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    margin-bottom: 12px;
    padding: 12px;
    background-color: #ffffff;
  }
`;

const TableHeaderCell = styled.th`
  text-align: left;
  padding: 12px 16px;
  font-size: 1rem;
  font-weight: 500;
  color: #4a4a4a;
  border-bottom: 1px solid #e5e7eb;

  &:first-child {
    padding-left: 0;
  }

  &:last-child {
    padding-right: 0;
  }

  @media (max-width: 1024px) {
    padding: 10px 12px;
    font-size: 0.9rem;
  }
`;

const TableCell = styled.td`
  padding: 16px;
  font-size: 1rem;
  color: #4a4a4a;
  vertical-align: middle;
  max-width: ${(props) => (props.$isEventName ? "300px" : "none")};
  min-width: ${(props) => (props.$isEventName ? "200px" : "auto")};

  &:first-child {
    padding-left: 0;
    font-weight: 500;
  }

  &:last-child {
    padding-right: 0;
  }

  @media (max-width: 1024px) {
    padding: 12px;
    font-size: 0.9rem;
    max-width: ${(props) => (props.$isEventName ? "250px" : "none")};
    min-width: ${(props) => (props.$isEventName ? "150px" : "auto")};
  }

  @media (max-width: 768px) {
    display: block;
    padding: 8px 0;
    border-bottom: 1px solid #f3f4f6;
    max-width: 100%;
    min-width: auto;
    vertical-align: top;
    font-size: 0.9rem;

    &:first-child {
      padding-left: 0;
    }

    &:before {
      content: attr(data-label) ": ";
      font-weight: 600;
      color: #6b7280;
      display: inline-block;
      min-width: 100px;
      margin-right: 8px;
    }

    &:last-child {
      border-bottom: none;
    }
  }
`;

const EventNameContainer = styled.div`
  display: block;
  word-wrap: break-word;
  word-break: break-word;
  white-space: pre-line;
  line-height: 1.6;
  max-width: 100%;
  overflow-wrap: break-word;

  /* จัดการกับ line break และ whitespace */
  white-space: pre-line;

  /* ถ้ามีหลายบรรทัด ให้แสดงแต่ละบรรทัดแยกกัน */
  & br {
    display: block;
    content: "";
    margin-top: 2px;
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 500;
  background: ${(props) => (props.$isActive ? "#d1fae5" : "#fee2e2")};
  color: ${(props) => (props.$isActive ? "#10b981" : "#ef4444")};
`;

const ActionButton = styled.button`
  padding: 6px 12px;
  border-radius: 12px !important;
  border: 1px solid #007fff;
  background: #007fff;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
  white-space: nowrap;

  &:hover {
    background: #004d9b;
    border-color: #004d9b;
  }

  &:disabled {
    background: rgb(0, 127, 255);
    color: rgb(255, 255, 255);
    cursor: not-allowed;
    opacity: 0.6;
  }

  @media (max-width: 1024px) {
    padding: 5px 10px;
    font-size: 0.9rem;
  }

  @media (max-width: 768px) {
    width: 100%;
    margin-top: 8px;
    padding: 8px 12px;
    font-size: 0.9rem;
  }
`;

const CardsWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

const AddEventButton = styled.button`
  width: 100%;
  margin-top: 24px;
  padding: 16px;
  border: 2px dashed rgba(148, 163, 184, 0.5);
  border-radius: 12px;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: rgba(148, 163, 184, 0.8);

  &:hover {
    border-color: #004d9b;
    background: #f0f7ff;
    color: #004d9b;
  }

  &:active {
    transform: scale(0.98);
  }

  @media (max-width: 768px) {
    margin-top: 16px;
    padding: 14px;
    border-radius: 10px;
  }
`;

const AddIcon = styled.span`
  font-size: 24px;
  font-weight: 300;
  line-height: 1;

  @media (max-width: 768px) {
    font-size: 20px;
  }
`;

const AddText = styled.span`
  font-size: 16px;
  font-weight: 500;

  @media (max-width: 768px) {
    font-size: 14px;
  }
`;

const PaginationContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  flex-wrap: wrap;
  gap: 16px;

  @media (max-width: 1024px) {
    margin-top: 20px;
    padding-top: 20px;
    gap: 12px;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    margin-top: 20px;
    padding-top: 20px;
    gap: 16px;
  }
`;

const PaginationLeft = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;

  @media (max-width: 1024px) {
    gap: 12px;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    gap: 12px;
  }
`;

const PaginationInfo = styled.span`
  font-size: 14px;
  color: #6b7280;

  @media (max-width: 1024px) {
    font-size: 13px;
  }

  @media (max-width: 768px) {
    font-size: 13px;
    text-align: center;
  }
`;

const ItemsPerPageContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const ItemsPerPageLabel = styled.span`
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;

  @media (max-width: 768px) {
    font-size: 13px;
  }
`;

const ItemsPerPageSelect = styled.select`
  padding: 6px 28px 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 14px;
  color: #111827;
  background: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 1024 1024'%3E%3Cpath fill='currentColor' d='M8.2 275.4c0-8.6 3.4-17.401 10-24.001c13.2-13.2 34.8-13.2 48 0l451.8 451.8l445.2-445.2c13.2-13.2 34.8-13.2 48 0s13.2 34.8 0 48L542 775.399c-13.2 13.2-34.8 13.2-48 0l-475.8-475.8c-6.8-6.8-10-15.4-10-24.199'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 12px;
  cursor: pointer;
  appearance: none;
  transition: border-color 0.15s ease;

  &:focus {
    outline: none;
    border-color: #004d9b;
  }

  @media (max-width: 768px) {
    font-size: 13px;
    padding: 6px 26px 6px 8px;
  }
`;

const PaginationControls = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (max-width: 768px) {
    justify-content: center;
    flex-wrap: wrap;
  }
`;

const PageNumbers = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const PaginationButton = styled.button`
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: ${(props) => (props.$active ? "#007fff" : "#ffffff")};
  color: ${(props) => (props.$active ? "#ffffff" : "#111827")};
  font-size: 14px;
  font-weight: ${(props) => (props.$active ? "600" : "500")};
  cursor: ${(props) => (props.$disabled ? "not-allowed" : "pointer")};
  transition: all 0.15s ease;
  min-width: ${(props) => (props.$isPageNumber ? "40px" : "auto")};
  opacity: ${(props) => (props.$disabled ? "0.5" : "1")};

  &:hover:not(:disabled) {
    background: ${(props) => (props.$active ? "#004d9b" : "#f3f4f6")};
    border-color: ${(props) => (props.$active ? "#004d9b" : "#d1d5db")};
  }

  &:disabled {
    cursor: not-allowed;
  }

  @media (max-width: 768px) {
    padding: 6px 10px;
    font-size: 13px;
    min-width: ${(props) => (props.$isPageNumber ? "36px" : "auto")};
  }
`;

const PaginationEllipsis = styled.span`
  padding: 8px 4px;
  color: #6b7280;
  font-size: 14px;
  user-select: none;

  @media (max-width: 768px) {
    padding: 6px 2px;
    font-size: 13px;
  }
`;

export default CardEventDetail;
