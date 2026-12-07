import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { Toaster } from "@/components/ui/toaster";
import { UserProvider } from "@/lib/contexts/user-context";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { isSupabaseUp } from "@/lib/offline/health";
import { hasSessionCookie } from "@/lib/offline/session";
import type { User } from "@/types/database.types";

export const metadata: Metadata = {
  title: "Worklane | Find the right freelancer. Get it done.",
  description: "A portfolio demo marketplace: browse sample services with transparent pricing. Payments are simulated.",
};

async function getCurrentUser(): Promise<User | null> {
  const session = hasSessionCookie(cookies().getAll()); // outside try: marks the page as per-request
  try {
    if (session && !(await isSupabaseUp())) return null;
    const sb = createClient();
    const { data: { user: authUser } } = await sb.auth.getUser();
    if (!authUser) return null;
    const { data } = await sb.from("users").select("*").eq("id", authUser.id).maybeSingle();
    return (data as User) ?? null;
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={fontVariables}>
      <body className="antialiased min-h-screen flex flex-col bg-canvas text-ink">
        <UserProvider initialUser={user}>
          {children}
          <Toaster />
        </UserProvider>
      </body>
    </html>
  );
}
