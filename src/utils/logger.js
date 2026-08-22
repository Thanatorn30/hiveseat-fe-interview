/**
 * Logger utility สำหรับจัดการ console logs
 * ใน production จะไม่แสดง console.log แต่จะแสดง console.error และ console.warn
 */

const isDevelopment = process.env.NODE_ENV === 'development';

export const logger = {
  /**
   * Log สำหรับ debug (แสดงเฉพาะ development mode)
   */
  log: (...args) => {
    if (isDevelopment) {
      console.log(...args);
    }
  },

  /**
   * Log สำหรับ error (แสดงในทุก mode)
   * ในอนาคตสามารถส่งไปยัง error logging service (เช่น Sentry) ได้
   */
  error: (error, context = '') => {
    if (context) {
      console.error(context, error);
    } else {
      console.error(error);
    }
    // TODO: ในอนาคตสามารถเพิ่มการส่งไปยัง error logging service ได้
    // if (!isDevelopment && typeof window !== 'undefined' && window.Sentry) {
    //   window.Sentry.captureException(error);
    // }
  },

  /**
   * Log สำหรับ warning (แสดงเฉพาะ development mode)
   */
  warn: (...args) => {
    if (isDevelopment) {
      console.warn(...args);
    }
  },

  /**
   * Log สำหรับ info (แสดงเฉพาะ development mode)
   */
  info: (...args) => {
    if (isDevelopment) {
      console.info(...args);
    }
  },
};
