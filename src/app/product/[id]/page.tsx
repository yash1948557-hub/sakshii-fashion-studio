import { notFound } from "next/navigation";
import { readDb } from "@/lib/store";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const db = readDb();
  const product = db.products.find(
    (p) => (p.id === id || p.slug === id) && p.published
  );

  if (!product) {
    notFound();
  }

  const related = db.products
    .filter((p) => p.published && p.id !== product.id && p.section === product.section)
    .slice(0, 4);

  return <ProductDetailClient product={product} related={related} />;
}
