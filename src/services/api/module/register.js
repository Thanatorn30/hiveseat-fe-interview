import { post } from "../config";

/**
 * สมัคร Admin ใหม่ (ให้ backend ไปเรียก controller createAdminPurchaseStarter เอง)
 * ใช้เส้นทาง /api/admins
 *
 * @param {Object} payload - ข้อมูลสำหรับสมัคร admin
 * @returns {Promise<any>} data ที่ backend ส่งกลับมา
 */
export async function registerAdmin(payload) {
  const response = await post({
    url: "/api/admins",
    data: payload,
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

export async function registerSocialAdmin(payload) {
  const response = await post({
    url: "/api/admins/social-upsert",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
  if(data?.data?.status == 403 ){
    const registrationEndpoint = data?.data?.registrationEndpoint;
    window.location.href = registrationEndpoint;
  }
  

  // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
  throw data || new Error("สมัครสมาชิกไม่สำเร็จ");
}

// export async function registerNormal(payload) {
//   const response = await post({
//     url: "/api/admins",
//     data: payload,
//   });
//   if (!response) {
//     throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
//   }

//   const { status, data } = response;

//   if (status >= 200 && status < 300) {
//     return data;
//   }

//   // โยน error ให้หน้าที่เรียกไปจัดการเอง (เช่น แสดงข้อความผิดพลาด)
//   throw data || new Error("สมัครสมาชิกไม่สำเร็จ");
// }
