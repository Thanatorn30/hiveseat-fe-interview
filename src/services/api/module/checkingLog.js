import { get, post, put, del } from "../config";

const toDateOrNull = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "INVALID_DATE";
  }

  return parsed;
};

// POST /checking-logs
export async function createCheckingLog(payload = {}) {
  const { checkInLogDate, inviteLogDate, guestListId } = payload;

  if (!guestListId) {
    throw new Error("กรุณาระบุ guestListId");
  }


  if (checkInLogDate === "INVALID_DATE" || inviteLogDate === "INVALID_DATE") {
    throw new Error("checkInLog หรือ inviteLog ไม่ถูกต้อง (ต้องเป็นวันที่)");
  }

  const response = await post({
    url: "/api/checking-logs",
    data: {
      checkInLogDate: checkInLogDate,
      inviteLogDate: inviteLogDate,
      guestListId,
    },
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ GuestList");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้าง CheckingLog ได้");
}

// GET /checking-logs?guestListId=:guestListId
export async function getCheckingLogs(guestListId) {
  const response = await get({
    url: "/api/checking-logs",
    params: guestListId ? { guestListId } : {},
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล CheckingLog ได้");
}

// GET /checking-logs/:id
export async function getCheckingLogById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัส CheckingLog");
  }

  const response = await get({
    url: `/api/checking-logs/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ CheckingLog");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล CheckingLog ได้");
}

// PUT /checking-logs/:id
export async function updateCheckingLog(id, payload = {}) {
  if (!id) {
    throw new Error("กรุณาระบุรหัส CheckingLog");
  }

  const { checkInLog, inviteLog, guestListId } = payload;
  const updates = {};

  if (checkInLog !== undefined) {
    const checkInLogDate = toDateOrNull(checkInLog);
    if (checkInLogDate === "INVALID_DATE") {
      throw new Error("checkInLog ไม่ถูกต้อง (ต้องเป็นวันที่)");
    }
    updates.checkInLog = checkInLogDate;
  }

  if (inviteLog !== undefined) {
    const inviteLogDate = toDateOrNull(inviteLog);
    if (inviteLogDate === "INVALID_DATE") {
      throw new Error("inviteLog ไม่ถูกต้อง (ต้องเป็นวันที่)");
    }
    updates.inviteLog = inviteLogDate;
  }

  if (guestListId !== undefined) {
    updates.guestListId = guestListId;
  }

  if (!Object.keys(updates).length) {
    throw new Error("ไม่มีข้อมูลสำหรับอัปเดต");
  }

  const response = await put({
    url: `/api/checking-logs/${id}`,
    data: updates,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error(data?.message || "ไม่พบ CheckingLog หรือ GuestList");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดต CheckingLog ได้");
}

// DELETE /checking-logs/:id
export async function deleteCheckingLog(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัส CheckingLog");
  }

  const response = await del({
    url: `/api/checking-logs/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ CheckingLog");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบ CheckingLog ได้");
}
