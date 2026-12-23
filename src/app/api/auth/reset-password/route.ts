import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateRecoveryCode, hashSecret, verifySecret } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";

const resetSchema = z.object({
  username: z.string().trim().min(1, "Username is required"),
  recoveryCode: z.string().trim().min(6, "Recovery code is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input" },
      { status: 400 }
    );
  }

  const db = readDb();
  const inputName = parsed.data.username.toLowerCase();
  const admin = db.admins.find(
    (a) =>
      a.username.toLowerCase() === inputName ||
      (a.email && a.email.toLowerCase() === inputName)
  );

  if (
    !admin ||
    !verifySecret(parsed.data.recoveryCode.toUpperCase(), admin.recoveryCodeHash)
  ) {
    return NextResponse.json(
      { error: "Invalid username or recovery code." },
      { status: 401 }
    );
  }

  const newRecoveryCode = generateRecoveryCode();
  mutateDb((store) => {
    const target = store.admins.find((a) => a.id === admin.id);
    if (target) {
      target.passwordHash = hashSecret(parsed.data.newPassword);
      target.recoveryCodeHash = hashSecret(newRecoveryCode);
    }
    // Revoke all old sessions after password reset
    store.sessions = store.sessions.filter((s) => s.adminId !== admin.id);
  });

  return NextResponse.json({
    ok: true,
    recoveryCode: newRecoveryCode,
    message:
      "Password updated successfully. Save your new recovery code safely.",
  });
}
