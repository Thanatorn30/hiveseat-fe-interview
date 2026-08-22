const IPIFY_URL = "https://api.ipify.org";

export async function fetchIpAddress() {
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutId =
    controller &&
    setTimeout(() => {
      controller.abort();
    }, 8000);

  try {
    const response = await fetch(`${IPIFY_URL}?format=json`, {
      method: "GET",
      signal: controller?.signal,
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("ไม่สามารถดึงข้อมูล IP Address ได้");
    }

    const data = await response.json();
    if (typeof data?.ip !== "string" || !data.ip) {
      throw new Error("รูปแบบข้อมูล IP ไม่ถูกต้อง");
    }

    return data.ip;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("หมดเวลารอการตอบกลับจากบริการตรวจสอบ IP");
    }
    throw error;
  } finally {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
  }
}

