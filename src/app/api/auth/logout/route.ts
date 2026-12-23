import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionCookie,
  revokeCurrentSession,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  revokeCurrentSession(token);
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";

  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res, isHttps);
  return res;
}
