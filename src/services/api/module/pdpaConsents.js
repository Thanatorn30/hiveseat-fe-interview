import { get, post, put, del } from "../config";

const BASE_URL = "/api/pdpa-consents";

export async function getPdpaConsents(params = {}) {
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

  throw data || new Error("ไม่สามารถดึงข้อมูล PDPA Consent ได้");
}

export async function getPdpaConsentById(id) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส PDPA Consent");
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

  throw data || new Error("ไม่สามารถดึง PDPA Consent ได้");
}

export async function createPdpaConsent(payload) {
  const response = await post({
    url: BASE_URL,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถสร้าง PDPA Consent ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้าง PDPA Consent ได้");
}

export async function updatePdpaConsent(id, payload) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส PDPA Consent");
  }

  const response = await put({
    url: `${BASE_URL}/${id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถอัปเดต PDPA Consent ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดต PDPA Consent ได้");
}

export async function deletePdpaConsent(id) {
  if (!id) {
    throw new Error("จำเป็นต้องระบุรหัส PDPA Consent");
  }

  const response = await del({
    url: `${BASE_URL}/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถลบ PDPA Consent ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบ PDPA Consent ได้");
}

