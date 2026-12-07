"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import { safeRedirect } from "@/lib/utils/safe-redirect";

function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const asked = search.get("redirect");
  const redirect = safeRedirect(asked);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(email: string, password: string, to: string) {
    setError(null);
    setLoading(true);
    const sb = createClient();
    const { error: err } = await sb.auth.signInWithPassword({ email, password });
    if (err) {
      setLoading(false);
      setError(err.message);
      return;
    }
    router.push(to);
    router.refresh();
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    signIn(email, password, redirect);
  }

  return (
    <div>
      <div className="mb-6 border-b border-dashed border-ink/25 pb-6">
        <p className="mb-3 font-hand text-2xl text-brand-accent">just looking around?</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.email}
              type="button"
              disabled={loading}
              onClick={() => signIn(a.email, a.password, asked ? redirect : a.home)}
              className="h-11 rounded-full border border-ink/25 bg-white text-sm font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white disabled:opacity-60"
            >
              {a.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-subtle">Shared demo accounts. Orders and payments are pretend.</p>
      </div>
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-ink mb-1.5">Email</label>
        <Input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <label className="text-sm font-medium text-ink">Password</label>
          <Link href="/forgot-password" className="text-xs font-medium text-brand-primary-dark hover:underline">
            Forgot?
          </Link>
        </div>
        <Input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error && (
        <p className="text-sm text-error bg-error/5 border border-error/20 rounded-md px-3 py-2">{error}</p>
      )}
      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-md bg-brand-primary text-white text-sm font-semibold hover:bg-brand-primary-dark transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Sign in
      </button>
    </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="paper min-h-screen flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-heading text-4xl text-brand-primary">
            Worklane
          </Link>
        </div>
        <div className="relative bg-white p-7 sm:p-8 shadow-card-hover">
          <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-2" aria-hidden />
          <h1 className="font-heading text-4xl text-ink text-center mb-1.5">Welcome back</h1>
          <p className="text-sm text-ink-subtle text-center mb-6">Sign in to your Worklane account.</p>
          <Suspense fallback={<Loader2 className="w-6 h-6 animate-spin mx-auto text-ink-faint" />}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="text-sm text-center text-ink-muted mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="font-semibold text-brand-primary-dark hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
