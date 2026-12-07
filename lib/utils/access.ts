/**
 * The admin flag lives in a row its owner can write to, so it is not enough on its own:
 * the signed-in email must also be on the list the site owner keeps in ADMIN_EMAILS.
 */
export function isOwnerAdmin(email: string | undefined, flag: boolean | null | undefined, list: string | undefined): boolean {
  const mine = email?.toLowerCase();
  if (!flag || !mine || mine.endsWith("@worklane.test")) return false;
  return (list ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(mine);
}

export function isCronCall(header: string | null, secret: string | undefined): boolean {
  return Boolean(secret) && header === `Bearer ${secret}`;
}
