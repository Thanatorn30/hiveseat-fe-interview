import { get, post, postPublic, put, del } from "../config";

export async function getSubAdmins(params = {}) {
  const response = await get({
    url: "/api/sub-admins",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถดึงข้อมูล SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ดึงข้อมูล SubAdmin ไม่สำเร็จ");
}
export async function getAllSubAdmins(params = {}) {
  const response = await get({
    url: "/api/sub-admins/all",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถดึงข้อมูล SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ดึงข้อมูล SubAdmin ไม่สำเร็จ");
}

export async function getSubAdminById(id) {
  if (!id) {
    throw new Error("กรุณาระบุ subAdminId");
  }

  const response = await get({
    url: `/api/sub-admins/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถดึงข้อมูล SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่พบข้อมูล SubAdmin ที่ระบุ");
}

export async function createSubAdmin(payload) {
  const response = await post({
    url: "/api/sub-admins",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถสร้าง SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("สร้าง SubAdmin ไม่สำเร็จ");
}

export async function issueSubAdminToken(id, payload = {}) {
  if (!id) {
    throw new Error("กรุณาระบุ subAdminId");
  }

  const response = await post({
    url: `/api/sub-admins/${id}/token`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถออก token ให้ SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ออก token ให้ SubAdmin ไม่สำเร็จ");
}

export async function updateSubAdmin(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุ subAdminId");
  }

  const response = await put({
    url: `/api/sub-admins/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถอัปเดตข้อมูล SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("อัปเดตข้อมูล SubAdmin ไม่สำเร็จ");
}

export async function deleteSubAdmin(id) {
  if (!id) {
    throw new Error("กรุณาระบุ subAdminId");
  }

  const response = await del({
    url: `/api/sub-admins/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถลบ SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ลบ SubAdmin ไม่สำเร็จ");
}

export async function setPasswordSubAdmin(payload) {
  const response = await postPublic({
    url: "/api/auth/subadmin/set-password",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถตั้งรหัสผ่าน SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ตั้งรหัสผ่าน SubAdmin ไม่สำเร็จ");
}

export async function loginSubAdmin(payload) {
  const response = await postPublic({
    url: "/api/auth/subadmin/login",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถเข้าสู่ระบบ SubAdmin ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return { status, data };
  }

  throw data || new Error("เข้าสู่ระบบ SubAdmin ไม่สำเร็จ");
}

export async function getSubAdminMe() {
  const response = await get({
    url: "/api/sub-admins/me",
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ SubAdmin");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล SubAdmin ได้");
}