import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin, requireAdmin } from "@/lib/auth";
import { mutateDb, readDb } from "@/lib/store";
import { slugify, type Product } from "@/lib/types";

const createProductSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(160),
  description: z.string().trim().max(2500).default(""),
  price: z.number().finite().positive("Price must be greater than 0"),
  discountPrice: z.number().finite().nonnegative().nullable().optional(),
  section: z.enum(["fashion", "handmade"]),
  category: z.string().trim().min(2, "Category is required").max(100),
  sizes: z.array(z.string().trim().min(1)).default([]),
  colors: z.array(z.string().trim().min(1)).default([]),
  stock: z.number().int().min(0).default(1),
  images: z.array(z.string().trim().min(1)).min(1, "Please upload at least one product image"),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  newArrival: z.boolean().default(true),
  bestSeller: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const includeAll = sp.get("all") === "true";
  const admin = includeAll ? await getAuthenticatedAdmin() : null;

  const db = readDb();
  let list = db.products;

  // Customers only ever see published products
  if (!admin) {
    list = list.filter((p) => p.published);
  }

  const section = sp.get("section");
  if (section === "fashion" || section === "handmade") {
    list = list.filter((p) => p.section === section);
  }

  const category = sp.get("category");
  if (category && category !== "all") {
    const catLower = category.toLowerCase();
    list = list.filter((p) => p.category.toLowerCase() === catLower);
  }

  const tag = sp.get("tag");
  if (tag === "new") list = list.filter((p) => p.newArrival);
  if (tag === "featured") list = list.filter((p) => p.featured);
  if (tag === "bestseller") list = list.filter((p) => p.bestSeller);

  const q = sp.get("q")?.trim().toLowerCase();
  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.colors.some((c) => c.toLowerCase().includes(q))
    );
  }

  const sorted = [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return NextResponse.json({ products: sorted });
}

export async function POST(req: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const discountPrice =
    typeof data.discountPrice === "number" &&
    data.discountPrice > 0 &&
    data.discountPrice < data.price
      ? data.discountPrice
      : null;

  const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const product: Product = {
    id,
    name: data.name,
    slug: `${slugify(data.name)}-${id.slice(-4)}`,
    description: data.description,
    price: data.price,
    discountPrice,
    section: data.section,
    category: data.category,
    sizes: data.sizes,
    colors: data.colors,
    stock: data.stock,
    images: data.images,
    published: data.published,
    featured: data.featured,
    newArrival: data.newArrival,
    bestSeller: data.bestSeller,
    createdAt: now,
    updatedAt: now,
  };

  mutateDb((db) => {
    db.products.unshift(product);
  });

  return NextResponse.json({ product }, { status: 201 });
}
