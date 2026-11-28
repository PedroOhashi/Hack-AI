import type { AuthTokens } from '@hackai/shared';
import { getApiUrl } from './config';
import * as session from './session';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

async function request(path: string, options: RequestOptions, token?: string | null) {
  return fetch(`${getApiUrl()}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

let refreshing: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  refreshing ??= (async () => {
    const refreshToken = await session.getRefreshToken();
    if (!refreshToken) return false;
    const res = await request('/auth/refresh', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    });
    if (!res.ok) {
      await session.clearTokens();
      return false;
    }
    const tokens = (await res.json()) as AuthTokens;
    await session.saveTokens(tokens);
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/**
 * Cliente da API. Envia o access token automaticamente e tenta renovar
 * via refresh token uma vez quando recebe 401.
 */
export async function api<T = void>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const auth = options.auth !== false;
  let token = auth ? await session.getAccessToken() : null;
  let res = await request(path, options, token);

  if (res.status === 401 && auth && (await tryRefresh())) {
    token = await session.getAccessToken();
    res = await request(path, options, token);
  }

  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => undefined);
  if (!res.ok) {
    const message = (data as { message?: string | string[] } | undefined)?.message;
    throw new ApiError(
      res.status,
      Array.isArray(message) ? message.join(' ') : (message ?? 'Erro na requisição.'),
      data,
    );
  }
  return data as T;
}
