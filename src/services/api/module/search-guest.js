import { post,get,put,del } from "../config"; 

export async function searchForGuest(id) {
  const response = await get({
    url: `/api/search-for-guest/${id}`,
  });
  return response;
}

