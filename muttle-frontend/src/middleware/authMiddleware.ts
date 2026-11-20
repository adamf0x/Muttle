import type { User } from '../utils/types';
import api from "../api";
import { accessTokenContext, userContext } from '../utils/context';
import { getAccessToken, setAccessToken } from '../utils/authStore'

export async function authMiddleware({ request, context }: { request: any, context: any }) {
  const url = new URL(request.url);
  let queryToken = url.searchParams.get('token');
  if (!queryToken) {
    queryToken = getAccessToken();
  }

  if (queryToken) {
    setAccessToken(queryToken);
    context.set(accessTokenContext, queryToken);
    const user = await getUserWithAccessToken(queryToken);
    if (user) context.set(userContext, user);
  } else {
    try {
      const token = await attemptToRefreshSession();
      context.set(accessTokenContext, token);
      const user = await getUserWithAccessToken(token);
      context.set(userContext, user);
      setAccessToken(token);
    } catch {
      context.set(accessTokenContext, null);
      context.set(userContext, null);
      setAccessToken(null);
    }
  }
}

const getUserWithAccessToken = async (token: string): Promise<User | null> => { 
  try {
    const response = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` }});
    return response.data;
  } catch (exception: any) {
    throw exception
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