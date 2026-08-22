import axios from "axios";
import { baseUrl } from "../config";
import helper from "../../helper";

/**
 * ดาวน์โหลดไฟล์จาก backend แล้วคืนค่ากลับเป็น Blob
 * ใช้ path ที่กำหนด เช่น "/api/download/guest/template"
 *
 * @param {string} path - path ของ api (เช่น "/api/download/guest/template")
 * @returns {Promise<Blob>} blob ของไฟล์ที่ดาวน์โหลดมา
 */
export async function downloadFile(path) {
  const url = `${baseUrl}${path}`;

  const headers = {
    Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
    lang: helper.Auth.getLang(),
  };

  const response = await axios.get(url, {
    responseType: "blob",
    headers,
  });

  return response.data;
}


