import { post, get, put, del } from "../config";

const EVENT_CLIENT_ONLY_KEYS = new Set(["package", "imageData", "removeImage"]);

function buildEventRequestOptions(payload = {}) {
  const canUseBrowserFileTypes =
    typeof File !== "undefined" && typeof Blob !== "undefined";
  const shouldUseMultipart =
    typeof FormData !== "undefined" &&
    canUseBrowserFileTypes &&
    (payload?.eventBackgroundImage instanceof File ||
      payload?.eventBackgroundImage instanceof Blob);

  if (!shouldUseMultipart) {
    return { data: payload, headers: {} };
  }

  const formData = new FormData();

  Object.entries(payload || {}).forEach(([key, value]) => {
    if (EVENT_CLIENT_ONLY_KEYS.has(key) || typeof value === "undefined") return;

    if (value === null) {
      formData.append(key, "");
      return;
    }

    if (
      canUseBrowserFileTypes &&
      (value instanceof File || value instanceof Blob)
    ) {
      formData.append(key, value);
      return;
    }

    if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  return {
    data: formData,
    headers: { "Content-Type": "multipart/form-data" },
  };
}

export async function checkPackageQuota() {
  const response = await get({
    url: "/api/package",
  });
  return response;
}

export async function getEvent() {
  const response = await get({
    url: "/api/events",
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
  throw data || new Error("ไม่สามารถดึงข้อมูลอีเวนท์ได้");
}

export async function getEventById(eventId) {
  const response = await get({
    url: `/api/events/${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
  throw data || new Error("ไม่สามารถดึงข้อมูลอีเวนท์ได้");
}

export async function createEvent(payload) {
  const requestOptions = buildEventRequestOptions(payload);
  const response = await post({
    url: "/api/events",
    data: requestOptions.data,
    headers: requestOptions.headers,
  });

  if (!response) {
    throw new Error(
      "ไม่สามารถสร้างอีเวนท์ได้ กรุณาตรวจสอบการเชื่อมต่อกับเซิร์ฟเวอร์"
    );
  }

  const { status, data } = response;

  // Handle network errors (status 0)
  if (status === 0) {
    throw new Error(
      data?.message ||
        "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อหรือลองใหม่อีกครั้ง"
    );
  }

  if (status >= 200 && status < 300) {
    return data;
  }else if(status == 400) {
    return {
      status: status,
      message: data.message,
    };
  }

  throw new Error(data?.message || data?.error || "ไม่สามารถสร้างอีเวนท์ได้");
}

export async function updateEvent(payload) {
  const requestOptions = buildEventRequestOptions(payload);
  const response = await put({
    url: `/api/events/${payload.id}`,
    data: requestOptions.data,
    headers: requestOptions.headers,
  });
  if (!response) {
    throw new Error("ไม่สามารถอัปเดตอีเวนท์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  } else if (status == 400 || status == 429) {
    return {
      status: status,
      message: data.message,
      nextAllowedAt: data?.nextAllowedAt,
      eventNameChangeCount: data?.eventNameChangeCount,
      eventNameChangeLimit: data?.eventNameChangeLimit,
    };
  }

  throw data || new Error("ไม่สามารถอัปเดตอีเวนท์ได้");
}

export async function deleteEvent(payload) {
  const response = await del({
    url: "/api/events",
    data: payload,
  });
  if (!response) {
    throw new Error("ไม่สามารถลบอีเวนท์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถลบอีเวนท์ได้");
}
