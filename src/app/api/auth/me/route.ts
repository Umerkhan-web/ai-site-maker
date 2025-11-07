import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function GET(_req: NextRequest) {
  const session = await getSession();
  return NextResponse.json({ ok: true, user: session.user || null });
}
