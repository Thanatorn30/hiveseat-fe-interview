import { get, put, del } from "../config";

export const getAdminMe = async () => {
  const response = await get({ url: "/api/admin/me" });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ Admin");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Admin ได้");
};

export const updateAdmin = async (id, payload) => {
  if (!id) {
    throw new Error("adminId is required");
  }

  const response = await put({
    url: `/api/admins/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("Failed to update admin");
};

export const getAllAdmin = async () => {
  const response = await get({ url: "/api/admins" });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ Admin");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Admin ได้");
};

export const deleteAdmin = async (id) => {
  if (!id) {
    throw new Error("กรุณาระบุรหัส Admin");
  }

  const response = await del({
    url: `/api/admins/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบ Admin");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบ Admin ได้");
};

export const getActivityLogById = async (adminId) => {
  if (!adminId) {
    throw new Error("กรุณาระบุ adminId");
  }

  const response = await get({
    url: "/api/activity-logs",
    params: { adminId },
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 403) {
    throw new Error("คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้");
  }

  if (status === 400) {
    throw new Error(data?.error || "กรุณาระบุ adminId");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Activity Log ได้");
};

export const getSubAdmins = async (params = {}) => {
  const response = await get({
    url: "/api/sub-admins",
    params,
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
};

