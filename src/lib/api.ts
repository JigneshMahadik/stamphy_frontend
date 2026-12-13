const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const AUTH_TOKEN_STORAGE_KEY = 'stamphy_auth_token';

export function getStoredAuthToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string): void {
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function clearStoredAuthToken(): void {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export interface ApiResult<T> {
  ok: boolean;
  error?: string;
  data?: T;
}

export async function apiRequest<T extends { ok?: boolean; error?: string }>(
  path: string,
  options: RequestInit = {}
): Promise<T & { ok: boolean; error?: string }> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getStoredAuthToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const json = (await res.json().catch(() => ({}))) as T & {
      ok?: boolean;
      error?: string;
    };

    if (!res.ok || json.ok === false) {
      return {
        ...json,
        ok: false,
        error: json.error || `Request failed (${res.status})`,
      };
    }

    return {
      ...json,
      ok: true,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Unable to reach Stamphy backend service.',
    } as T & { ok: boolean; error?: string };
  }
}
