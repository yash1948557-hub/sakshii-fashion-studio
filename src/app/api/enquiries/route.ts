import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  mobile: z.string().trim().min(8, "Please enter a valid mobile number").max(25),
  message: z.string().trim().min(4, "Please enter your message").max(1000),
  productName: z.string().trim().max(160).optional(),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const db = readDb();
  return NextResponse.json({ enquiries: db.enquiries });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry" },
      { status: 400 }
    );
  }

  const enquiry = {
    id: `enq-${crypto.randomUUID().slice(0, 8)}`,
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  mutateDb((db) => {
    db.enquiries.unshift(enquiry);
  });

  return NextResponse.json({ enquiry }, { status: 201 });
}
