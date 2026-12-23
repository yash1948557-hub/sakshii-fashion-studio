import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  attachSessionCookie,
  createAdminSession,
  generateRecoveryCode,
  hashSecret,
} from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";

const setupSchema = z.object({
  username: z.string().trim().min(3, "Username must be at least 3 characters").max(60),
  email: z.string().trim().email("Please enter a valid email address").or(z.literal("")).optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128),
});

export async function POST(req: NextRequest) {
  const existing = readDb();
  if (existing.admins.length > 0) {
    return NextResponse.json(
      {
        error:
          "Admin account has already been set up. Public signup is permanently disabled for security.",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = setupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const { username, email = "", password } = parsed.data;
  const recoveryCode = generateRecoveryCode();
  const adminId = `admin-${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  mutateDb((db) => {
    if (db.admins.length > 0) {
      throw new Error("ALREADY_SETUP");
    }
    db.admins.push({
      id: adminId,
      username,
      email,
      passwordHash: hashSecret(password),
      recoveryCodeHash: hashSecret(recoveryCode),
      createdAt,
    });
  });

  const { token, expiresAt } = createAdminSession(adminId);
  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" ||
    req.nextUrl.protocol === "https:";

  const res = NextResponse.json(
    {
      ok: true,
      admin: { id: adminId, username, email, createdAt },
      recoveryCode,
      message:
        "Admin account created! Save your private recovery code in a safe place—it will only be shown once.",
    },
    { status: 201 }
  );
  attachSessionCookie(res, token, expiresAt, isHttps);
  return res;
}
