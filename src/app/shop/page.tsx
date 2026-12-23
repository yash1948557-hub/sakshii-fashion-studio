import { readDb } from "@/lib/store";
import { ShopCatalog } from "@/components/ShopCatalog";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    section?: string;
    category?: string;
    q?: string;
    tag?: string;
  }>;
}) {
  const sp = await searchParams;
  const db = readDb();
  const published = db.products.filter((p) => p.published);

  return (
    <ShopCatalog
      initialProducts={published}
      initialSection={sp.section}
      initialCategory={sp.category}
      initialQuery={sp.q}
      initialTag={sp.tag}
    />
  );
}
