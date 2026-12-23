import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  const setupRequired = db.admins.length === 0;
  const admin = await getAuthenticatedAdmin();

  if (!admin) {
    return NextResponse.json({
      authenticated: false,
      setupRequired,
      admin: null,
    });
  }

  return NextResponse.json({
    authenticated: true,
    setupRequired: false,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      createdAt: admin.createdAt,
    },
  });
}
