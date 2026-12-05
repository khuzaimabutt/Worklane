import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { guardedFetch, isKnownDown } from "./health";
import { sampleClient } from "./sample-client";

export type PublicClient = ReturnType<typeof createClient>;

/**
 * Runs a read-only loader against Supabase. If Supabase is unreachable or errors,
 * runs the same loader again against the bundled sample snapshot.
 */
export async function withPublicData<T>(load: (sb: PublicClient) => Promise<T>): Promise<{ data: T; offline: boolean }> {
  cookies(); // keeps these pages rendered per request, so sample data is never baked in at build time

  if (!isKnownDown()) {
    let failed = false;
    const sb = createClient(guardedFetch(() => (failed = true)));
    try {
      const data = await load(sb);
      if (!failed) return { data, offline: false };
    } catch (error) {
      if (!failed) throw error;
    }
  }

  return { data: await load(sampleClient as unknown as PublicClient), offline: true };
}
