import { get, post, put, del } from "../config";

export async function getAdminPurchases(params = {}) {
  const response = await get({
    url: "/api/admin-purchases",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลประวัติการสั่งซื้อได้");
}

export async function getAdminPurchaseById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสธุรกรรม");
  }

  const response = await get({
    url: `/api/admin-purchases/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบข้อมูลธุรกรรม");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลธุรกรรมได้");
}

export async function createAdminPurchase(payload) {
  const response = await post({
    url: "/api/admin-purchases",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถบันทึกข้อมูลการสั่งซื้อได้");
}

export async function updateAdminPurchase(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสธุรกรรม");
  }

  const response = await put({
    url: `/api/admin-purchases/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตข้อมูลการสั่งซื้อได้");
}

export async function deleteAdminPurchase(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสธุรกรรม");
  }

  const response = await del({
    url: `/api/admin-purchases/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบข้อมูลธุรกรรม");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบข้อมูลการสั่งซื้อได้");
}


