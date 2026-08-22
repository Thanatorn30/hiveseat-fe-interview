import axios from 'axios'
import helper from '../helper'
import { showAlert, resetAlertFlag } from '../../utils/alertManager'
import { logger } from '../../utils/logger'

// Force base URL to backend origin
export const baseUrl = process.env.NEXT_PUBLIC_API_URL

// Default headers
const headersDefault = {
  Accept: 'application/json, text/plain, */*',
  'Content-Type': 'application/json'
}

// Resolve baseURL: if calling relative `/api/*`, use same-origin (to work with Next rewrites/proxy)
function resolveBaseURL() {
  return baseUrl
}

// Flag เพื่อป้องกันการแจ้งเตือนซ้ำๆ เมื่อมีการ call api หลายครั้งพร้อมกัน
let isTokenExpiredHandled = false

// Public routes ที่ไม่ต้องแสดง alert เมื่อได้ 401
const PUBLIC_ROUTES = ['/login', '/register', '/events/search', '/package', '/dashboard']

// ฟังก์ชันเช็คว่าอยู่ใน public route หรือไม่
function isPublicRoute() {
  if (typeof window === 'undefined') return false
  const pathname = window.location.pathname
  
  return PUBLIC_ROUTES.some((route) => {
    // สำหรับ /package ให้เช็คเฉพาะหน้า list เท่านั้น (ไม่รวม sub-routes)
    if (route === '/package') {
      return pathname === route
    }
    // สำหรับ routes อื่นๆ ให้เช็คทั้งหน้าและ sub-routes
    return pathname === route || pathname.startsWith(route + '/')
  })
}

// // Add a response interceptor
axios.interceptors.response.use(
  function (response) {
    return response
  },
  function (error) {
    const status = error?.response?.status
    const resultCode = error?.response?.data?.resultCode

    if (typeof window !== 'undefined' && (status === 401 || resultCode === 40100)) {
      // ถ้าอยู่ใน public route ให้ข้ามการแสดง alert และ redirect
      if (isPublicRoute()) {
        return Promise.reject(error)
      }

      // ถ้า handle ไปแล้ว ให้ข้าม (ป้องกันการแจ้งเตือนซ้ำ)
      if (isTokenExpiredHandled) {
        return Promise.reject(error)
      }

      isTokenExpiredHandled = true

      try {
        window.localStorage?.clear?.()
      } catch (storageError) {
        logger.warn('Failed to clear localStorage tokens', storageError)
      }

      // ใช้ AlertComponent แทน alert
      showAlert({
        title: 'กรุณาเข้าสู่ระบบ',
        description: 'เซสชันของคุณหมดอายุแล้ว กรุณาเข้าสู่ระบบอีกครั้ง',
        type: 'info',
        onConfirm: () => {
          resetAlertFlag()
          window.location.href = '/login'
        },
        onClose: () => {
          resetAlertFlag()
          window.location.href = '/login'
        }
      })
    }

    logger.error(error, '[API] Request error')
    return Promise.reject(error)
  }
)
axios.defaults.withCredentials = false
export function get({ url, baseURL, params, timeOut = 20000, headers = {} }) {
  return axios({
    url,
    method: 'get',
    baseURL: baseURL ?? resolveBaseURL(),
    headers: {
      ...headersDefault,
      ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
      lang: helper.Auth.getLang(),
      ...headers
    },
    params,
    timeout: timeOut
  })
    .then(res => {
      return res
    })
    .catch(e => {
      logger.error(e, '[API] GET error')
      return e.response
    })
}

export function post({
  url,
  baseURL,
  params,
  data,
  timeOut = 20000,
  token = null,
  headers = {},
  withAuth = true
}) {
  return axios({
    url,
    method: 'post',
    baseURL: baseURL ?? resolveBaseURL(),
    headers: {
      ...headersDefault,
      ...(withAuth && helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
      lang: helper.Auth.getLang(),
      ...(token ? { 'x-csrf-token': token } : {}),
      ...headers
    },
    params,
    data,
    timeout: timeOut
  })
    .then(res => {
      return res
    })
  .catch(e => {
    // Handle network errors (no response)
    if (!e.response) {
      logger.error(e, '[API] POST network error')
      // Return a response-like object for network errors
      return {
        status: 0,
        data: {
          message: e.message || 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้ กรุณาตรวจสอบการเชื่อมต่อหรือลองใหม่อีกครั้ง',
          error: 'Network Error'
        }
      }
    }
    logger.error(e, '[API] POST error')
    return e.response
  })
}

// Helper สำหรับ endpoint auth/public ที่ไม่ควรพก Authorization header
export function postPublic(options = {}) {
  return post({
    ...options,
    withAuth: false
  })
}

export function put({ url, baseURL, params, data, timeOut = 20000, token = null, headers = {} }) {
  return axios({
    url,
    method: 'put',
    baseURL: baseURL ?? resolveBaseURL(),
    headers: {
      ...headersDefault,
      ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
      lang: helper.Auth.getLang(),
      ...(token ? { 'x-csrf-token': token } : {}),
      ...headers
    },
    params,
    data,
    timeout: timeOut
  })
    .then(res => {
      return res
    })
    .catch(e => {
      logger.error(e, '[API] PUT error')
      return e.response
    })
}

export function patch({ url, baseURL, params, data, timeOut = 20000, token = null, headers = {} }) {
  return axios({
    url,
    method: 'patch',
    baseURL: baseURL ?? resolveBaseURL(),
    headers: {
      ...headersDefault,
      ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
      lang: helper.Auth.getLang(),
      ...(token ? { 'x-csrf-token': token } : {}),
      ...headers
    },
    params,
    data,
    timeout: timeOut
  })
    .then(res => {
      logger.log('[API] PATCH success', res)
      return res
    })
    .catch(e => {
      logger.error(e, '[API] PATCH error')
      return e.response
    })
}

export function del({ url, baseURL, params, data, timeOut = 20000, token = null, headers = {} }) {
  return axios({
    url,
    method: 'delete',
    baseURL: baseURL ?? resolveBaseURL(),
    headers: {
      ...headersDefault,
      ...(helper.Auth.getToken() ? { authorization: helper.Auth.getToken() } : {}),
      lang: helper.Auth.getLang(),
      ...(token ? { 'x-csrf-token': token } : {}),
      ...headers
    },
    params,
    data,
    timeout: timeOut
  })
    .then(res => {
      logger.log('[API] DELETE success', res)
      return res
    })
    .catch(e => {
      logger.error(e, '[API] DELETE error')
      return e.response
    })
}


