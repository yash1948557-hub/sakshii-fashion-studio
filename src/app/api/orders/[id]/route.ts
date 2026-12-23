import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutateDb } from "@/lib/store";
import { ORDER_STATUSES } from "@/lib/types";

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid order status" },
      { status: 400 }
    );
  }

  const updated = mutateDb((db) => {
    const order = db.orders.find((o) => o.id === id);
    if (!order) return null;
    order.status = parsed.data.status;
    order.updatedAt = new Date().toISOString();
    return { ...order };
  });

  if (!updated) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const ok = mutateDb((db) => {
    const idx = db.orders.findIndex((o) => o.id === id);
    if (idx === -1) return false;
    db.orders.splice(idx, 1);
    return true;
  });

  if (!ok) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
