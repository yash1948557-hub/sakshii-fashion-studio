import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";
import { getEffectivePrice, type Order, type OrderItem } from "@/lib/types";

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(120),
  mobile: z
    .string()
    .trim()
    .min(10, "Enter a valid mobile number")
    .max(20),
  address: z.string().trim().min(5, "Full delivery address is required").max(400),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  pinCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Please enter a valid 6-digit PIN code"),
  notes: z.string().trim().max(500).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        size: z.string().optional(),
        color: z.string().optional(),
      })
    )
    .min(1, "Your cart is empty"),
});

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const db = readDb();
  const sorted = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ orders: sorted });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your order details" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  try {
    const order = mutateDb((db) => {
      const resolvedItems: OrderItem[] = [];
      let totalAmount = 0;

      for (const reqItem of data.items) {
        const prod = db.products.find(
          (p) => p.id === reqItem.productId && p.published
        );
        if (!prod) {
          throw new Error("PRODUCT_NOT_FOUND");
        }
        const unitPrice = getEffectivePrice(prod);
        totalAmount += unitPrice * reqItem.quantity;

        // Decrement stock cleanly without going negative
        prod.stock = Math.max(0, prod.stock - reqItem.quantity);
        prod.updatedAt = now;

        resolvedItems.push({
          productId: prod.id,
          name: prod.name,
          price: unitPrice,
          quantity: reqItem.quantity,
          size: reqItem.size,
          color: reqItem.color,
          image: prod.images[0],
        });
      }

      const orderNumber = `SFS-${String(1001 + db.orders.length)}`;
      const newOrder: Order = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        orderNumber,
        customerName: data.customerName,
        mobile: data.mobile,
        address: data.address,
        city: data.city,
        state: data.state,
        pinCode: data.pinCode,
        items: resolvedItems,
        totalAmount,
        status: "Pending",
        notes: data.notes,
        createdAt: now,
        updatedAt: now,
      };

      db.orders.unshift(newOrder);
      return newOrder;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json(
        { error: "One of the items in your bag is no longer available." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 }
    );
  }
}
