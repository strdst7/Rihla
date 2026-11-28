import { NextRequest, NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "@/db";
import { workspaces } from "@/db/schema";
import { createState, stateSchema, type CompanionState } from "@/lib/model";
import { verifiedUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
const cookie = "umrah_workspace";
const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
const validId = (id?: string) =>
  id &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  )
    ? id
    : null;
function respond(req: NextRequest, row: { id: string; data: CompanionState }) {
  const res = NextResponse.json(row.data, { headers });
  res.cookies.set(cookie, row.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.nextUrl.protocol === "https:",
    path: "/",
    maxAge: 31536000,
  });
  return res;
}
export async function GET(req: NextRequest) {
  try {
    const user = await verifiedUser();
    const existing = validId(req.cookies.get(cookie)?.value);
    if (user) {
      const [account] = await db
        .select()
        .from(workspaces)
        .where(eq(workspaces.accountId, user.id));
      if (account) return respond(req, account);
      if (existing) {
        const [linked] = await db
          .update(workspaces)
          .set({ accountId: user.id, updatedAt: new Date() })
          .where(and(eq(workspaces.id, existing), isNull(workspaces.accountId)))
          .returning();
        if (linked) return respond(req, linked);
      }
    } else if (existing) {
      const [guest] = await db
        .select()
        .from(workspaces)
        .where(and(eq(workspaces.id, existing), isNull(workspaces.accountId)));
      if (guest) return respond(req, guest);
    }
    const id = randomUUID();
    const data = createState();
    const name = user?.user_metadata?.full_name;
    if (typeof name === "string" && name.trim())
      data.profile.name = name.trim().slice(0, 60);
    await db
      .insert(workspaces)
      .values({ id, data, accountId: user?.id ?? null });
    return respond(req, { id, data });
  } catch {
    return NextResponse.json(
      { error: "Your workspace is temporarily unavailable." },
      { status: 503, headers },
    );
  }
}
export async function PUT(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (
      origin &&
      new URL(origin).host !== req.headers.get("host") &&
      new URL(origin).host !== req.headers.get("x-forwarded-host")
    )
      return NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403, headers },
      );
    const id = validId(req.cookies.get(cookie)?.value);
    if (!id)
      return NextResponse.json(
        { error: "Open your workspace first." },
        { status: 401, headers },
      );
    const body = await req.text();
    if (body.length > 160000)
      return NextResponse.json(
        { error: "Workspace is too large." },
        { status: 413, headers },
      );
    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      return NextResponse.json(
        { error: "Invalid request format." },
        { status: 400, headers },
      );
    }
    const parsed = stateSchema.safeParse(json);
    if (!parsed.success)
      return NextResponse.json(
        { error: "Please check your journey details." },
        { status: 400, headers },
      );
    const user = await verifiedUser();
    const allowed = user
      ? eq(workspaces.accountId, user.id)
      : isNull(workspaces.accountId);
    const rows = await db
      .update(workspaces)
      .set({ data: parsed.data, updatedAt: new Date() })
      .where(and(eq(workspaces.id, id), allowed))
      .returning({ id: workspaces.id });
    if (!rows.length)
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404, headers },
      );
    return NextResponse.json({ saved: true }, { headers });
  } catch {
    return NextResponse.json(
      { error: "Could not save changes. Please try again." },
      { status: 500, headers },
    );
  }
}
