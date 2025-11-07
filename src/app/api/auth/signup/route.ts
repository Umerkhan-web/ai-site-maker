import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/users";
import { getSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password || password.length < 6) {
      return NextResponse.json({ ok: false, error: "Invalid email or password (min 6 chars)." }, { status: 400 });
    }
    await createUser(email, password);
    const session = await getSession();
    session.user = { email };
    await session.save();
    return NextResponse.json({ ok: true, user: { email } });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message || "Signup error" }, { status: 400 });
  }
}
