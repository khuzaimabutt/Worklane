import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import { isSupabaseConfigured, isSupabaseUp } from "@/lib/offline/health";
import { hasSessionCookie } from "@/lib/offline/session";
import { isOwnerAdmin } from "@/lib/utils/access";

// Note: /seller/[username] is PUBLIC; only /seller/{dashboard,gigs,orders,earnings,analytics,stripe} are protected.
const AUTH_REQUIRED_EXACT = [
  "/dashboard",
  "/messages",
  "/settings",
  "/checkout",
  "/seller/dashboard",
  "/seller/gigs",
  "/seller/orders",
  "/seller/earnings",
  "/seller/analytics",
  "/seller/stripe",
];
const AUTH_REQUIRED_PREFIX = ["/order/"];
const ADMIN_REQUIRED = ["/admin"];

function isAuthRequired(pathname: string): boolean {
  if (AUTH_REQUIRED_EXACT.some((p) => pathname === p || pathname.startsWith(p + "/"))) return true;
  if (AUTH_REQUIRED_PREFIX.some((p) => pathname.startsWith(p))) return true;
  return false;
}

// Pages that only work with a live database.
const ACCOUNT_PAGES = ["/login", "/signup", "/forgot-password", "/become-seller", "/favorites", "/orders"];
// API routes that still answer from sample data, plus cron jobs, which are left alone.
const API_PASS_THROUGH = ["/api/search/suggest", "/api/categories", "/api/cron/"];

function needsDatabase(pathname: string): boolean {
  if (pathname.startsWith("/api/")) return !API_PASS_THROUGH.some((p) => pathname.startsWith(p));
  if (ACCOUNT_PAGES.some((p) => pathname === p || pathname.startsWith(p + "/"))) return true;
  return isAuthRequired(pathname) || ADMIN_REQUIRED.some((p) => pathname.startsWith(p));
}

/** What to serve while the database is unavailable. */
function offlineResponse(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (!needsDatabase(pathname)) return NextResponse.next();
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Sign-in and ordering are unavailable right now." }, { status: 503 });
  }
  const demo = pathname === "/checkout" && searchParams.has("gig") && searchParams.has("pkg");
  const url = request.nextUrl.clone();
  url.pathname = demo ? "/demo-order" : "/unavailable";
  return NextResponse.rewrite(url);
}

export async function middleware(request: NextRequest) {
  if (needsDatabase(request.nextUrl.pathname) || hasSessionCookie(request.cookies.getAll())) {
    if (!(await isSupabaseUp())) return offlineResponse(request);
  } else if (!isSupabaseConfigured()) {
    return NextResponse.next();
  }

  const { response, supabase, user } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (ADMIN_REQUIRED.some((p) => pathname.startsWith(p))) {
    if (!user) return NextResponse.rewrite(new URL("/404", request.url));
    const { data } = await supabase.from("users").select("is_admin").eq("id", user.id).single();
    if (!isOwnerAdmin(user.email, data?.is_admin, process.env.ADMIN_EMAILS)) return NextResponse.rewrite(new URL("/404", request.url));
  }

  if (isAuthRequired(pathname) && !user) {
    const redirect = new URL("/login", request.url);
    redirect.searchParams.set("redirect", pathname + request.nextUrl.search);
    return NextResponse.redirect(redirect);
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
