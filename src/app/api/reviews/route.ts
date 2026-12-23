import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mutateDb, readDb } from "@/lib/store";

const reviewSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  rating: z.number().int().min(1).max(5).default(5),
  comment: z.string().trim().min(6).max(600),
  productTag: z.string().trim().max(120).default("Sakshii Boutique Creation"),
});

export async function GET() {
  const db = readDb();
  return NextResponse.json({ reviews: db.reviews });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 }
    );
  }

  const review = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  mutateDb((db) => {
    db.reviews.unshift(review);
  });

  return NextResponse.json({ review }, { status: 201 });
}
