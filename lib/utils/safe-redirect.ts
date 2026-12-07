/** Only ever send people to a page on this site after signing in. */
export function safeRedirect(to: string | null | undefined, fallback = "/dashboard"): string {
  if (!to || !/^\/(?![/\\])[^\s\\]*$/.test(to)) return fallback;
  return to;
}
