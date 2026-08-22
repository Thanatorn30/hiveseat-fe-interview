import { useState, useCallback } from "react";
import { getEventTables, updateEventTableById, getEventTableById } from "@/services/api/module/event-table";
import {
  allGuestListById,
  createGuestList,
  createBulkGuestList,
  updateGuestList,
  deleteGuestList,
} from "@/services/api/module/guestList";
import {
  createSeatBooking,
  allSeatBooking,
  deleteSeatBooking,
  getSeatBookingById,
} from "@/services/api/module/seat-booking";
import { allGuestGroup } from "@/services/api/module/guestGroup";
import { logger } from "@/utils/logger";

/**
 * Custom hook สำหรับจัดการ guest pool และ seat booking
 */
export function useGuestPool(eventId) {
  const [guests, setGuests] = useState([]);
  const [allGuestById, setAllGuestById] = useState([]);
  const [tableOptions, setTableOptions] = useState([]);
  const [editingGuest, setEditingGuest] = useState(null);
  const [guestGroupId, setGuestGroupId] = useState(null);
  const [guestGroups, setGuestGroups] = useState([]);
  const [seatBookingById, setSeatBookingById] = useState(null);
  const [eventTables, setEventTables] = useState([]);
  const [isGuestLoading, setIsGuestLoading] = useState(false);

  // ดึงข้อมูล event tables และเก็บลง state
  const handleFetchEventTables = useCallback(async (eventId = null) => {
    try {
      const response = await getEventTables(eventId);
      if (response) {
        const tablesData = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];
        setEventTables(tablesData);
        return tablesData;
      } else {
        setEventTables([]);
        return [];
      }
    } catch (error) {
      logger.error(error, "Error fetching event tables");
      setEventTables([]);
      return [];
    }
  }, []);

  // ดึงข้อมูล table options
  const handleFetchTableOptions = useCallback(async (fetchEventId = null) => {
    const targetEventId = fetchEventId || eventId;
    try {
      const response = await getEventTables(targetEventId);
      if (response) {
        const tablesData = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];

        const formattedOptions = tablesData
          .map((table) => {
            const capacity = Number(table.capacity || 0);
            const used = Number(table.used || 0);
            const isFull = capacity <= used;

            return {
              id: table.id,
              name: `โต๊ะ ${table.seatName} (${used}/${capacity})`,
              disabled: isFull,
              _seatName: table.seatName,
            };
          })
          .sort((a, b) => {
            const numA = Number(a._seatName) || 0;
            const numB = Number(b._seatName) || 0;
            return numA - numB;
          })
          .map(({ _seatName, ...rest }) => rest);

        setTableOptions(formattedOptions);
      }
    } catch (error) {
      logger.error( error, "Error fetching table options");
      setTableOptions([]);
    }
  }, [eventId]);

  const resolveGuestCount = useCallback((guest = {}) => {
    const rawValue =
      guest?.pax ??
      guest?.count ??
      guest?.eventSeats?.[0]?.pax ??
      guest?.eventSeats?.[0]?.count ??
      null;
    if (rawValue === null || typeof rawValue === "undefined") {
      return null;
    }
    const parsed = Number(rawValue);
    return Number.isNaN(parsed) ? rawValue : parsed;
  }, []);

  const normalizeGuestRecord = useCallback(
    (guest = {}) => {
      const normalizedCount = resolveGuestCount(guest);
      return {
        ...guest,
        count: normalizedCount,
        pax:
          guest?.pax ??
          (typeof normalizedCount === "number" ? normalizedCount : guest?.pax),
      };
    },
    [resolveGuestCount]
  );

  // ดึงข้อมูล guest list
  const handleFetchGuestList = useCallback(async (eventId) => {
    if (!eventId) {
      setIsGuestLoading(false);
      return;
    }
    setIsGuestLoading(true);
    try {
      const response = await allGuestListById(eventId);
      if (response) {
        const guestsData = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [];
        const normalizedGuests = guestsData.map(normalizeGuestRecord);
        setAllGuestById(normalizedGuests);
        setGuests(normalizedGuests); // Set guests state ด้วย
      } else {
        setAllGuestById([]);
        setGuests([]);
      }
    } catch (error) {
      logger.error( error, "Error fetching guest list");
      setAllGuestById([]);
      setGuests([]);
    } finally {
      setIsGuestLoading(false);
    }
  }, [normalizeGuestRecord]);

  // Alias สำหรับ handleFetchGuestList ที่รับ eventId
  const handleFetchGuestListById = useCallback(async (eventId) => {
    return handleFetchGuestList(eventId);
  }, [handleFetchGuestList]);

  // ดึงข้อมูล guest group
  const handleFetchGuestGroup = useCallback(async (eventId) => {
    try {
      const response = await allGuestGroup(eventId);
      if (response.data) {
        const guestGroupData = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response)
          ? response
          : [response.data];
        
        setGuestGroups(guestGroupData);
        
        // เก็บ id ของ guest group แรก (ถ้ามี)
        if (guestGroupData.length > 0 && guestGroupData[0]?.id) {
          setGuestGroupId(guestGroupData[0].id);
        }
      } else {
        setGuestGroups([]);
      }
    } catch (error) {
      logger.error( error, "Error fetching guest group");
      setGuestGroups([]);
    }
  }, [eventId]);

  // ดึงข้อมูล seat booking by id
  const handleFetchSeatById = useCallback(async (eventId) => {
    try {
      const response = await getSeatBookingById(eventId);
      if (response) {
        const seatBookingData = response.data
        setSeatBookingById(seatBookingData);
        return seatBookingData;
      } else {
        setSeatBookingById(null);
        return null;
      }
    } catch (error) {
      logger.error( error, "Error fetching seat booking by id");
      setSeatBookingById(null);
      return null;
    }
  }, []);

  // Helper: ลด used ของ event-table
  const decreaseEventTableUsed = useCallback(async (eventTableId, count) => {
    try {
      const tableResponse = await getEventTableById(eventTableId);
      const tableData = Array.isArray(tableResponse?.data)
        ? tableResponse.data[0] || tableResponse.data
        : tableResponse?.data || tableResponse;

      if (tableData) {
        const currentUsed = Number(tableData.used || 0);
        const newUsed = Math.max(0, currentUsed - Number(count));

        const updateResponse = await updateEventTableById(eventTableId, {
          used: Number(newUsed),
        });

        if (updateResponse && updateResponse.message === "success") {
          handleFetchTableOptions();
        }
      }
    } catch (error) {
      logger.error( error, "Error decreasing event table used:");
    }
  }, [handleFetchTableOptions]);

  // สร้าง seat booking
  const handleCreateSeatBooking = useCallback(async (payload) => {
    const { eventTableId, count = 1 } = payload;

    // ดึงข้อมูล seat bookings ทั้งหมดที่ใช้ eventTableId นี้
    let existingSeatBookings = [];
    try {
      const seatBookingsResponse = await allSeatBooking(eventId);
      const seatBookingsData = Array.isArray(seatBookingsResponse?.data)
        ? seatBookingsResponse.data
        : Array.isArray(seatBookingsResponse)
        ? seatBookingsResponse
        : [];

      existingSeatBookings = seatBookingsData.filter(
        (booking) => booking.eventTableId === eventTableId
      );
    } catch (error) {
      logger.error( error, "Error fetching seat bookings:");
      throw new Error("ไม่สามารถตรวจสอบข้อมูลการจองที่นั่งได้");
    }

    // ดึงข้อมูล event-tables เพื่อดู capacity และ used
    let eventTable = null;
    try {
      const tablesResponse = await getEventTables(eventId);
      const tablesData = Array.isArray(tablesResponse?.data)
        ? tablesResponse.data
        : Array.isArray(tablesResponse)
        ? tablesResponse
        : [];

      eventTable = tablesData.find((table) => table.id === eventTableId);

      if (!eventTable) {
        throw new Error("ไม่พบข้อมูลโต๊ะ");
      }
    } catch (error) {
      logger.error( error, "Error fetching event tables:");
      throw new Error("ไม่สามารถตรวจสอบข้อมูลโต๊ะได้");
    }

    const capacity = eventTable.capacity || 0;
    const currentUsed = eventTable.used || 0;
    const currentBookingsCount = existingSeatBookings.length;
    const totalAfterBooking = currentBookingsCount + count;

    // ตรวจสอบว่า capacity เพียงพอหรือไม่
    if (totalAfterBooking > capacity) {
      throw new Error(
        `จำนวนผู้ร่วมงานพร้อมผู้ติดตามรวม ${totalAfterBooking} คน เกินความจุ ${capacity} คนต่อ`
      );
    }

    // ตรวจสอบว่าส่วนต่างระหว่าง capacity กับ used เพียงพอหรือไม่
    const availableSeats = capacity - currentUsed;
    if (count > availableSeats) {
      throw new Error(
        `ไม่สามารถจองได้ จำนวนที่นั่งที่ต้องการ (${count}) เกินที่นั่งว่าง (${availableSeats})`
      );
    }

    // สร้าง seat booking
    const response = await createSeatBooking(payload);
    const createdSeatBookingId =
      response?.data?.id ||
      response?.data?.eventSeatId ||
      response?.data?.seatBookingId ||
      null;
    if (response && response.message) {
      // อัปเดตค่า used ของ event-table
      try {
        const newUsed = Number(currentUsed) + Number(count);
        const updateResponse = await updateEventTableById(eventTableId, {
          used: Number(newUsed),
        });
        if (updateResponse && updateResponse.message === "success") {
          handleFetchTableOptions();
          return {
            seatBooking: response,
            tableUpdate: updateResponse,
          };
        }
        throw new Error(
          updateResponse?.message || "ไม่สามารถอัปเดตข้อมูลโต๊ะได้"
        );
      } catch (updateError) {
        logger.error( updateError, "Error updating event table used:");
        if (createdSeatBookingId) {
          try {
            await deleteSeatBooking(createdSeatBookingId);
          } catch (cleanupError) {
            logger.error( cleanupError, "Error cleaning up seat booking:");
          }
        }
        const backendMessage =
          updateError?.response?.data?.message ||
          updateError.message ||
          "ไม่สามารถอัปเดตข้อมูลโต๊ะได้";
        const enhancedError = new Error(backendMessage);
        enhancedError.response = updateError?.response;
        enhancedError.backendMessage = backendMessage;
        throw enhancedError;
      }
    }
      throw new Error("ไม่สามารถสร้างการจองที่นั่งได้");
  }, [eventId, handleFetchTableOptions]);

  // สร้าง guest
  const handleAddGuest = useCallback(async (payload) => {
    try {
      // ถ้ามี tableNo ให้สร้าง guest โดยไม่ set assignedStatus: true ก่อน
      // จะ set assignedStatus: true หลังจาก create seat booking สำเร็จแล้ว
      const createPayload = { ...payload };
      if (
        typeof createPayload.count !== "undefined" &&
        createPayload.count !== null &&
        createPayload.count !== ""
      ) {
        createPayload.pax = createPayload.count;
      } else if (
        typeof createPayload.pax !== "undefined" &&
        createPayload.pax !== null &&
        createPayload.pax !== ""
      ) {
        createPayload.count = createPayload.pax;
      }
      if (createPayload.tableNo) {
        createPayload.assignedStatus = false; // ตั้งเป็น false ก่อน แล้วจะเปลี่ยนเป็น true หลัง create seat booking สำเร็จ
      }

      const response = await createGuestList(createPayload);
      if (response.message === "success") {
        const guestId = response.data.id;
        // ถ้ามี tableNo ให้สร้าง seat booking
        let seatBookingResult = null;
        if (payload.tableNo) {
          try {
            const seatBookingPayload = {
              guestListId: guestId,
              eventTableId: payload.tableNo,
              count: payload.count || 1,
              eventId: eventId,
            };
            seatBookingResult = await handleCreateSeatBooking(
              seatBookingPayload
            );
            // ถ้า create seat booking สำเร็จ ให้ update assignedStatus เป็น true
            try {
              await updateGuestList({
                id: guestId,
                assignedStatus: true,
              });
            } catch (updateError) {
              logger.error( updateError, "Error updating assignedStatus:");
            }
          } catch (seatBookingError) {
            // ถ้าไม่สามารถ create seat booking ได้ ให้ update assignedStatus เป็น false (คงไว้เป็น false แล้ว)
            try {
              await updateGuestList({
                id: guestId,
                assignedStatus: false,
                tableNo: "",
                seatNumber: "",
              });
            } catch (updateError) {
              logger.error( updateError, "Error updating assignedStatus:");
            }
            const backendMessage =
              seatBookingError?.response?.data?.message ||
              seatBookingError?.backendMessage ||
              seatBookingError?.message ||
              "ไม่สามารถจองที่นั่งได้";
            await handleFetchGuestList(eventId);
            await handleFetchEventTables(eventId);
            await handleFetchTableOptions(eventId);
            return {
              success: false,
              error: backendMessage,
              capacityError: backendMessage,
            };
          }
        }

        await handleFetchGuestList(eventId);
        await handleFetchEventTables(eventId);
        return { success: true, tableUpdate: seatBookingResult?.tableUpdate };
      } else {
        return { success: false, error: "ชื่อแขกซ้ำกัน" };
      }
    } catch (error) {
      logger.error( error, "Error adding guest");
      return { success: false, error: "ไม่สามารถเพิ่มแขกได้ กรุณาลองใหม่อีกครั้ง" };
    }
  }, [handleCreateSeatBooking, handleFetchGuestList, handleFetchEventTables, handleFetchTableOptions, eventId]);

  // อัปเดต guest
  const handleUpdateGuest = useCallback(async (payload) => {
    try {
      const oldTableNo =
        editingGuest?.eventSeats?.[0]?.eventTableId || editingGuest?.tableNo || editingGuest?.seatNumber || "";
      const newTableNo = payload.tableNo || "";
      const oldCount = Number(editingGuest?.count || editingGuest?.pax || 1);
      const newCount = Number(payload.count || 1);
      const guestId = payload.id;

      // ถ้ามี tableNo ใหม่ ให้ไม่ set assignedStatus: true ก่อน
      // จะ set assignedStatus: true หลังจาก create seat booking สำเร็จแล้ว
      const updatePayload = { ...payload };
      if (
        typeof updatePayload.count !== "undefined" &&
        updatePayload.count !== null &&
        updatePayload.count !== ""
      ) {
        updatePayload.pax = updatePayload.count;
      } else if (
        typeof updatePayload.pax !== "undefined" &&
        updatePayload.pax !== null &&
        updatePayload.pax !== ""
      ) {
        updatePayload.count = updatePayload.pax;
      }
      if (newTableNo && (!oldTableNo || oldTableNo !== newTableNo)) {
        updatePayload.assignedStatus = false; // ตั้งเป็น false ก่อน แล้วจะเปลี่ยนเป็น true หลัง create seat booking สำเร็จ
      }

      // Update guest first
      const response = await updateGuestList(updatePayload);
      if (response && response.message === "success") {
        const resolvedCount =
          updatePayload.count ??
          updatePayload.pax ??
          editingGuest?.count ??
          editingGuest?.pax ??
          null;
        // หา seat booking เดิมที่เชื่อมกับ guest นี้
        let existingSeatBooking = null;
        try {
          const seatBookingsResponse = await allSeatBooking(eventId);
          const seatBookingsData = Array.isArray(seatBookingsResponse?.data)
            ? seatBookingsResponse.data
            : Array.isArray(seatBookingsResponse)
            ? seatBookingsResponse
            : [];

          existingSeatBooking = seatBookingsData.find(
            (booking) => booking.guestListId === guestId
          );
        } catch (error) {
          logger.error( error, "Error fetching seat bookings:");
        }

        // กรณีที่ tableNo เปลี่ยนแปลง
        if (oldTableNo !== newTableNo) {
          // ลบ seat booking เก่า (ถ้ามี) และลด used ของโต๊ะเดิม
          if (existingSeatBooking) {
            try {
              const oldEventTableId =
                existingSeatBooking.eventTableId || oldTableNo;
              await deleteSeatBooking(existingSeatBooking.id);
              await decreaseEventTableUsed(oldEventTableId, oldCount);
            } catch (error) {
              logger.error( error, "Error deleting old seat booking:");
            }
          } else if (oldTableNo) {
            try {
              await decreaseEventTableUsed(oldTableNo, oldCount);
            } catch (error) {
              logger.error( error, "Error decreasing event table used:");
            }
          }

          // สร้าง seat booking ใหม่ (ถ้ามี tableNo ใหม่)
          if (newTableNo) {
            try {
              const seatBookingPayload = {
                guestListId: guestId,
                eventTableId: newTableNo,
                count: newCount,
                eventId: eventId,
              };
              await handleCreateSeatBooking(seatBookingPayload);
              // ถ้า create seat booking สำเร็จ ให้ update assignedStatus เป็น true
              try {
                await updateGuestList({
                  id: guestId,
                  assignedStatus: true,
                });
              } catch (updateError) {
                logger.error( updateError, "Error updating assignedStatus:");
              }
            } catch (seatBookingError) {
              logger.error( seatBookingError, "Error creating new seat booking:");
              // ถ้าไม่สามารถ create seat booking ได้ ให้ update assignedStatus เป็น false
              try {
                await updateGuestList({
                  id: guestId,
                  assignedStatus: false,
                  tableNo: "",
                  seatNumber: "",
                });
              } catch (updateError) {
                logger.error( updateError, "Error updating assignedStatus:");
              }
              const backendMessage =
                seatBookingError?.response?.data?.message ||
                seatBookingError?.backendMessage ||
                seatBookingError?.message ||
                "ไม่สามารถจองที่นั่งได้";
              await handleFetchGuestList(eventId);
              await handleFetchEventTables(eventId);
              await handleFetchTableOptions(eventId);
              return {
                success: false,
                error: backendMessage,
                capacityError: backendMessage,
              };
            }
          }
        } else if (oldTableNo && oldTableNo === newTableNo) {
          // กรณี tableNo เดิม แต่ count เปลี่ยน
          if (oldCount !== newCount) {
            try {
              const tableResponse = await getEventTableById(newTableNo);
              const tableData = Array.isArray(tableResponse?.data)
                ? tableResponse.data[0] || tableResponse.data
                : tableResponse?.data || tableResponse;

              if (tableData) {
                const currentUsed = Number(tableData.used || 0);
                const countDiff = newCount - oldCount;
                const newUsed = Math.max(0, currentUsed + countDiff);

                const updateResponse = await updateEventTableById(newTableNo, {
                  used: Number(newUsed),
                });

                if (updateResponse && updateResponse.message === "success") {
                  handleFetchTableOptions();
                } else {
                  await handleFetchTableOptions(eventId);
                  throw new Error(
                    updateResponse?.message || "ไม่สามารถอัปเดตข้อมูลโต๊ะได้"
                  );
                }
              }
            } catch (error) {
              const backendMessage =
                error?.response?.data?.message ||
                error?.backendMessage ||
                error?.message ||
                "ไม่สามารถอัปเดตข้อมูลโต๊ะได้";
              if (existingSeatBooking) {
                try {
                  await deleteSeatBooking(existingSeatBooking.id);
                } catch (cleanupError) {
                  logger.error( cleanupError, "Error removing seat booking:");
                }
              }
              if (newTableNo) {
                try {
                  await decreaseEventTableUsed(newTableNo, oldCount);
                } catch (decreaseError) {
                  logger.error( decreaseError, "Error returning table capacity:");
                }
              }
              try {
                await updateGuestList({
                  id: guestId,
                  assignedStatus: false,
                  tableNo: "",
                  seatNumber: "",
                });
              } catch (cleanupGuestError) {
                logger.error( cleanupGuestError, "Error clearing guest table info:");
              }
              await handleFetchGuestList(eventId);
              await handleFetchEventTables(eventId);
              await handleFetchTableOptions(eventId);
              return {
                success: false,
                error: backendMessage,
                capacityError: backendMessage,
              };
            }
          }
        } else if (!oldTableNo && newTableNo) {
          // กรณีที่เดิมไม่มี tableNo แต่เพิ่ม tableNo ใหม่
          try {
            const seatBookingPayload = {
              guestListId: guestId,
              eventTableId: newTableNo,
              count: newCount,
              eventId: eventId,
            };
            await handleCreateSeatBooking(seatBookingPayload);
            // ถ้า create seat booking สำเร็จ ให้ update assignedStatus เป็น true
            try {
              await updateGuestList({
                id: guestId,
                assignedStatus: true,
              });
            } catch (updateError) {
              logger.error( updateError, "Error updating assignedStatus:");
            }
          } catch (seatBookingError) {
            logger.error( seatBookingError, "Error creating new seat booking:");
            // ถ้าไม่สามารถ create seat booking ได้ ให้ update assignedStatus เป็น false
            try {
              await updateGuestList({
                id: guestId,
                assignedStatus: false,
                tableNo: "",
                seatNumber: "",
              });
            } catch (updateError) {
              logger.error( updateError, "Error updating assignedStatus:");
            }
            const backendMessage =
              seatBookingError?.response?.data?.message ||
              seatBookingError?.backendMessage ||
              seatBookingError?.message ||
              "ไม่สามารถจองที่นั่งได้";
            await handleFetchGuestList(eventId);
            await handleFetchEventTables(eventId);
            await handleFetchTableOptions(eventId);
            return {
              success: false,
              error: backendMessage,
              capacityError: backendMessage,
            };
          }
        } else if (oldTableNo && !newTableNo) {
          // กรณีที่เดิมมี tableNo แต่ลบ tableNo ออก
          if (existingSeatBooking) {
            try {
              const oldEventTableId =
                existingSeatBooking.eventTableId || oldTableNo;
              await deleteSeatBooking(existingSeatBooking.id);
              await decreaseEventTableUsed(oldEventTableId, oldCount);
            } catch (error) {
              logger.error( error, "Error deleting seat booking:");
            }
          } else if (oldTableNo) {
            try {
              await decreaseEventTableUsed(oldTableNo, oldCount);
            } catch (error) {
              logger.error( error, "Error decreasing event table used:");
            }
          }
        }

        await handleFetchGuestList(eventId);
        await handleFetchEventTables(eventId);
        await handleFetchTableOptions(eventId);
        return { success: true };
      } else {
        return { success: false, error: "ไม่สามารถอัปเดตได้ ชื่อบุคคลนี้ถูกใช้งานแล้ว" };
      }
    } catch (error) {
      logger.error( error, "Error updating guest");
      return { success: false, error: "ไม่สามารถอัปเดตแขกได้ กรุณาลองใหม่อีกครั้ง" };
    }
  }, [editingGuest, handleCreateSeatBooking, decreaseEventTableUsed, handleFetchTableOptions, handleFetchEventTables, handleFetchGuestList, eventId]);

  // ลบ guest
  const handleDeleteGuest = useCallback(async (id) => {
    try {
      const guestToDelete = guests.find((g) => g.id === id);
      const guestTableNo =
        guestToDelete?.eventSeats?.[0]?.eventTableId ||
        guestToDelete?.tableNo ||
        guestToDelete?.seatNumber ||
        "";
      const guestCount = Number(
        guestToDelete?.count || guestToDelete?.pax || 1
      );

      // หา seat booking ที่เชื่อมกับ guest นี้
      let existingSeatBooking = null;
      if (guestTableNo) {
        try {
          const seatBookingsResponse = await allSeatBooking(eventId);
          const seatBookingsData = Array.isArray(seatBookingsResponse?.data)
            ? seatBookingsResponse.data
            : Array.isArray(seatBookingsResponse)
            ? seatBookingsResponse
            : [];

          existingSeatBooking = seatBookingsData.find(
            (booking) => booking.guestListId === id
          );
        } catch (error) {
          logger.error( error, "Error fetching seat bookings:");
        }
      }

      // ถ้ามี seat booking ให้ลบและหัก used ของโต๊ะ
      if (existingSeatBooking && guestTableNo) {
        try {
          const tableResponse = await getEventTableById(guestTableNo);
          const tableData = Array.isArray(tableResponse?.data)
            ? tableResponse.data[0] || tableResponse.data
            : tableResponse?.data || tableResponse;

          if (tableData) {
            const currentUsed = Number(tableData.used || 0);
            const newUsed = Math.max(0, currentUsed - guestCount);

            const responseUpdateEventTable = await updateEventTableById(
              guestTableNo,
              {
                used: Number(newUsed),
              }
            );

            if (
              responseUpdateEventTable &&
              responseUpdateEventTable.message === "success"
            ) {
              await deleteSeatBooking(existingSeatBooking.id);
              await handleFetchTableOptions();
            } else {
              alert("ไม่สามารถอัปเดตข้อมูลโต๊ะได้");
              return { success: false, error: "ไม่สามารถอัปเดตข้อมูลโต๊ะได้" };
            }
          }
        } catch (error) {
          logger.error( error, "Error updating event table or deleting seat booking:");
          alert("เกิดข้อผิดพลาดในการอัปเดตข้อมูลโต๊ะหรือลบการจองที่นั่ง");
          return { success: false, error: "เกิดข้อผิดพลาดในการอัปเดตข้อมูลโต๊ะหรือลบการจองที่นั่ง" };
        }
      }

      // ลบ guest
      const response = await deleteGuestList(id);
      if (response && response.message === "success") {
        await handleFetchGuestList();
        return { success: true };
      } else {
        return { success: false, error: "ไม่สามารถลบแขกได้" };
      }
    } catch (error) {
      logger.error( error, "Error deleting guest");
      return { success: false, error: "ไม่สามารถลบแขกได้ กรุณาลองใหม่อีกครั้ง" };
    }
  }, [eventId, guests, handleFetchTableOptions, handleFetchGuestList]);

  // Import excel with batch processing
  const handleImportExcel = useCallback(async (rows, options = {}) => {
    if (!eventId) {
      return { success: false, error: "ไม่พบ Event ID กรุณาลองใหม่อีกครั้ง" };
    }

    if (!rows || rows.length === 0) {
      return { success: false, error: "ไม่มีข้อมูลที่จะ import" };
    }

    const {
      batchSize = 50, // จำนวน items ต่อ batch
      delayBetweenBatches = 100, // delay ระหว่าง batch (ms)
      onProgress = null, // callback สำหรับ progress tracking
    } = options;

    try {
      // Validate และเตรียม payloads
      const payloads = rows.map((row, index) => {
        const payload = {
          guestName: row.guestName || "",
          count: Number(row.count) || 1,
          tableNo: row.tableNo || "",
          checkInStatus: "pending",
          assignedStatus: row.tableNo ? true : false,
          dietaryNotes: row.dietaryNotes || "",
          importedFromExcel: true,
          eventId: eventId,
          guestGroupId: row.guestGroupId || null,
        };
        return { payload, index, row };
      });

      // แบ่งเป็น batches
      const batches = [];
      for (let i = 0; i < payloads.length; i += batchSize) {
        batches.push(payloads.slice(i, i + batchSize));
      }

      const results = [];
      const errors = [];

      // เรียก onProgress ครั้งแรกเมื่อเริ่ม import
      if (onProgress) {
        onProgress({
          processed: 0,
          total: payloads.length,
          currentBatch: 0,
          totalBatches: batches.length,
          successCount: 0,
          failCount: 0,
        });
      }

      // Process แต่ละ batch
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        const batchPayload = batch.map(({ payload }) => payload);

        try {
          // ยิง API แบบ bulk ต่อ 1 batch
          const batchResponse = await createBulkGuestList(batchPayload);
          const batchData = Array.isArray(batchResponse?.data) ? batchResponse.data : [];

          batch.forEach(({ index, row }, localIndex) => {
            const itemResult = batchData[localIndex];
            if (itemResult?.success) {
              results.push({ index, row, response: itemResult });
              return;
            }

            errors.push({
              index,
              row,
              error: itemResult?.error || "เกิดข้อผิดพลาด",
            });
          });
        } catch (error) {
          // ถ้า request batch ล้มเหลว ให้ mark fail ทั้ง batch
          const errorMessage =
            error?.message || error?.response?.data?.message || "เกิดข้อผิดพลาด";

          batch.forEach(({ index, row }) => {
            errors.push({ index, row, error: errorMessage });
          });
        }

        // Update progress - ใช้จำนวนที่ประมวลผลจริงๆ (success + fail)
        if (onProgress) {
          const actualProcessed = results.length + errors.length;
          onProgress({
            processed: actualProcessed,
            total: payloads.length,
            currentBatch: batchIndex + 1,
            totalBatches: batches.length,
            successCount: results.length,
            failCount: errors.length,
          });
        }

        // Delay ระหว่าง batches (ยกเว้น batch สุดท้าย)
        if (batchIndex < batches.length - 1 && delayBetweenBatches > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayBetweenBatches));
        }
      }

      const successCount = results.length;
      const failCount = errors.length;

      // Refresh guest list ถ้ามี success อย่างน้อย 1 รายการ
      if (successCount > 0) {
        await handleFetchGuestList();
      }

      return {
        success: successCount > 0,
        successCount,
        failCount,
        total: payloads.length,
        errors: errors.length > 0 ? errors : undefined, // ส่ง errors เฉพาะเมื่อมี
        results: results.length > 0 ? results : undefined,
      };
    } catch (error) {
      logger.error( error, "Error importing excel");
      return { 
        success: false, 
        error: error?.message || "เกิดข้อผิดพลาดในการ import ข้อมูล",
        successCount: 0,
        failCount: rows.length,
        total: rows.length,
      };
    }
  }, [eventId, handleFetchGuestList]);

  // Bulk update guests with batch processing
  const handleBulkUpdateGuests = useCallback(async (updates, options = {}) => {
    if (!eventId) {
      return { success: false, error: "ไม่พบ Event ID กรุณาลองใหม่อีกครั้ง" };
    }

    if (!updates || updates.length === 0) {
      return { success: false, error: "ไม่มีข้อมูลที่จะ update" };
    }

    const {
      batchSize = 30, // จำนวน items ต่อ batch
      delayBetweenBatches = 100, // delay ระหว่าง batch (ms)
      onProgress = null, // callback สำหรับ progress tracking
    } = options;

    try {
      // Validate และเตรียม payloads
      const payloads = updates.map((update, index) => {
        const payload = { ...update };
        
        // Normalize count/pax
        if (
          typeof payload.count !== "undefined" &&
          payload.count !== null &&
          payload.count !== ""
        ) {
          payload.pax = payload.count;
        } else if (
          typeof payload.pax !== "undefined" &&
          payload.pax !== null &&
          payload.pax !== ""
        ) {
          payload.count = payload.pax;
        }

        return { payload, index, originalUpdate: update };
      });

      // แบ่งเป็น batches
      const batches = [];
      for (let i = 0; i < payloads.length; i += batchSize) {
        batches.push(payloads.slice(i, i + batchSize));
      }

      const results = [];
      const errors = [];
      let processedCount = 0;

      // Process แต่ละ batch
      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        
        // สร้าง promises สำหรับ batch นี้
        const batchPromises = batch.map(({ payload, index, originalUpdate }) => {
          return updateGuestList(payload)
            .then((response) => ({
              success: response?.message === "success",
              index,
              originalUpdate,
              response,
              error: null,
            }))
            .catch((error) => ({
              success: false,
              index,
              originalUpdate,
              response: null,
              error: error?.message || error?.response?.data?.message || "เกิดข้อผิดพลาด",
            }));
        });

        // รอให้ batch นี้เสร็จ
        const batchResults = await Promise.allSettled(batchPromises);
        
        // ประมวลผลผลลัพธ์
        batchResults.forEach((result) => {
          if (result.status === "fulfilled") {
            const { success, index, originalUpdate, response, error } = result.value;
            if (success) {
              results.push({ index, originalUpdate, response });
            } else {
              errors.push({ index, originalUpdate, error });
            }
          } else {
            // กรณีที่ promise reject โดยตรง
            const originalValue = result.reason?.value || result.reason;
            if (originalValue) {
              const { index, originalUpdate, error } = originalValue;
              errors.push({ index, originalUpdate, error: error || "เกิดข้อผิดพลาด" });
            }
          }
          processedCount++;
        });

        // Update progress - ใช้จำนวนที่ประมวลผลจริงๆ (success + fail)
        if (onProgress) {
          const actualProcessed = results.length + errors.length;
          onProgress({
            processed: actualProcessed,
            total: payloads.length,
            currentBatch: batchIndex + 1,
            totalBatches: batches.length,
            successCount: results.length,
            failCount: errors.length,
          });
        }

        // Delay ระหว่าง batches (ยกเว้น batch สุดท้าย)
        if (batchIndex < batches.length - 1 && delayBetweenBatches > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayBetweenBatches));
        }
      }

      const successCount = results.length;
      const failCount = errors.length;

      // Refresh guest list ถ้ามี success อย่างน้อย 1 รายการ
      if (successCount > 0) {
        await handleFetchGuestList();
        await handleFetchEventTables(eventId);
        await handleFetchTableOptions(eventId);
      }

      return {
        success: successCount > 0,
        successCount,
        failCount,
        total: payloads.length,
        errors: errors.length > 0 ? errors : undefined, // ส่ง errors เฉพาะเมื่อมี
        results: results.length > 0 ? results : undefined,
      };
    } catch (error) {
      logger.error( error, "Error bulk updating guests");
      return { 
        success: false, 
        error: error?.message || "เกิดข้อผิดพลาดในการ update ข้อมูล",
        successCount: 0,
        failCount: updates.length,
        total: updates.length,
      };
    }
  }, [eventId, handleFetchGuestList, handleFetchEventTables, handleFetchTableOptions]);

  return {
    // State
    guests,
    tableOptions,
    editingGuest,
    setEditingGuest,
    guestGroupId,
    guestGroups,
    seatBookingById,
    eventTables,
    isGuestLoading,

    // Methods
    handleFetchTableOptions,
    handleFetchEventTables,
    handleFetchGuestList,
    handleFetchGuestListById,
    handleFetchGuestGroup,
    handleFetchSeatById,
    handleAddGuest,
    handleUpdateGuest,
    handleBulkUpdateGuests,
    handleDeleteGuest,
    handleImportExcel,
  };
}

