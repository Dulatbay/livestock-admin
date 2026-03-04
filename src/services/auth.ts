import type { AuthUser, JwtPayload, KeycloakTokenResponse } from '@/types/auth';

const KEYCLOAK_URL =
  import.meta.env.VITE_KEYCLOAK_URL ??
  '/auth/realms/livestock/protocol/openid-connect/token';
const CLIENT_ID = import.meta.env.VITE_KEYCLOAK_CLIENT_ID ?? 'livestock';
const KEYCLOAK_CLIENT = 'livestock';

const STORAGE_KEY = 'luk_admin_auth';

function decodeJwt(token: string): JwtPayload {
  const base64 = token.split('.')[1];
  const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(json) as JwtPayload;
}

function extractUser(data: KeycloakTokenResponse): AuthUser {
  const payload = decodeJwt(data.access_token);
  const clientAccess = payload.resource_access?.[KEYCLOAK_CLIENT];
  const roles = clientAccess?.roles ?? [];

  return {
    username: payload.preferred_username,
    name: payload.name ?? payload.preferred_username,
    roles,
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
}

export function isAdmin(user: AuthUser): boolean {
  return user.roles.some(
    (r) =>
      r === 'ADMIN' ||
      r === 'OPERATOR' ||
      r === 'admin' ||
      r === 'operator',
  );
}

export async function login(
  username: string,
  password: string,
): Promise<AuthUser> {
  const body = new URLSearchParams({
    username,
    password,
    client_id: CLIENT_ID,
    grant_type: 'password',
  });

  const res = await fetch(KEYCLOAK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) {
    if (res.status === 401) throw new Error('Неверный логин или пароль');
    throw new Error(`Ошибка авторизации (${res.status})`);
  }

  const data = (await res.json()) as KeycloakTokenResponse;
  const user = extractUser(data);

  if (!isAdmin(user)) {
    throw new Error('У вас нет прав администратора');
  }

  saveUser(user);
  return user;
}

export async function refreshAccessToken(
  refreshToken: string,
): Promise<AuthUser> {
  const body = new URLSearchParams({
    client_id: CLIENT_ID,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const res = await fetch(KEYCLOAK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!res.ok) throw new Error('Сессия истекла, войдите снова');

  const data = (await res.json()) as KeycloakTokenResponse;
  const user = extractUser(data);
  saveUser(user);
  return user;
}

export function saveUser(user: AuthUser): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function loadUser(): AuthUser | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const user = JSON.parse(raw) as AuthUser;
    if (user.expiresAt < Date.now()) return null;
    return user;
  } catch {
    return null;
  }
}

export function clearUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}
