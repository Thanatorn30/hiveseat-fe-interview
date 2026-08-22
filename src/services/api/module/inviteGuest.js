import { get, post, put, del } from "../config";

// GET /invite-guests/event/:eventId
export async function getInviteGuestsByEvent(eventId) {
  if (!eventId) {
    throw new Error("กรุณาระบุรหัสอีเวนท์");
  }

  const response = await get({
    url: `/api/invite-guests/event/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงรายการคำเชิญได้");
}

// GET /invite-guests/:id
export async function getInviteGuestById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสคำเชิญ");
  }

  const response = await get({
    url: `/api/invite-guests/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบคำเชิญ");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลคำเชิญได้");
}

// POST /invite-guests
export async function createInviteGuest(payload) {
  const response = await post({
    url: "/api/invite-guests",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้างคำเชิญได้");
}

// PUT /invite-guests/:id
export async function updateInviteGuest(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสคำเชิญ");
  }

  const response = await put({
    url: `/api/invite-guests/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตคำเชิญได้");
}

// PUT /invite-guests/update-guest
export async function updateGuestFromInvite(payload) {
  const response = await put({
    url: "/api/invite-guests/update-guest",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตข้อมูลผู้เข้าร่วมจากคำเชิญได้");
}

// DELETE /invite-guests/:id
export async function deleteInviteGuest(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสคำเชิญ");
  }

  const response = await del({
    url: `/api/invite-guests/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบคำเชิญ");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบคำเชิญได้");
}

