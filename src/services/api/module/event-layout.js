import { post,get } from "../config";


export async function allLayoutEvent() {
  const response = await get({
    url: "/api/event-layouts",
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
  throw data || new Error("สมัครสมาชิกไม่สำเร็จ");
}


