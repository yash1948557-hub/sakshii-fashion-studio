import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";

const settingsSchema = z.object({
  brandName: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().min(2).max(160).optional(),
  contactPhone: z.string().trim().min(6).max(30).optional(),
  whatsappNumber: z.string().trim().min(6).max(30).optional(),
  instagramUsername: z.string().trim().min(1).max(80).optional(),
  instagramUrl: z.string().trim().url("Enter a valid Instagram URL").optional(),
  announcementText: z.string().trim().max(240).optional(),
  specialOfferTitle: z.string().trim().max(120).optional(),
  specialOfferSubtitle: z.string().trim().max(300).optional(),
  specialOfferCode: z.string().trim().max(40).optional(),
  businessHours: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
});

export async function GET() {
  const db = readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings" },
      { status: 400 }
    );
  }

  const updated = mutateDb((db) => {
    db.settings = {
      ...db.settings,
      ...parsed.data,
    };
    return { ...db.settings };
  });

  return NextResponse.json({ settings: updated });
}
