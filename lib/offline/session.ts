/** True when the visitor carries a Supabase sign-in cookie. */
export const hasSessionCookie = (cookies: Array<{ name: string }>) =>
  cookies.some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));
