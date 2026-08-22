"use client";

import React, { useState, useMemo, useEffect } from "react";
import AppInput from "@/components/formComponent/AppInput";
import {
  ModalOverlay,
  ModalCard,
  ModalHeader,
  ModalTitle,
  StatusBar,
  StatusRow,
  StatusText,
  ProgressTrack,
  ProgressFill,
  ModalGrid,
  ModalColumn,
  ColumnTitle,
  FilterRow,
  GuestList,
  GuestItem,
  GuestLeft,
  GuestCheckbox,
  GuestInfo,
  GuestName,
  GuestBadges,
  GuestTypeBadge,
  GuestGroupBadge,
  GuestAddButton,
  AssignedList,
  AssignedItem,
  AssignedGuestInfo,
  AssignedGuestName,
  AssignedGuestCount,
  AssignedGuestNotes,
  EmptyAssigned,
  RemoveButton,
  ModalFooter,
  SecondaryButton,
  PrimaryButton,
  EmptyGuestList,
  TabContainer,
  TabButton,
  TabBadge,
  TabContent,
  DeleteButton,
  SavingOverlay,
  SavingSpinner,
  SavingText,
} from "./TableAssignmentModal.styles";
import TextLimit from "../TextLimit";
import { updateSeatBookingBulk } from "@/services/api/module/seat-booking";
import EmptyState from "../EmptyState";
import AlertComponent from "../AlertComponent";
import DeleteIcon from "../common/DeleteIcon";

