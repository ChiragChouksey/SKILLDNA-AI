const API_BASE = import.meta.env.VITE_API_BASE_URL?.trim() || '';

const TOKEN_STORAGE_KEY = 'skilldna_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string, rememberMe = true): void {
  clearStoredToken();
  if (rememberMe) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: Array<{ path: string; message: string }>;

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    details?: Array<{ path: string; message: string }>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const payload = await res.json().catch(() => null);

  if (!res.ok || !payload?.success) {
    if (res.status === 401 && token) {
      // Session expired or was revoked server-side: clear it and let AuthContext react.
      clearStoredToken();
      window.dispatchEvent(new Event('skilldna:unauthorized'));
    }
    const errObj = payload?.error;
    throw new ApiError(
      res.status,
      errObj?.message || `Request failed with status ${res.status}`,
      errObj?.code || 'REQUEST_FAILED',
      errObj?.details
    );
  }

  return payload.data as T;
}
