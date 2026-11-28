import { NextRequest, NextResponse } from "next/server";
import { authServer, appOrigin } from "@/lib/auth";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ action: string }> };
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
export async function GET(req: NextRequest, ctx: Context) {
  const { action } = await ctx.params;
  const client = await authServer();
  if (action === "session") {
    if (!client)
      return NextResponse.json({ enabled: false, email: null }, { headers });
    const { data } = await client.auth.getUser();
    return NextResponse.json(
      { enabled: true, email: data.user?.email ?? null },
      { headers },
    );
  }
  if (action !== "google" && action !== "apple")
    return NextResponse.json(
      { error: "Unknown account action." },
      { status: 404, headers },
    );
  if (!client)
    return NextResponse.json(
      {
        error:
          "Account sign-in is not configured. Your device workspace remains available.",
      },
      { status: 503, headers },
    );
  const { data, error } = await client.auth.signInWithOAuth({
    provider: action,
    options: {
      redirectTo: `${appOrigin(req)}/auth/callback`,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url)
    return NextResponse.redirect(
      new URL("/?account=unavailable", appOrigin(req)),
      303,
    );
  return NextResponse.redirect(data.url, { status: 303, headers });
}
export async function POST(req: NextRequest, ctx: Context) {
  const { action } = await ctx.params;
  if (action !== "signout")
    return NextResponse.json({ error: "Unknown action." }, { status: 404 });
  const origin = req.headers.get("origin");
  if (
    origin &&
    new URL(origin).host !== req.headers.get("host") &&
    new URL(origin).host !== req.headers.get("x-forwarded-host")
  )
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  const client = await authServer();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error)
      return NextResponse.json(
        { error: "Unable to sign out. Try again." },
        { status: 503, headers },
      );
  }
  const res = NextResponse.json({ signedOut: true }, { headers });
  res.cookies.delete("umrah_workspace");
  return res;
}
