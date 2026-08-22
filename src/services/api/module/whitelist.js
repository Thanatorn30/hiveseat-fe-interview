import { get, post, put, del } from "../config";

const DEFAULT_ERROR_MESSAGE = "ไม่สามารถดำเนินการกับ Whitelist ได้";

const extractErrorMessage = (data, fallback) =>
  data?.message || data?.error || fallback || DEFAULT_ERROR_MESSAGE;

export async function getWhitelists(params = {}) {
  const response = await get({
    url: "/api/whitelists",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw new Error(extractErrorMessage(data, "ไม่สามารถดึงข้อมูล Whitelist ได้"));
}

export async function getWhitelistById(id) {
  if (!id) {
    throw new Error("กรุณาระบุ whitelistId");
  }

  const response = await get({
    url: `/api/whitelists/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw new Error(extractErrorMessage(data, "ไม่สามารถดึงข้อมูล Whitelist ได้"));
}

export async function createWhitelist(payload) {
  const response = await post({
    url: "/api/whitelists",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw new Error(extractErrorMessage(data, "ไม่สามารถสร้าง Whitelist ได้"));
}

export async function updateWhitelist(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุ whitelistId");
  }

  const response = await put({
    url: `/api/whitelists/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw new Error(extractErrorMessage(data, "ไม่สามารถอัปเดต Whitelist ได้"));
}

export async function deleteWhitelist(id) {
  if (!id) {
    throw new Error("กรุณาระบุ whitelistId");
  }

  const response = await del({
    url: `/api/whitelists/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  if (status >= 200 && status < 300) {
    return data;
  }

  throw new Error(extractErrorMessage(data, "ไม่สามารถลบ Whitelist ได้"));
}
