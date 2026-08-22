import { post, get, put, del } from "../config";
import axios from "axios";
import { baseUrl } from "../config";
import helper from "../../helper";

export async function allGuestList(eventId) {
  const response = await get({
    url: `/api/guest-lists/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถดึงข้อมูลรายชื่อผู้เข้าร่วมได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ดึงข้อมูลรายชื่อผู้เข้าร่วมไม่สำเร็จ");
}

export async function allGuestListById(eventId) {
  const response = await get({
    url: `/api/guest-lists/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถดึงข้อมูลรายชื่อผู้เข้าร่วมได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ดึงข้อมูลรายชื่อผู้เข้าร่วมไม่สำเร็จ");
}

export async function createGuestList(payload) {
  const response = await post({
    url: "/api/guest-lists",
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
  throw data || new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
}

export async function createBulkGuestList(payload) {
  const response = await post({
    url: `/api/guest-lists/bulk`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("สร้างรายชื่อผู้เข้าร่วมไม่สำเร็จ");
}

export async function updateGuestList(payload) {
  const response = await put({
    url: `/api/guest-lists/${payload.id}`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัพเดตรายชื่อผู้เข้าร่วมไม่สำเร็จ");
}

export async function updateBulkGuestList(payload) {
  const response = await put({
    url: `/api/guest-lists/bulk`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัพเดตรายชื่อผู้เข้าร่วมไม่สำเร็จ");
}

export async function deleteGuestList(id) {
  const response = await del({
    url: `/api/guest-lists/${id}`,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
}

export async function deleteBulkGuestList(payload) {
  const response = await del({
    url: `/api/guest-lists/bulk`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
}

export async function updateBulkGuestGroup(payload) {
  const response = await put({
    url: `/api/guest-lists/bulk/guest-group`,
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัพเดตกลุ่มผู้ร่วมงานไม่สำเร็จ");
}

/**
 * Export guest list เป็นไฟล์ Excel
 * @param {string} eventId - ID ของ event
 * @returns {Promise<Blob>} blob ของไฟล์ Excel
 */
export async function exportGuestList(eventId) {
  if (!eventId) {
    throw new Error("กรุณาระบุ Event ID สำหรับการส่งออก Excel");
  }

  const url = `${baseUrl}/api/events/${eventId}/guest-lists/export`;

  const headers = {
    Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
    lang: helper.Auth.getLang(),
  };

  try {
    const response = await axios.get(url, {
      responseType: "blob",
      headers,
    });

    return response.data;
  } catch (error) {
    console.error("Export guest list excel failed:", error);
    throw new Error(
      error.response?.data?.message || "ไม่สามารถสร้างไฟล์ Excel ได้"
    );
  }
}
