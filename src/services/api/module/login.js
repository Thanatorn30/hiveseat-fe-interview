import { postPublic,get,put,del } from "../config"; 

export async function login(payload) {
  const response = await postPublic({
    url: "/api/auth/login",
    data: payload,
  });
  return response;
}

export async function logout(payload) {
  const response = await post({
    url: "/api/logout",
    data: payload,
  });
  return response;
}

/**
 * รีเซ็ตรหัสผ่านด้วย token
 * @param {string} token - Reset token จาก email
 * @param {Object} payload - { password: string }
 * @returns {Promise<Object>} Response data จาก backend
 * @throws {Error} Error object ที่มี response.data สำหรับ error handling
 */
export async function resetPassword(token, payload) {
  if (!token) {
    throw new Error("กรุณาระบุ token");
  }

  if (!payload || !payload.password) {
    throw new Error("กรุณาระบุรหัสผ่านใหม่");
  }

  // ตรวจสอบความยาวรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
  if (payload.password.length < 6) {
    throw new Error("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร");
  }

  const response = await postPublic({
    url: `/api/reset/password/${token}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  
  // Success response (200-299)
  if (status >= 200 && status < 300) {
    return data;
  }

  // Error response - throw error object ที่มี response.data สำหรับ error handling
  const error = new Error(data?.message || "รีเซ็ตรหัสผ่านไม่สำเร็จ");
  error.response = { data };
  throw error;
}

export async function requestPasswordReset(payload) {
  const response = await postPublic({
    url: "/api/auth/request-password-reset",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;
  
  // Handle network errors (status 0 means network error)
  if (status === 0) {
    const error = new Error(data?.message || "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อหรือลองใหม่อีกครั้ง");
    error.response = { data };
    throw error;
  }
  
  // Success response (200-299)
  if (status >= 200 && status < 300) {
    return data;
  }

  // Error response - throw error object ที่มี response.data สำหรับ error handling
  const error = new Error(data?.message || "ส่งคำขอรีเซ็ตรหัสผ่านไม่สำเร็จ");
  error.response = { data };
  throw error;
}