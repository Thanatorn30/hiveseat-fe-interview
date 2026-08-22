import { get, post, put, del } from "../config";

/**
 * ดึง Stage ทั้งหมดของ event
 * GET /api/event-stages/all/:eventId
 */
export async function getEventStages(eventId) {
  const response = await get({
    url: `/api/event-stages/all/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Stage ได้");
}

/**
 * ดึง Stage ตาม id
 * GET /api/event-stages/:id
 */
export async function getEventStageById(id) {
  const response = await get({
    url: `/api/event-stages/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Stage ได้");
}

/**
 * สร้าง Stage ใหม่
 * POST /api/event-stages
 * @param {Object} payload - { eventId, positionX?, positionY?, width?, height?, sortOrder? }
 */
export async function createEventStage(payload) {
  const response = await post({
    url: "/api/event-stages",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("สร้าง Stage ไม่สำเร็จ");
}

/**
 * อัปเดต Stage
 * PUT /api/event-stages/:id
 * @param {string} id - stage id
 * @param {Object} payload - { positionX?, positionY?, width?, height?, sortOrder? }
 */
export async function updateEventStage(id, payload) {
  const response = await put({
    url: `/api/event-stages/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัปเดต Stage ไม่สำเร็จ");
}

/**
 * ลบ Stage
 * DELETE /api/event-stages/:id
 */
export async function deleteEventStage(id) {
  const response = await del({
    url: `/api/event-stages/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ลบ Stage ไม่สำเร็จ");
}
