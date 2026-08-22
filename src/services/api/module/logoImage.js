import { post, get, put, del } from "../config";

const handleResponse = (response, defaultError) => {
  if (!response) {
    throw new Error(defaultError);
  }
  const { status, data } = response;
  if (status === 0) {
    throw new Error(
      data?.message ||
        "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อหรือลองใหม่อีกครั้ง"
    );
  }
  if (status >= 200 && status < 300) {
    return data;
  }
  throw new Error(data?.message || data?.error || defaultError);
};

// เตรียม payload ให้ตรงกับ backend flexibleImageUpload + imageData object
const buildLogoRequest = (payload) => {
  // กรณีส่งไฟล์ (File/Blob) ให้ใช้ FormData field "file" ซึ่งเป็น candidate ของ backend
  if (payload instanceof File || payload instanceof Blob) {
    const formData = new FormData();
    formData.append("file", payload);
    return { data: formData, headers: { "Content-Type": "multipart/form-data" } };
  }

  // กรณีเป็น FormData (กันไว้ ถ้าผู้ใช้ส่งมาเอง)
  if (payload instanceof FormData) {
    return { data: payload, headers: { "Content-Type": "multipart/form-data" } };
  }

  // ถ้าเป็น string (เช่น URL) ห่อเป็น imageData.url ให้ backend
  if (typeof payload === "string") {
    return { data: { imageData: { url: payload } }, headers: {} };
  }

  // ถ้าเป็น object (เช่น imageData object จาก backend)
  if (payload && typeof payload === "object") {
    return { data: { imageData: payload }, headers: {} };
  }

  // ไม่ส่ง payload ใดๆ
  return { data: {}, headers: {} };
};

export async function getImageLogos() {
  const response = await get({ url: "/api/image-logos" });
  return handleResponse(response, "ไม่สามารถดึงข้อมูลโลโก้ได้");
}

export async function getImageLogosByEventId(eventId) {
  const response = await get({ url: `/api/image-logos/event/${eventId}` });
  return handleResponse(response, "ไม่สามารถดึงข้อมูลโลโก้ของอีเวนต์ได้");
}

export async function getImageLogoById(id) {
  const response = await get({ url: `/api/image-logos/${id}` });
  return handleResponse(response, "ไม่สามารถดึงข้อมูลโลโก้นี้ได้");
}

export async function createEventLogoImage(eventId, payload) {
  const { data, headers } = buildLogoRequest(payload);
  const response = await post({
    url: `/api/image-logos/${eventId}`,
    data,
    headers,
  });
  return handleResponse(response, "ไม่สามารถสร้างรูปภาพได้");
}

export async function updateEventLogoImage(id, payload) {
  const { data, headers } = buildLogoRequest(payload);
  const response = await put({
    url: `/api/image-logos/${id}`,
    data,
    headers,
  });
  return handleResponse(response, "ไม่สามารถอัปเดตรูปภาพได้");
}

export async function deleteEventLogoImage(id) {
  const response = await del({ url: `/api/image-logos/${id}` });
  return handleResponse(response, "ไม่สามารถลบรูปภาพได้");
}