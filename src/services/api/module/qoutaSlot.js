import { get, post, put, del } from "../config";

export async function getQoutaSlots(params = {}) {
  const response = await get({
    url: "/api/qouta-slots",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลโควตาได้");
}

export async function getQoutaSlotById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสโควตา");
  }

  const response = await get({
    url: `/api/qouta-slots/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบข้อมูลโควตา");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลโควตาได้");
}

export async function createQoutaSlot(payload) {
  const response = await post({
    url: "/api/qouta-slots",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้างโควตาได้");
}

export async function updateQoutaSlot(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสโควตา");
  }

  const response = await put({
    url: `/api/qouta-slots/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตโควตาได้");
}

export async function deleteQoutaSlot(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสโควตา");
  }

  const response = await del({
    url: `/api/qouta-slots/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบข้อมูลโควตา");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบโควตาได้");
}

export const getQuotaSlots = getQoutaSlots;
export const getQuotaSlotById = getQoutaSlotById;
export const createQuotaSlot = createQoutaSlot;
export const updateQuotaSlot = updateQoutaSlot;
export const deleteQuotaSlot = deleteQoutaSlot;

