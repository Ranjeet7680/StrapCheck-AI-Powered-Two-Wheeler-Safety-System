const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem("strapcheck_access_token");
}

export function setStoredTokens(access: string, refresh: string): void {
  localStorage.setItem("strapcheck_access_token", access);
  localStorage.setItem("strapcheck_refresh_token", refresh);
}

export function clearStoredTokens(): void {
  localStorage.removeItem("strapcheck_access_token");
  localStorage.removeItem("strapcheck_refresh_token");
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    if (contentType.includes("application/json")) {
      const errData = await response.json().catch(() => null);
      if (errData?.detail) detail = String(errData.detail);
    }
    throw new ApiError(detail, response.status);
  }

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }
  return (await response.text()) as unknown as T;
}
