// src/lib/session.ts
import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";

export type SessionUser = { email: string };
export type SessionData = { user?: SessionUser };

const sessionOptions: SessionOptions = {
  cookieName: process.env.SESSION_COOKIE_NAME || "ai_site_maker_session",
  password: process.env.SESSION_PASSWORD!, // >= 32 chars
  cookieOptions: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};

export async function getSession() {
  const cookieStore = await cookies(); // 👈 await in your Next.js version
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}
