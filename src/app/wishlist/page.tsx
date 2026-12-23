"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import type { Product } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d.products)) setProducts(d.products);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saved = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center max-w-xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
          Saved Favorites
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-obsidian font-medium">
          Your Wishlist
        </h1>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/5] rounded-2xl bg-beige animate-pulse" />
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="text-center py-20 bg-ivory rounded-3xl border border-sand max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-beige flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7 text-taupe" />
          </div>
          <p className="font-serif text-3xl text-obsidian mb-2">
            No saved pieces yet
          </p>
          <p className="text-sm text-taupe mb-6 px-6">
            Tap the heart icon on any outfit or handmade creation to save it here.
          </p>
          <Link
            href="/shop"
            className="inline-flex px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-medium hover:bg-brown transition-colors"
          >
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {saved.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
