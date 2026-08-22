import { post,get,put,del } from "../config";


export async function allGuestGroup(eventId) {
  const response = await get({
    url: `/api/guest-groups?eventId=${eventId}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }else{
    return data;
  }
 
}

export async function createGuestGroup(payload) {
  const response = await post({
    url: "/api/guest-groups",
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถสร้างกลุ่มผู้เข้าร่วมได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถสร้างกลุ่มผู้เข้าร่วมได้");
}

export async function updateGuestGroup(payload) {
  const response = await put({
    url: `/api/guest-groups/${payload.id}`,
    data: payload,
  });

  if (!response) {
    throw new Error("ไม่สามารถอัปเดตกลุ่มผู้เข้าร่วมได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถอัปเดตกลุ่มผู้เข้าร่วมได้");
}

export async function deleteGuestGroup(id) {
  const response = await del({
    url: `/api/guest-groups/${id}`,
  });

  if (!response) {
    throw new Error("ไม่สามารถลบกลุ่มผู้เข้าร่วมได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}