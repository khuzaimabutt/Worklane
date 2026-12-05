/**
 * Tracks whether Supabase is reachable. Safe for both the Node and Edge runtimes
 * (each keeps its own short-lived memory).
 */
const TIMEOUT_MS = 4000;
const UP_TTL_MS = 10_000;
const DOWN_TTL_MS = 15_000;

let upUntil = 0;
let downUntil = 0;

export const isSupabaseConfigured = () =>
  /^https?:\/\//.test(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "") &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const isKnownDown = () => !isSupabaseConfigured() || Date.now() < downUntil;

function markDown() {
  upUntil = 0;
  downUntil = Date.now() + DOWN_TTL_MS;
}

/** 400, 406, 409 and 416 are ordinary query-level answers. Any other error status means the service is not usable. */
const isOutageStatus = (status: number) => status >= 400 && ![400, 406, 409, 416].includes(status);

/** fetch with a hard timeout that covers the response body too. Throws when the service is not usable. */
async function timedFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(input, { ...init, signal: controller.signal });
    if (isOutageStatus(res.status)) throw new Error(`Supabase answered ${res.status}`);
    const empty = res.status === 204 || res.status === 205 || init.method === "HEAD";
    const body = empty ? null : await res.arrayBuffer();
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A fetch for data queries. On an outage it calls onFailure and returns a plain 400,
 * which the Supabase client does not retry.
 */
export function guardedFetch(onFailure: () => void) {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (!isKnownDown()) {
      try {
        return await timedFetch(input, init);
      } catch {
        markDown();
      }
    }
    onFailure();
    return new Response(JSON.stringify({ message: "Database unavailable" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  };
}

/** Cheap cached probe, used where there is no data query to learn from. */
export async function isSupabaseUp(): Promise<boolean> {
  if (isKnownDown()) return false;
  if (Date.now() < upUntil) return true;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  try {
    const res = await timedFetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/categories?select=id&limit=1`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      ...(process.env.NEXT_RUNTIME === "edge" ? {} : { cache: "no-store" as const }),
    });
    if (!res.ok) throw new Error("probe failed");
    upUntil = Date.now() + UP_TTL_MS;
    return true;
  } catch {
    markDown();
    return false;
  }
}
