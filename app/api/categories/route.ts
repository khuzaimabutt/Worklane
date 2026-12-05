import { NextResponse } from "next/server";
import { withPublicData } from "@/lib/offline/public-data";

export async function GET() {
  const { data: { data } } = await withPublicData(async (sb) => await sb.from("categories").select("*").order("sort_order"));
  return NextResponse.json({ categories: data ?? [] });
}
