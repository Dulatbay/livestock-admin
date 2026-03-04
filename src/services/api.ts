import { loadUser, refreshAccessToken, clearUser } from './auth';

export const API_BASE = import.meta.env.VITE_API_URL ?? '/api';

async function getToken(): Promise<string> {
  let user = loadUser();
  if (!user) throw new Error('Не авторизован');

  if (user.expiresAt - Date.now() < 30_000) {
    try {
      user = await refreshAccessToken(user.refreshToken);
    } catch {
      clearUser();
      window.location.href = '/login';
      throw new Error('Сессия истекла');
    }
  }

  return user.accessToken;
}

export async function apiFetch<T>(
  endpoint: string,
  init?: RequestInit & { auth?: boolean },
): Promise<T> {
  const { auth = true, ...fetchInit } = init ?? {};
  const headers = new Headers(fetchInit.headers);

  if (auth) {
    const token = await getToken();
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...fetchInit,
    headers,
  });

  if (res.status === 401) {
    clearUser();
    window.location.href = '/login';
    throw new Error('Не авторизован');
  }

  if (res.status === 204) return undefined as T;

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(
      (body as { detail?: string })?.detail ?? `Ошибка API (${res.status})`,
    );
  }

  return res.json() as Promise<T>;
}

export function fileUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (path.startsWith('http')) return path;
  return `${API_BASE}/files/${path.replace(/^\/?(files\/)?/, '')}`;
}
