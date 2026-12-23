"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import {
  formatINR,
  getDiscountPercent,
  getEffectivePrice,
  type Product,
} from "@/lib/types";
import { useStore } from "./StoreProvider";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product);
  const wished = isWishlisted(product.id);
  const imgSrc = product.images[0] || "/images/pastel-pink-lehenga.jpg";

  return (
    <article className="group flex flex-col bg-ivory rounded-2xl overflow-hidden border border-sand/70 hover:border-brown/35 hover:shadow-[0_18px_40px_-20px_rgba(42,28,19,0.28)] transition-all duration-300">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-beige">
        <Link href={`/product/${product.id}`} className="block w-full h-full">
          <img
            src={imgSrc}
            alt={product.name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discountPercent > 0 && (
            <span className="bg-obsidian text-cream text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full">
              {discountPercent}% Off
            </span>
          )}
          {product.newArrival && discountPercent === 0 && (
            <span className="bg-ivory/95 text-espresso text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full border border-sand">
              New
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-brown text-cream text-[11px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full">
              Made to Order
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-ivory/90 backdrop-blur-sm border border-sand/80 flex items-center justify-center text-espresso hover:bg-obsidian hover:text-cream hover:border-obsidian transition-colors shadow-sm"
        >
          <Heart className={`w-4 h-4 ${wished ? "fill-brown text-brown group-hover:text-brown" : ""}`} />
        </button>

        {/* Quick Add Bar */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hidden sm:block">
          <button
            type="button"
            onClick={() => addToCart(product, { openDrawer: true })}
            className="w-full py-2.5 px-4 rounded-full bg-obsidian/92 backdrop-blur-sm text-cream text-xs font-medium tracking-widest uppercase flex items-center justify-center gap-2 hover:bg-brown transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
          </button>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-[11px] uppercase tracking-[0.14em] text-taupe font-medium mb-1">
          {product.category}
        </p>
        <Link
          href={`/product/${product.id}`}
          className="font-serif text-lg sm:text-[19px] leading-snug text-obsidian hover:text-brown transition-colors line-clamp-2 mb-2.5"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-beige">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-base font-semibold text-obsidian">
              {formatINR(effectivePrice)}
            </span>
            {discountPercent > 0 && (
              <span className="text-xs text-taupe line-through">
                {formatINR(product.price)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => addToCart(product, { openDrawer: true })}
            aria-label={`Add ${product.name} to bag`}
            className="sm:hidden w-8 h-8 rounded-full bg-obsidian text-cream flex items-center justify-center hover:bg-brown transition-colors shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
