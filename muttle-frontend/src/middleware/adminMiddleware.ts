import type { User } from "../utils/types";
import api from "../api";
import { redirect } from "react-router";

export async function adminMiddleware({ request, context }: { request: any, context: any }) {
  const url = new URL(request.url);
  const queryToken = url.searchParams.get('token');

  let user: User | null = null;
  let token: string | null = null;

  if (queryToken) {
    user = await getUserWithAccessToken(queryToken);
  } else {
    try {
      token = await attemptToRefreshSession();
      user = await getUserWithAccessToken(token);
    } catch {
      throw redirect("/");
    }
  }

  if (!user) {
    throw redirect("/");
  }

  if (user.role !== "admin") {
    throw new Response("Forbidden", { status: 403 })
  }
}

const getUserWithAccessToken = async (token: string): Promise<User | null> => { 
  try {
    const response = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` }});
    return response.data;
  } catch {
    return null; 
  }
}

const attemptToRefreshSession = async (): Promise<string> => {
  try {
    const response = await api.get('/auth/refresh-session');
    return response.data;
  } catch (exception: any) {
    throw exception
  }
}