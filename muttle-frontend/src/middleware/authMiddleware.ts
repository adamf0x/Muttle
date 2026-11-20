import type { User } from '../utils/types';
import api from "../api";
import { accessTokenContext, userContext } from '../utils/context';
import { getAccessToken, setAccessToken } from '../utils/authStore'

export async function authMiddleware({ request, context }: { request: any, context: any }) {
  const url = new URL(request.url);
  const accessToken = url.searchParams.get('token') ?? getAccessToken();

  if (accessToken) {
    setAccessToken(accessToken);
    context.set(accessTokenContext, accessToken);
    const user = await getUserWithAccessToken(accessToken);
    if (user) { 
      context.set(userContext, user);
      return;
    }
    setAccessToken(null);
  }
  
  try {
    const token = await attemptToRefreshSession();
    setAccessToken(token);
    context.set(accessTokenContext, token);
    const user = await getUserWithAccessToken(token);
    context.set(userContext, user);
  } catch {
    context.set(accessTokenContext, null);
    context.set(userContext, null);
    setAccessToken(null);
  }
}

const getUserWithAccessToken = async (token: string): Promise<User | null> => { 
  try {
    const response = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` }});
    return response.data;
  } catch (exception: any) {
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