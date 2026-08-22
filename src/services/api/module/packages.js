import { get, post, put, del } from "../config";

export async function getPackages(params = {}) {
  const response = await get({
    url: "/api/packages",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงรายการแพ็กเกจได้");
}

export async function getPackageById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสแพ็กเกจ");
  }

  const response = await get({
    url: `/api/packages/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบแพ็กเกจ");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลแพ็กเกจได้");
}

export async function createPackage(payload) {
  const response = await post({
    url: "/api/packages",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้างแพ็กเกจได้");
}

export async function updatePackage(id, payload) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสแพ็กเกจ");
  }

  const response = await put({
    url: `/api/packages/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตแพ็กเกจได้");
}

export async function deletePackage(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัสแพ็กเกจ");
  }

  const response = await del({
    url: `/api/packages/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบแพ็กเกจ");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบแพ็กเกจได้");
}

