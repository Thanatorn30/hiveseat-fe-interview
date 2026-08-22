import axios from "axios";

/**
 * เรียก API GET โดยใช้ base URL จาก environment variable
 * @param {string} endpoint - endpoint path (เช่น "/api/events")
 * @param {object} params - query parameters (optional)
 * @returns {Promise} response จาก API
 */
export async function getWebApi(endpoint, params = {}) {
  const baseWebUrl = process.env.NEXT_PUBLIC_WEB_API_URL;

  if (!baseWebUrl) {
    throw new Error("ไม่พบ NEXT_PUBLIC_BASE_URL ใน environment variables");
  }

  try {
    const response = await axios.get(endpoint, {
      baseURL: baseWebUrl,
      params,
      headers: {
        Accept: "application/json, text/plain, */*",
        "Content-Type": "application/json",
      },
      timeout: 20000,
    });

    return response.data;
  } catch (error) {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      throw data || new Error(`ไม่สามารถดึงข้อมูลได้ (Status: ${status})`);
    } else if (error.request) {
      // Request was made but no response received
      throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
    } else {
      // Something else happened
      throw error;
    }
  }
}

