import { post,get,put,del } from "../config";


export async function createEventTable(payload) {
  const response = await post({
    url: "/api/event-tables",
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
  throw data || new Error("สร้างโต๊ะไม่สำเร็จ");
}

export async function updateEventTable(payload) {
  const response = await put({
    url: "/api/event-tables/bulk",
    data: payload,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}

export async function deleteEventTableBulk(payload) {
  const response = await del({
    url: "/api/event-tables/bulk",
    data: payload,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}

export async function updateEventTableById(id,payload){
  const response = await put({
    url: `/api/event-tables/${id}`,
    data: payload,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}

export async function deleteEventTableById(id){
  const response = await del({
    url: `/api/event-tables/${id}`,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}

export async function getEventTableById(id){
  const response = await get({
    url: `/api/event-tables/${id}`,
  });
  
  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }
  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }
}

export async function getEventTables(eventId = null){
  const url = `/api/event-tables/all/${eventId}`
    
  const response = await get({
    url: url,
  });

  if (!response) {
    throw new Error("ไม่สามารถติดต่อเซิร์ฟเวอร์ได้");
  }

  const { status, data } = response;

  if (status >= 200 && status < 300) {
    return data;
  }

  throw data || new Error("ไม่สามารถดึงข้อมูลโต๊ะได้");
}


