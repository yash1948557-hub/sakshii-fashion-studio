import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin, requireAdmin } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";
import { slugify } from "@/lib/types";

const patchProductSchema = z.object({
  name: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(2500).optional(),
  price: z.number().finite().positive().optional(),
  discountPrice: z.number().finite().nonnegative().nullable().optional(),
  section: z.enum(["fashion", "handmade"]).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  sizes: z.array(z.string().trim().min(1)).optional(),
  colors: z.array(z.string().trim().min(1)).optional(),
  stock: z.number().int().min(0).optional(),
  images: z.array(z.string().trim().min(1)).min(1).optional(),
  published: z.boolean().optional(),
  featured: z.boolean().optional(),
  newArrival: z.boolean().optional(),
  bestSeller: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const product = db.products.find((p) => p.id === id || p.slug === id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  if (!product.published) {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
  }
  return NextResponse.json({ product });
}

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
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = patchProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update data" },
      { status: 400 }
    );
  }

  const updated = mutateDb((db) => {
    const target = db.products.find((p) => p.id === id);
    if (!target) return null;

    const patch = parsed.data;
    if (patch.name !== undefined) {
      target.name = patch.name;
      target.slug = `${slugify(patch.name)}-${target.id.slice(-4)}`;
    }
    if (patch.description !== undefined) target.description = patch.description;
    if (patch.price !== undefined) target.price = patch.price;
    if (patch.discountPrice !== undefined) {
      target.discountPrice =
        typeof patch.discountPrice === "number" &&
        patch.discountPrice > 0 &&
        patch.discountPrice < target.price
          ? patch.discountPrice
          : null;
    }
    if (patch.section !== undefined) target.section = patch.section;
    if (patch.category !== undefined) target.category = patch.category;
    if (patch.sizes !== undefined) target.sizes = patch.sizes;
    if (patch.colors !== undefined) target.colors = patch.colors;
    if (patch.stock !== undefined) target.stock = patch.stock;
    if (patch.images !== undefined) target.images = patch.images;
    if (patch.published !== undefined) target.published = patch.published;
    if (patch.featured !== undefined) target.featured = patch.featured;
    if (patch.newArrival !== undefined) target.newArrival = patch.newArrival;
    if (patch.bestSeller !== undefined) target.bestSeller = patch.bestSeller;
    target.updatedAt = new Date().toISOString();

    return { ...target };
  });

  if (!updated) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  const removed = mutateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    return true;
  });

  if (!removed) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