function TableAssignmentModal({
  activeTable,
  activeTableId,
  capacity,
  guests = [],
  guestGroups = [],
  onClose,
  eventId,
  onRefreshGuestList,
  isLongTables,
}) {
  const [search, setSearch] = useState("");
  const [searchInputKey, setSearchInputKey] = useState(0);
  const [typeFilter, setTypeFilter] = useState("all");
  const [localGuests, setLocalGuests] = useState([]);
  // State สำหรับเก็บ guests ที่มีการเปลี่ยนแปลง
  const [changedGuests, setChangedGuests] = useState([]);
  // State สำหรับจัดการ AlertComponent
  const [alertState, setAlertState] = useState({
    open: false,
    title: "",
    description: "",
    type: "info",
  });
  // State สำหรับ confirm modal
  const [confirmState, setConfirmState] = useState({
    open: false,
    guestId: null,
  });
  // State สำหรับ tab switching ใน mobile
  const [activeTab, setActiveTab] = useState("system");
  const [isSaving, setIsSaving] = useState(false);

  const resetModalState = () => {
    setSearch("");
    setTypeFilter("all");
    setChangedGuests([]);
    setLocalGuests([]);
  };

  // Initialize local state from props (deep copy เพื่อป้องกัน mutation)
  useEffect(() => {
    if (!Array.isArray(guests)) {
      setLocalGuests([]);
      return;
    }

    setLocalGuests(
      guests.map((g) => ({
        ...g,
        eventSeats: Array.isArray(g.eventSeats)
          ? g.eventSeats.map((seat) => ({
              ...seat,
              eventTable: seat.eventTable ? { ...seat.eventTable } : null,
            }))
          : [],
      }))
    );
  }, [guests]);

  // Reset state when activeTable changes
  useEffect(() => {
    if (activeTable == null) {
      return;
    }

    setSearch("");
    setSearchInputKey((k) => k + 1);
    setTypeFilter("all");
    setChangedGuests([]);

    if (!Array.isArray(guests)) {
      setLocalGuests([]);
      return;
    }

    setLocalGuests(
      guests.map((g) => ({
        ...g,
        eventSeats: Array.isArray(g.eventSeats)
          ? g.eventSeats.map((seat) => ({
              ...seat,
              eventTable: seat.eventTable ? { ...seat.eventTable } : null,
            }))
          : [],
      }))
    );
  }, [activeTable, activeTableId, guests]);

  // Get capacity from eventTable (fallback to prop capacity)
  const tableCapacity = useMemo(() => {
    // หา capacity จาก guests ที่มี eventSeats ที่ตรงกับ activeTableId
    const guestWithTable = localGuests.find(
      (g) =>
        Array.isArray(g.eventSeats) &&
        g.eventSeats.some((seat) => seat.eventTableId === activeTableId)
    );

    if (guestWithTable?.eventSeats) {
      const seat = guestWithTable.eventSeats.find(
        (s) => s.eventTableId === activeTableId
      );
      if (seat?.eventTable?.capacity) {
        return seat.eventTable.capacity;
      }
    }

    return capacity;
  }, [localGuests, activeTableId, capacity]);

  /**
   * คำนวณจำนวนที่นั่งที่ถูกจองแล้ว (occupied)
   * โดยใช้ count จาก guests ที่มี eventSeats ที่มี eventTableId ตรงกับ activeTableId
   */
  const occupied = useMemo(() => {
    if (!activeTableId) return 0;

    // คำนวณ occupied จาก guests ที่มี eventSeats ที่มี eventTableId ตรงกับ activeTableId
    const occupiedCount = localGuests
      .filter((guest) => {
        // ตรวจสอบว่า guest นี้มี eventSeats ที่มี eventTableId ตรงกับ activeTableId หรือไม่
        return (
          Array.isArray(guest.eventSeats) &&
          guest.eventSeats.some((seat) => seat.eventTableId === activeTableId)
        );
      })
      .reduce((sum, guest) => {
        const count = Number(guest.count) || 0;
        return sum + count;
      }, 0);

    return occupiedCount;
  }, [localGuests, activeTableId]);

  const available = Math.max(tableCapacity - occupied, 0);
  const percent =
    tableCapacity > 0 ? Math.min((occupied / tableCapacity) * 100, 100) : 0;

  // Helper function: ตรวจสอบว่า guest มี eventSeats ที่มี eventTableId ตรงกับ activeTableId หรือไม่
  const isGuestAssignedToTable = (guest, tableId) => {
    return (
      Array.isArray(guest.eventSeats) &&
      guest.eventSeats.some((seat) => seat.eventTableId === tableId)
    );
  };

  const filteredGuests = useMemo(() => {
    if (!activeTableId) return [];

    const term = search.trim().toLowerCase();
    return localGuests.filter((g) => {
      // กรอง guests ที่มี isConfirmInvite === "cancelled" ออก (ปฏิเสธคำเชิญ)
      if (g.isConfirmInvite === "cancelled") return false;

      // กรอง guests ที่มี assignedStatus === true ออก
      if (g.assignedStatus === true) return false;

      // กรองเฉพาะ guests ที่ไม่มี eventSeats ที่มี eventTableId ตรงกับ activeTableId
      if (isGuestAssignedToTable(g, activeTableId)) return false;

      // กรองตาม guestGroupId ถ้า typeFilter ไม่ใช่ "all"
      if (typeFilter !== "all") {
        if (g.guestGroupId !== typeFilter) return false;
      }

      if (!term) return true;
      return g.guestName?.toLowerCase().includes(term);
    });
  }, [localGuests, search, typeFilter, activeTableId]);

  // Get assigned guests from localGuests ที่มี eventSeats ที่มี eventTableId ตรงกับ activeTableId
  const assignedGuests = useMemo(() => {
    if (!activeTableId) return [];

    return localGuests.filter((g) => isGuestAssignedToTable(g, activeTableId));
  }, [localGuests, activeTableId]);

  // Map guestGroupId กับ guest group name
  const guestGroupMap = useMemo(() => {
    const map = {};
    guestGroups.forEach((group) => {
      if (group.id) {
        map[group.id] = group.name || group.groupName || "";
      }
    });
    return map;
  }, [guestGroups]);

  // สร้าง options สำหรับ AppInput select (เพิ่ม "all" option)
  const guestGroupOptions = useMemo(() => {
    const allOption = { id: "all", name: "ทั้งหมด" };
    return [allOption, ...guestGroups];
  }, [guestGroups]);

  // Function สำหรับตรวจสอบว่า guest อยู่ในสถานะเดิม (จาก props guests) หรือไม่
  const isGuestInOriginalState = (guestId, eventTableId) => {
    const originalGuest = guests.find((g) => g.id === guestId);
    if (!originalGuest) return false;

    // ตรวจสอบว่าในสถานะเดิม guest นี้มี eventSeats ที่มี eventTableId ตรงกับ eventTableId หรือไม่
    const wasOriginallyAssigned =
      Array.isArray(originalGuest.eventSeats) &&
      originalGuest.eventSeats.some(
        (seat) => seat.eventTableId === eventTableId
      );

    return wasOriginallyAssigned;
  };

  // Function สำหรับเก็บ guest ที่มีการเปลี่ยนแปลง
  const trackGuestChange = (guest, action, eventTableId) => {
    setChangedGuests((prev) => {
      // ตรวจสอบว่า guest นี้มีการเปลี่ยนแปลงไปแล้วหรือไม่
      const existingIndex = prev.findIndex(
        (item) =>
          item.guestId === guest.id && item.eventTableId === eventTableId
      );

      // ตรวจสอบสถานะเดิมของ guest
      const wasOriginallyAssigned = isGuestInOriginalState(
        guest.id,
        eventTableId
      );
      const currentIsAssigned = isGuestAssignedToTable(guest, eventTableId);

      if (existingIndex !== -1) {
        // ถ้ามีอยู่แล้ว ให้ตรวจสอบว่าเป็นการยกเลิกการเปลี่ยนแปลงหรือไม่
        const existingChange = prev[existingIndex];
        const isOppositeAction =
          (existingChange.action === "add" && action === "remove") ||
          (existingChange.action === "remove" && action === "add");

        if (isOppositeAction) {
          // ถ้าเป็นการยกเลิก (action ตรงข้าม) และ guest กลับไปเป็นสถานะเดิม ให้ลบออกจาก state
          if (wasOriginallyAssigned === currentIsAssigned) {
            return prev.filter((_, index) => index !== existingIndex);
          } else {
            // ถ้ายังไม่ใช่สถานะเดิม ให้อัปเดต action
            const updated = [...prev];
            updated[existingIndex] = {
              ...updated[existingIndex],
              // action: action,
              guest: {
                ...guest,
                assignedStatus: action,
                eventSeats: Array.isArray(guest.eventSeats)
                  ? guest.eventSeats.map((seat) => ({ ...seat }))
                  : [],
              },
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
        } else {
          // ถ้า action เดียวกัน ให้อัปเดตข้อมูล guest
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            guest: {
              ...guest,
              assignedStatus: action,
              eventSeats: Array.isArray(guest.eventSeats)
                ? guest.eventSeats.map((seat) => ({ ...seat }))
                : [],
            },
            updatedAt: new Date().toISOString(),
          };
          return updated;
        }
      } else {
        // ถ้ายังไม่มี ให้ตรวจสอบว่าเป็นการเปลี่ยนแปลงจากสถานะเดิมหรือไม่
        // ถ้า guest อยู่ในสถานะเดิม (ไม่มีการเปลี่ยนแปลง) ไม่ต้องเก็บ
        if (wasOriginallyAssigned === currentIsAssigned) {
          return prev;
        }

        // ถ้ามีการเปลี่ยนแปลง ให้เพิ่มใหม่
        return [
          ...prev,
          {
            guestId: guest.id,
            eventTableId: eventTableId,
            // action: action, // 'add' หรือ 'remove'
            guest: {
              ...guest,
              assignedStatus: action,
              eventSeats: Array.isArray(guest.eventSeats)
                ? guest.eventSeats.map((seat) => ({ ...seat }))
                : [],
            },
            updatedAt: new Date().toISOString(),
          },
        ];
      }
    });
  };

  // Function สำหรับลบ guest จริงๆ (เรียกหลังจาก confirm)
  const handleRemoveGuest = (guestId) => {
    if (!activeTableId) return;

    setLocalGuests((prevGuests) => {
      const guestIndex = prevGuests.findIndex((g) => g.id === guestId);
      if (guestIndex === -1) return prevGuests;

      const guest = prevGuests[guestIndex];
      const isCurrentlyAssigned = isGuestAssignedToTable(guest, activeTableId);

      if (!isCurrentlyAssigned) return prevGuests;

      // ตรวจสอบว่า guest นี้เคยถูก save ไปแล้วหรือไม่ (อยู่ในสถานะเดิม)
      const wasOriginallyAssigned = isGuestInOriginalState(
        guest.id,
        activeTableId
      );

      // ลบ eventSeats ที่มี eventTableId ตรงกับ activeTableId ออก
      const updatedGuests = [...prevGuests];
      const updatedGuest = {
        ...guest,
        eventSeats: Array.isArray(guest.eventSeats)
          ? guest.eventSeats.filter(
              (seat) => seat.eventTableId !== activeTableId
            )
          : [],
      };

      // ถ้า guest นี้เคยถูก save ไปแล้ว (อยู่ในสถานะเดิม) และถูก remove
      // ให้ตั้งค่า assignedStatus เป็น false เพื่อให้แสดงใน filteredGuests
      if (wasOriginallyAssigned) {
        updatedGuest.assignedStatus = false;
      }

      updatedGuests[guestIndex] = updatedGuest;

      // เก็บการเปลี่ยนแปลง
      trackGuestChange(updatedGuest, false, activeTableId);

      return updatedGuests;
    });
  };

  const toggleGuest = (guestId) => {
    if (!activeTableId) return;

    setLocalGuests((prevGuests) => {
      const guestIndex = prevGuests.findIndex((g) => g.id === guestId);
      if (guestIndex === -1) return prevGuests;

      const guest = prevGuests[guestIndex];
      const isCurrentlyAssigned = isGuestAssignedToTable(guest, activeTableId);

      // ถ้ากำลังจะลบ (guest มี eventSeats ที่มี eventTableId ตรงกับ activeTableId)
      if (isCurrentlyAssigned) {
        // แสดง confirm modal
        setConfirmState({
          open: true,
          guestId: guestId,
        });
        return prevGuests; // ไม่ทำอะไรตอนนี้ รอ confirm ก่อน
      } else {
        // ถ้ากำลังจะเพิ่ม (guest ยังไม่มี eventSeats ที่มี eventTableId ตรงกับ activeTableId)
        // ตรวจสอบ capacity ก่อน
        const currentOccupied = prevGuests
          .filter((g) => isGuestAssignedToTable(g, activeTableId))
          .reduce((sum, g) => sum + (Number(g.count) || 0), 0);

        // หา capacity จาก guests ที่มี eventSeats ที่ตรงกับ activeTableId
        const guestWithTable = prevGuests.find((g) =>
          isGuestAssignedToTable(g, activeTableId)
        );
        let currentTableCapacity = capacity;
        if (guestWithTable?.eventSeats) {
          const seat = guestWithTable.eventSeats.find(
            (s) => s.eventTableId === activeTableId
          );
          if (seat?.eventTable?.capacity) {
            currentTableCapacity = seat.eventTable.capacity;
          }
        }

        const guestCount = Number(guest.count) || 0;

        // ตรวจสอบว่าถ้าเพิ่ม guest นี้แล้วจะเกิน capacity หรือไม่
        if (currentOccupied + guestCount > currentTableCapacity) {
          return prevGuests;
        }

        // เพิ่ม eventSeats ที่มี eventTableId ตรงกับ activeTableId
        const updatedGuests = [...prevGuests];
        const newEventSeat = {
          eventTableId: activeTableId,
          eventTable: {
            id: activeTableId,
            capacity: currentTableCapacity,
          },
        };

        const updatedGuest = {
          ...guest,
          eventSeats: Array.isArray(guest.eventSeats)
            ? [...guest.eventSeats, newEventSeat]
            : [newEventSeat],
        };
        updatedGuests[guestIndex] = updatedGuest;

        // เก็บการเปลี่ยนแปลง
        trackGuestChange(updatedGuest, true, activeTableId);

        return updatedGuests;
      }
    });
  };

  const handleUpdate = async () => {
    if (isSaving || changedGuests.length === 0) return;
    setIsSaving(true);
    try {
      const response = await updateSeatBookingBulk(changedGuests);
      if (response.message == "success") {
        if (onRefreshGuestList) {
          await onRefreshGuestList(eventId);
        }
        setAlertState({
          open: true,
          title: "บันทึกการเปลี่ยนแปลงสำเร็จ",
          description: "",
          type: "success",
        });
        resetModalState();
        return;
      } else {
        setAlertState({
          open: true,
          title: response.message || "ไม่สามารถบันทึกการเปลี่ยนแปลงได้",
          description: "",
          type: "error",
        });
        if (onRefreshGuestList) {
          await onRefreshGuestList(eventId);
        }
        resetModalState();
        return;
      }
    } catch (error) {
      setAlertState({
        open: true,
        title: "ไม่สามารถบันทึกการเปลี่ยนแปลงได้",
        description: error?.message || "",
        type: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCloseAlert = () => {
    setAlertState({ ...alertState, open: false });
    onClose();
  };

  const handleConfirmRemove = () => {
    if (confirmState.guestId) {
      handleRemoveGuest(confirmState.guestId);
      setConfirmState({ open: false, guestId: null });
    }
  };

  const handleCloseConfirm = () => {
    setConfirmState({ open: false, guestId: null });
  };

  if (activeTable == null) return null;

  return (
    <ModalOverlay>
      <ModalCard>
        {isSaving && (
          <SavingOverlay>
            <SavingSpinner />
            <SavingText>กำลังบันทึกข้อมูล...</SavingText>
          </SavingOverlay>
        )}
        <ModalHeader>
          <ModalTitle>{`${
            isLongTables ? "ที่นั่ง" : "โต๊ะที่ "
          } ${activeTable}`}</ModalTitle>
        </ModalHeader>

        <StatusBar>
          <StatusRow>
            <StatusText>จองแล้ว: {occupied}</StatusText>
            <StatusText>ว่าง: {available}</StatusText>
            <StatusText>ทั้งหมด: {capacity}</StatusText>
          </StatusRow>
          <ProgressTrack>
            <ProgressFill style={{ width: `${percent}%` }} />
          </ProgressTrack>
        </StatusBar>
        <FilterRow>
          <div
            style={{
              position: "relative",
              width: "100%",
            }}
          >
            <AppInput
              key={`search-${searchInputKey}`}
              type="text"
              name="search"
              placeholder="ค้นหารายชื่อ..."
              value={search}
              onChange={(value) => setSearch(value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSearchInputKey((k) => k + 1);
                }}
                aria-label="ล้างการค้นหา"
                style={{
                  position: "absolute",
                  top: "50%",
                  right: 12,
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  padding: 4,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#9ca3af",
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>
          <AppInput
            type="select"
            name="typeFilter"
            data={guestGroupOptions}
            value={typeFilter}
            onChange={(value) => setTypeFilter(value)}
            placeholder="เลือกประเภท"
          />
        </FilterRow>
        <TabContainer>
          <TabButton
            $active={activeTab === "system"}
            onClick={() => setActiveTab("system")}
          >
            รายชื่อในระบบ
          </TabButton>
          <TabButton
            $active={activeTab === "table"}
            onClick={() => setActiveTab("table")}
          >
            {`
            รายชื่อในโต๊ะนี้
            ${assignedGuests.length > 0 ? `(${assignedGuests.length})` : ""}`}
          </TabButton>
        </TabContainer>
        <ModalGrid>
          {/* Find &amp; Add Guests */}
          <TabContent $active={activeTab === "system"}>
            <ModalColumn>
              <ColumnTitle>รายชื่อในระบบ</ColumnTitle>
              {filteredGuests.length > 0 ? (
                <GuestList>
                  {filteredGuests?.map((guest) => {
                    const selected = isGuestAssignedToTable(
                      guest,
                      activeTableId
                    );
                    const guestCount = Number(guest.count) || 0;
                    const wouldExceedCapacity =
                      tableCapacity && occupied + guestCount > tableCapacity;
                    const disabled =
                      !selected &&
                      (occupied >= tableCapacity || wouldExceedCapacity);

                    return (
                      <GuestItem key={guest.id}>
                        <GuestLeft>
                          <GuestInfo>
                            <div className="d-flex align-items-center gap-2">
                              <GuestName>{`ชื่อ : ${guest.guestName}`}</GuestName>
                              <GuestBadges>
                                {guest.type && (
                                  <GuestTypeBadge data-type={guest.type}>
                                    {guest.type}
                                  </GuestTypeBadge>
                                )}
                                {guest.guestGroupId &&
                                  guestGroupMap[guest.guestGroupId] && (
                                    <GuestGroupBadge>
                                      {guestGroupMap[guest.guestGroupId]}
                                    </GuestGroupBadge>
                                  )}
                              </GuestBadges>
                            </div>
                            {guest.count && (
                              <AssignedGuestCount>
                                จำนวน: {guest.count} คน
                              </AssignedGuestCount>
                            )}
                            {guest.dietaryNotes && (
                              <AssignedGuestNotes>
                                หมายเหตุ:{" "}
                                <TextLimit limit={50}>
                                  {guest.dietaryNotes}
                                </TextLimit>
                              </AssignedGuestNotes>
                            )}
                          </GuestInfo>
                        </GuestLeft>
                        <GuestAddButton
                          type="button"
                          disabled={selected || disabled}
                          onClick={() => {
                            toggleGuest(guest.id);
                            // เมื่อ add แล้วให้สลับไป tab "รายชื่อในโต๊ะนี้" ใน mobile
                            if (window.innerWidth <= 768 && !selected) {
                              setActiveTab("table");
                            }
                          }}
                        >
                          {selected ? "Added" : "Add"}
                        </GuestAddButton>
                      </GuestItem>
                    );
                  })}
                </GuestList>
              ) : (
                <EmptyGuestList>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={48}
                    height={48}
                    viewBox="0 0 640 640"
                  >
                    <path
                      fill="#a8a6a3"
                      d="M136.4 192c0-66.3 53.7-120 120-120s120 53.7 120 120s-53.7 120-120 120s-120-53.7-120-120m-88 354.3c0-98.5 79.8-178.3 178.3-178.3h59.4c98.5 0 178.3 79.8 178.3 178.3c0 16.4-13.3 29.7-29.7 29.7H78.1c-16.4 0-29.7-13.3-29.7-29.7m563.9-358.2c9.4 9.4 9.4 24.6 0 33.9l-33.9 33.9l33.9 33.9c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-33.9-33.9l-33.9 33.9c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l33.9-33.9l-33.9-33.9c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l33.9 33.9l33.9-33.9c9.4-9.4 24.6-9.4 33.9 0"
                    ></path>
                  </svg>
                  ไม่มีรายชื่อผู้ร่วมงาน
                </EmptyGuestList>
              )}
            </ModalColumn>
          </TabContent>
          {/* รายชื่อผู้เข้าร่วมโต๊ะที่ {activeTable} */}
          <TabContent $active={activeTab === "table"}>
            <ModalColumn>
              <ColumnTitle>รายชื่อในโต๊ะนี้</ColumnTitle>

              {assignedGuests.length > 0 ? (
                <AssignedList>
                  {assignedGuests.map((guest) => (
                    <AssignedItem key={guest.id}>
                      <AssignedGuestInfo>
                        <div className="d-flex align-items-center gap-2">
                          <AssignedGuestName>
                            {guest.guestName || "N/A"}
                          </AssignedGuestName>
                          <GuestBadges>
                            {guest.guestGroupId &&
                              guestGroupMap[guest.guestGroupId] && (
                                <GuestTypeBadge data-type={"guest.type"}>
                                  {guestGroupMap[guest.guestGroupId]}
                                </GuestTypeBadge>
                              )}
                          </GuestBadges>
                        </div>
                        {guest.count && (
                          <AssignedGuestCount>
                            จำนวน: {guest.count} คน
                          </AssignedGuestCount>
                        )}
                        {guest.dietaryNotes && (
                          <AssignedGuestNotes>
                            หมายเหตุ:{" "}
                            <TextLimit limit={50}>
                              {guest.dietaryNotes}
                            </TextLimit>
                          </AssignedGuestNotes>
                        )}
                      </AssignedGuestInfo>
                      <RemoveButton
                        type="button"
                        onClick={() => toggleGuest(guest.id)}
                      >
                        <DeleteIcon width={24} height={24} />
                      </RemoveButton>
                    </AssignedItem>
                  ))}
                </AssignedList>
              ) : (
                <EmptyGuestList>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={48}
                    height={48}
                    viewBox="0 0 640 640"
                  >
                    <path
                      fill="#a8a6a3"
                      d="M136.4 192c0-66.3 53.7-120 120-120s120 53.7 120 120s-53.7 120-120 120s-120-53.7-120-120m-88 354.3c0-98.5 79.8-178.3 178.3-178.3h59.4c98.5 0 178.3 79.8 178.3 178.3c0 16.4-13.3 29.7-29.7 29.7H78.1c-16.4 0-29.7-13.3-29.7-29.7m563.9-358.2c9.4 9.4 9.4 24.6 0 33.9l-33.9 33.9l33.9 33.9c9.4 9.4 9.4 24.6 0 33.9s-24.6 9.4-33.9 0l-33.9-33.9l-33.9 33.9c-9.4 9.4-24.6 9.4-33.9 0s-9.4-24.6 0-33.9l33.9-33.9l-33.9-33.9c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l33.9 33.9l33.9-33.9c9.4-9.4 24.6-9.4 33.9 0"
                    ></path>
                  </svg>
                  ไม่มีรายชื่อผู้ร่วมงานที่จองโต๊ะนี้
                </EmptyGuestList>
              )}
            </ModalColumn>
          </TabContent>
        </ModalGrid>

        <ModalFooter>
          <SecondaryButton type="button" onClick={onClose}>
            ยกเลิก
          </SecondaryButton>
          <PrimaryButton
            type="button"
            onClick={handleUpdate}
            disabled={changedGuests.length === 0 || isSaving}
          >
            {isSaving ? "กำลังบันทึก..." : "บันทึก"}
          </PrimaryButton>
        </ModalFooter>
      </ModalCard>
      <AlertComponent
        open={alertState.open}
        onClose={handleCloseAlert}
        title={alertState.title}
        description={alertState.description}
        type={alertState.type}
      />
      <AlertComponent
        open={confirmState.open}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmRemove}
        title="ยืนยันการลบ"
        description="คุณต้องการลบผู้ร่วมงานออกจากโต๊ะนี้หรือไม่?"
        type="confirm"
        confirmButtonLabel="ยืนยัน"
        cancelButtonLabel="ยกเลิก"
      />
    </ModalOverlay>
  );
}

export default TableAssignmentModal;
