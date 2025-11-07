import { NextRequest, NextResponse } from "next/server";
import { verifyUser } from "@/lib/users";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Missing credentials" }, { status: 400 });
  }
  const ok = await verifyUser(email, password);
  if (!ok) {
    return NextResponse.json({ ok: false, error: "Invalid email or password" }, { status: 401 });
  }
  const session = await getSession();
  session.user = { email };
  await session.save();
  return NextResponse.json({ ok: true, user: { email } });
}
