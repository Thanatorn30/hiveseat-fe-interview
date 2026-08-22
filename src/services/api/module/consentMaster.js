import { get, post, put, del } from "../config";

const BASE_URL = "/api/consent-masters";

export async function getConsentMasters(params = {}) {
  const response = await get({
    url: BASE_URL,
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล ConsentMaster ได้");
}

export async function getConsentMasterById(id) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส ConsentMaster");
  }

  const response = await get({
    url: `${BASE_URL}/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึง ConsentMaster ได้");
}

export async function createConsentMaster(payload) {
  const response = await post({
    url: BASE_URL,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถสร้าง ConsentMaster ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้าง ConsentMaster ได้");
}

export async function updateConsentMaster(id, payload) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส ConsentMaster");
  }

  const response = await put({
    url: `${BASE_URL}/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถอัปเดต ConsentMaster ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดต ConsentMaster ได้");
}

export async function deleteConsentMaster(id) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส ConsentMaster");
  }

  const response = await del({
    url: `${BASE_URL}/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถลบ ConsentMaster ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบ ConsentMaster ได้");
}

