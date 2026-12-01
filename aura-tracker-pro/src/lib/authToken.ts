const AUTH_TOKEN_KEY = "auth_token";

export function getAuthToken(): string | null {
  try {
    return typeof window !== "undefined"
      ? window.localStorage.getItem(AUTH_TOKEN_KEY)
      : null;
  } catch {
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    if (typeof window !== "undefined" && token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

export function clearAuthToken(): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
}

export function prepareAuthHeaders(headers: Headers): Headers {
  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return headers;
}
