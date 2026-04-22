/** 与登录页写入一致 */
export const AUTH_TOKEN_KEY = "token";

export function getStoredToken(): string {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY)?.trim() ?? "";
  } catch {
    return "";
  }
}
