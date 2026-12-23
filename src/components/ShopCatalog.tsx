"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import {
  FASHION_CATEGORIES,
  HANDMADE_CATEGORIES,
  getEffectivePrice,
  type Product,
} from "@/lib/types";
import { ProductCard } from "./ProductCard";

interface ShopCatalogProps {
  initialProducts: Product[];
  initialSection?: string;
  initialCategory?: string;
  initialQuery?: string;
  initialTag?: string;
}

export function ShopCatalog({
  initialProducts,
  initialSection = "all",
  initialCategory = "all",
  initialQuery = "",
  initialTag = "",
}: ShopCatalogProps) {
  const [section, setSection] = useState<string>(initialSection || "all");
  const [category, setCategory] = useState<string>(initialCategory || "all");
  const [query, setQuery] = useState<string>(initialQuery || "");
  const [tag, setTag] = useState<string>(initialTag || "");
  const [sortBy, setSortBy] = useState<"newest" | "price-asc" | "price-desc">("newest");

  const availableCategories = useMemo(() => {
    if (section === "fashion") return [...FASHION_CATEGORIES];
    if (section === "handmade") return [...HANDMADE_CATEGORIES];
    return [...FASHION_CATEGORIES, ...HANDMADE_CATEGORIES];
  }, [section]);

  const filtered = useMemo(() => {
    let list = [...initialProducts];

    if (section === "fashion" || section === "handmade") {
      list = list.filter((p) => p.section === section);
    }

    if (category && category !== "all") {
      const catLower = category.toLowerCase();
      list = list.filter((p) => p.category.toLowerCase() === catLower);
    }

    if (tag === "new") list = list.filter((p) => p.newArrival);
    if (tag === "featured") list = list.filter((p) => p.featured);
    if (tag === "bestseller") list = list.filter((p) => p.bestSeller);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.colors.some((c) => c.toLowerCase().includes(q))
      );
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else {
      list.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return list;
  }, [initialProducts, section, category, tag, query, sortBy]);

  const resetFilters = () => {
    setSection("all");
    setCategory("all");
    setQuery("");
    setTag("");
    setSortBy("newest");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
          Sakshii Fashion Studio
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-obsidian font-medium">
          {section === "fashion"
            ? "Fashion Collection"
            : section === "handmade"
            ? "Handmade Creations"
            : tag === "new"
            ? "New Arrivals"
            : tag === "bestseller"
            ? "Best Sellers"
            : tag === "featured"
            ? "Featured Creations"
            : "Shop All Creations"}
        </h1>
        <p className="text-sm text-taupe mt-2">
          Discover bespoke ethnic wear, designer outfits, and handcrafted home & festive decor.
        </p>
      </div>

      {/* Controls */}
      <div className="bg-ivory border border-sand rounded-3xl p-4 sm:p-6 mb-8 space-y-5">
        <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
          {/* Section Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: "All" },
              { id: "fashion", label: "Fashion Collection" },
              { id: "handmade", label: "Handmade Creations" },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSection(s.id);
                  setCategory("all");
                  setTag("");
                }}
                className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-colors cursor-pointer ${
                  section === s.id
                    ? "bg-obsidian text-cream"
                    : "bg-beige text-espresso hover:bg-sand"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                className="boutique-input pl-10 py-2 text-sm sm:w-56"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-4 h-4 text-taupe absolute left-3.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "newest" | "price-asc" | "price-desc")
                }
                aria-label="Sort products"
                className="boutique-input pl-10 py-2 text-sm cursor-pointer"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
              category === "all"
                ? "border-brown bg-brown text-cream"
                : "border-sand bg-cream text-espresso hover:border-brown/50"
            }`}
          >
            All Categories
          </button>
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer ${
                category.toLowerCase() === cat.toLowerCase()
                  ? "border-brown bg-brown text-cream"
                  : "border-sand bg-cream text-espresso hover:border-brown/50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {(section !== "all" || category !== "all" || query || tag) && (
          <div className="flex items-center justify-between pt-2 border-t border-beige text-xs">
            <span className="text-taupe">
              Showing <strong className="text-obsidian">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "creation" : "creations"}
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-brown hover:text-obsidian font-medium cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-ivory rounded-3xl border border-sand">
          <p className="font-serif text-3xl text-obsidian mb-2">
            No matching creations found
          </p>
          <p className="text-sm text-taupe mb-6">
            Try clearing your filters or searching with another keyword.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-medium hover:bg-brown transition-colors cursor-pointer"
          >
            View All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
