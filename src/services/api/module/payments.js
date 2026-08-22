import { post, put, get } from "../config";

export async function createPaymentIntent(payload) {
  const response = await post({
    url: "/api/stripe/payment-intent",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้าง PaymentIntent ได้");
}

export async function confirmPaymentIntent(payload) {
  const response = await put({
    url: "/api/stripe/payment-intent/confirm",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถยืนยันการชำระเงินได้");
}

/**
 * ดึง receipt URL จาก Stripe PaymentIntent
 * @param {string} paymentIntentId - Payment Intent ID จาก Stripe (เช่น "pi_3SfzlJLvbJCA0ZAI0e9wIIhc")
 *                                   ใช้ค่า "id" จาก PaymentIntent object ที่ได้จาก Stripe response
 * @returns {Promise<Object>} - ข้อมูล receipt ที่มี receiptUrl หรือ receipt_url
 *                               Receipt URL มักจะอยู่ใน Charge object: charge.receipt_url
 * 
 * ตัวอย่าง response จาก Stripe PaymentIntent:
 * {
 *   "id": "pi_3SfzlJLvbJCA0ZAI0e9wIIhc",
 *   "status": "succeeded",
 *   ...
 * }
 * 
 * Backend ต้องดึง PaymentIntent พร้อม expand charges เพื่อดู receipt_url:
 * - GET /v1/payment_intents/{paymentIntentId}?expand[]=charges
 * - Receipt URL จะอยู่ใน: charges.data[0].receipt_url
 */
export async function getPaymentReceipt(paymentIntentId) {
  if (!paymentIntentId) {
    throw new Error("กรุณาระบุ Payment Intent ID");
  }

  // ใช้ paymentIntentId (ค่า "id" จาก PaymentIntent) ไปยิง API
  // Route: GET /api/stripe/payment-intent/:paymentIntentId/receipt
  const response = await get({
    url: `/api/stripe/payment-intent/${paymentIntentId}/receipt`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึง receipt ได้");
}

/**
 * ดึง PaymentIntent data จาก Stripe
 * @param {string} paymentIntentId - Payment Intent ID จาก Stripe (เช่น "pi_3Sjd3lLkqZuTS1AK1uCmGNoI")
 * @returns {Promise<Object>} - PaymentIntent object จาก Stripe
 */
export async function getPaymentIntent(paymentIntentId) {
  if (!paymentIntentId) {
    throw new Error("กรุณาระบุ Payment Intent ID");
  }

  const response = await get({
    url: `/api/stripe/payment-intent/${paymentIntentId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึง PaymentIntent ได้");
}

/**
 * ดึง Payment Histories ทั้งหมด
 * @param {Object} params - Query parameters (เช่น adminId, packageId)
 * @returns {Promise<Object>} - ข้อมูล Payment Histories
 */
export async function getPaymentHistories(params = {}) {
  const response = await get({
    url: "/api/payment-histories",
    params,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Payment History ได้");
}

/**
 * ดึง Payment History ตาม ID
 * @param {string} id - Payment History ID
 * @returns {Promise<Object>} - ข้อมูล Payment History
 */
export async function getPaymentHistoryById(id) {
  if (!id) {
    throw new Error("กรุณาระบุรหัส Payment History");
  }

  const response = await get({
    url: `/api/payment-histories/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status === 404) {
    throw new Error("ไม่พบข้อมูล Payment History");
  }

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูล Payment History ได้");
}

/**
 * สร้าง Payment History
 * @param {Object} payload - ข้อมูล Payment History
 * @returns {Promise<Object>} - ข้อมูล Payment History ที่สร้างเสร็จแล้ว
 */
export async function createPaymentHistory(payload) {
  const response = await post({
    url: "/api/payment-histories",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้าง Payment History ได้");
}

