/**
 * Global Alert Manager
 * จัดการ AlertComponent แบบ global เพื่อใช้ใน interceptor และที่อื่นๆ
 */

let alertListeners = [];
let isShowingAlert = false;

/**
 * ฟังก์ชันสำหรับแสดง alert
 * @param {Object} options - ตัวเลือกสำหรับ alert
 * @param {string} options.title - หัวข้อ
 * @param {string} options.description - คำอธิบาย
 * @param {string} options.type - ประเภท (info, success, error, confirm)
 * @param {Function} options.onConfirm - ฟังก์ชันเมื่อกดยืนยัน
 * @param {Function} options.onClose - ฟังก์ชันเมื่อปิด
 */
export function showAlert(options = {}) {
  // ถ้ามี alert กำลังแสดงอยู่แล้ว ให้ข้าม (ป้องกันการแจ้งเตือนซ้ำ)
  if (isShowingAlert) {
    return;
  }

  isShowingAlert = true;
  
  // แจ้งเตือน listeners ทั้งหมด
  alertListeners.forEach(listener => {
    listener({
      open: true,
      title: options.title || '',
      description: options.description || '',
      type: options.type || 'info',
      onConfirm: () => {
        isShowingAlert = false;
        if (options.onConfirm) {
          options.onConfirm();
        }
      },
      onClose: () => {
        isShowingAlert = false;
        if (options.onClose) {
          options.onClose();
        }
      },
      confirmButtonLabel: options.confirmButtonLabel || 'ยืนยัน',
      cancelButtonLabel: options.cancelButtonLabel || 'ยกเลิก',
    });
  });
}

/**
 * ฟังก์ชันสำหรับปิด alert
 */
export function closeAlert() {
  isShowingAlert = false;
  alertListeners.forEach(listener => {
    listener({ open: false });
  });
}

/**
 * ฟังก์ชันสำหรับ subscribe การเปลี่ยนแปลง alert state
 * @param {Function} listener - ฟังก์ชันที่จะถูกเรียกเมื่อมีการเปลี่ยนแปลง
 * @returns {Function} ฟังก์ชันสำหรับ unsubscribe
 */
export function subscribeAlert(listener) {
  alertListeners.push(listener);
  
  // คืนค่า unsubscribe function
  return () => {
    alertListeners = alertListeners.filter(l => l !== listener);
  };
}

/**
 * ฟังก์ชันสำหรับ reset flag (ใช้เมื่อ redirect ไปหน้า login แล้ว)
 */
export function resetAlertFlag() {
  isShowingAlert = false;
}
