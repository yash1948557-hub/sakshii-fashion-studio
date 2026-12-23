import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { mutateDb, readDb } from "./store";
import type { AdminUser } from "./types";

export const SESSION_COOKIE_NAME = "sakshii_admin_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(secret, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifySecret(secret: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexKey] = parts;
  if (!salt || !hexKey) return false;
  const keyBuf = Buffer.from(hexKey, "hex");
  const derived = crypto.scryptSync(secret, salt, keyBuf.length);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateRecoveryCode(): string {
  const raw = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `SFS-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function createAdminSession(adminId: string): {
  token: string;
  expiresAt: string;
} {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  mutateDb((db) => {
    db.sessions.push({
      tokenHash,
      adminId,
      expiresAt,
      createdAt: new Date().toISOString(),
    });
  });

  return { token, expiresAt };
}

export function attachSessionCookie(
  res: NextResponse,
  token: string,
  expiresAt: string,
  isHttps = false
) {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps || process.env.FORCE_SECURE_COOKIES === "true",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export function clearSessionCookie(res: NextResponse, isHttps = false) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps || process.env.FORCE_SECURE_COOKIES === "true",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const db = readDb();
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() <= Date.now()) return null;

  const admin = db.admins.find((a) => a.id === session.adminId);
  return admin || null;
}

export async function requireAdmin(): Promise<
  | { admin: AdminUser; errorResponse: null }
  | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Admin login required." },
        { status: 401 }
      ),
    };
  }
  return { admin, errorResponse: null };
}

export function revokeCurrentSession(token: string | undefined): void {
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
  });
}
