import { NextRequest, NextResponse } from "next/server";
import { appOrigin, authServer } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const client = await authServer();
  let ok = false;
  if (code && client) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    ok = !error;
  }
  return NextResponse.redirect(
    new URL(`/?account=${ok ? "connected" : "unavailable"}`, appOrigin(req)),
    { status: 303, headers: { "Cache-Control": "private, no-store" } },
  );
}
