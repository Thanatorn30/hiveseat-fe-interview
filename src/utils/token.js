/**
 * เช็คว่า JWT token หมดอายุหรือไม่
 * @param {string} token - raw token (without Bearer prefix)
 * @returns {boolean} true ถ้าหมดอายุหรือ decode ไม่ได้
 */
export function isTokenExpired(token) {
  if (!token || typeof token !== "string") return true;
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return true;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const decoded = JSON.parse(jsonPayload);
    if (!decoded || !decoded.exp) return true;
    const expirationTime = decoded.exp * 1000;
    return Date.now() >= expirationTime;
  } catch {
    return true;
  }
}
