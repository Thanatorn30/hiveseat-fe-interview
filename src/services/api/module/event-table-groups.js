import { get, post, put, del } from "../config";

/**
 * ดึงกลุ่มโต๊ะทั้งหมดของ event
 * GET /api/event-table-groups/all/:eventId
 */
export async function getEventTableGroupsAll(eventId) {
  const response = await get({
    url: `/api/event-table-groups/all/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลกลุ่มโต๊ะได้");
}

/**
 * ดึงกลุ่มโต๊ะตาม id (พร้อม eventTables)
 * GET /api/event-table-groups/:id
 */
export async function getEventTableGroupById(id) {
  const response = await get({
    url: `/api/event-table-groups/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลกลุ่มโต๊ะได้");
}

/**
 * สร้างกลุ่มโต๊ะ (และสร้าง event_table หลายตัวตาม guestTotal/capacity)
 * POST /api/event-table-groups
 * @param {Object} payload - { eventId, groupName?, tableType?, guestTotal, capacity, seatPerColumn?, rowBreak?, positionX?, positionY?, sortOrder?, startSeatNumber? }
 * @param {string} payload.tableType - "long" | "round" | "long-horizontal" (long-horizontal ใช้โครงสร้างเดียวกับ long: eventTables, tablesGrouped)
 * startSeatNumber: เลขที่นั่งเริ่มต้น (ตัวเลข) — ถ้าส่งมา Backend ใช้เป็นเลขแรกของกลุ่ม และนับต่อ; ถ้าไม่ส่ง Backend อาจใช้ 1 หรือคำนวณเอง
 */
export async function createEventTableGroup(payload) {
  const response = await post({
    url: "/api/event-table-groups",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("สร้างกลุ่มโต๊ะไม่สำเร็จ");
}

/**
 * อัปเดตกลุ่มโต๊ะ (รวม positionX, positionY หลังลากวาง)
 * PUT /api/event-table-groups/:id
 * @param {string} id - group id
 * @param {Object} payload - { positionX?, positionY?, tableType?, guestTotal?, capacity?, seatPerColumn?, rowBreak?, sortOrder? }
 */
export async function updateEventTableGroup(id, payload) {
  const response = await put({
    url: `/api/event-table-groups/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัปเดตกลุ่มโต๊ะไม่สำเร็จ");
}

/**
 * ลบกลุ่มและทุกโต๊ะในกลุ่ม
 * DELETE /api/event-table-groups/:id
 */
export async function deleteEventTableGroup(id) {
  const response = await del({
    url: `/api/event-table-groups/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ลบกลุ่มโต๊ะไม่สำเร็จ");
}


export async function updateBulkTableGroup(payload) {
  const response = await put({
    url: `/api/event-table-groups/bulk`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัพเดตกลุ่มโต๊ะไม่สำเร็จ");
}
