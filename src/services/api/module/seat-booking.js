import { post, get, put, del } from "../config";

export async function allSeatBooking(eventId) {
  const response = await get({
    url: `/api/event-seats/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
  throw data || new Error("ไม่สามารถดึงข้อมูลที่นั่งได้");
}

export async function getSeatBookingById(eventId) {
  const response = await get({
    url: `/api/event-seats/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลที่นั่งได้");
}

export async function createSeatBooking(payload) {
  const response = await post({
    url: "/api/event-seats",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถสร้างที่นั่งได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้างที่นั่งได้");
}

export async function updateSeatBooking(payload) {
  const response = await put({
    url: `/api/event-seats/${payload.id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถอัปเดตที่นั่งได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตที่นั่งได้");
}

export async function deleteSeatBooking(id) {
  const response = await del({
    url: `/api/event-seats/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถลบที่นั่งได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบที่นั่งได้");
}

export async function updateSeatBookingBulk(payload) {
  const response = await put({
    url: "/api/guest-lists/bulk",
    data: payload,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถอัปเดตที่นั่งได้");
  } 

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตที่นั่งได้");
}
export async function deleteSeatBookingBulk(payload) {
  const response = await del({
    url: "/api/event-seats/bulk",
    data: payload,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถอัปเดตที่นั่งได้");
  } 

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตที่นั่งได้");
}