import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  attachSessionCookie,
  createAdminSession,
  verifySecret,
} from "@/lib/auth";
import { readDb } from "@/lib/store";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid credentials" },
      { status: 400 }
    );
  }

  const db = readDb();
  if (db.admins.length === 0) {
    return NextResponse.json(
      { error: "Admin account is not set up yet. Please complete initial setup first." },
      { status: 400 }
    );
  }

  const inputName = parsed.data.username.toLowerCase();
  const admin = db.admins.find(
    (a) =>
      a.username.toLowerCase() === inputName ||
      (a.email && a.email.toLowerCase() === inputName)
  );

  if (!admin || !verifySecret(parsed.data.password, admin.passwordHash)) {
    return NextResponse.json(
      { error: "Invalid username or password." },
      { status: 401 }
    );
  }

  const { token, expiresAt } = createAdminSession(admin.id);
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";

  const res = NextResponse.json({
    ok: true,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      createdAt: admin.createdAt,
    },
  });
  attachSessionCookie(res, token, expiresAt, isHttps);
  return res;
}
