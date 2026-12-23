"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  buildWhatsAppLink,
  formatINR,
  getDiscountPercent,
  getEffectivePrice,
  type Product,
} from "@/lib/types";
import { useStore } from "./StoreProvider";
import { ProductCard } from "./ProductCard";

export function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, settings } = useStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "");
  const [quantity, setQuantity] = useState(1);

  const effectivePrice = getEffectivePrice(product);
  const discountPercent = getDiscountPercent(product);
  const wished = isWishlisted(product.id);
  const total = effectivePrice * quantity;

  const waMessage = [
    `Hello Sakshii Fashion Studio! I would like to order / enquire about:`,
    `Product: ${product.name}`,
    selectedSize ? `Size: ${selectedSize}` : null,
    selectedColor ? `Color: ${selectedColor}` : null,
    `Quantity: ${quantity}`,
    `Price: ${formatINR(effectivePrice)} each (Total: ${formatINR(total)})`,
  ]
    .filter(Boolean)
    .join("\n");

  const handleBuyNow = () => {
    addToCart(product, {
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      quantity,
      openDrawer: false,
    });
    router.push("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-taupe hover:text-obsidian mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[4/5] w-full rounded-3xl overflow-hidden bg-beige border border-sand">
            <img
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`w-20 h-24 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                    idx === selectedImage
                      ? "border-brown shadow-md"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-brown font-medium mb-2">
            <span>
              {product.section === "fashion"
                ? "Fashion Collection"
                : "Handmade Creations"}
            </span>
            <span>·</span>
            <span>{product.category}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium leading-tight">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3 flex-wrap">
            <span className="text-3xl font-semibold text-obsidian">
              {formatINR(effectivePrice)}
            </span>
            {discountPercent > 0 && (
              <>
                <span className="text-lg text-taupe line-through">
                  {formatINR(product.price)}
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-espresso text-cream">
                  Save {discountPercent}%
                </span>
              </>
            )}
          </div>

          <p className="text-xs text-taupe mt-2 flex items-center gap-1.5">
            {product.stock > 0 ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-700" />
                In stock ({product.stock} available) · Ready for dispatch or custom fitting
              </>
            ) : (
              <>Made to order — crafted fresh on request</>
            )}
          </p>

          <p className="mt-6 text-sm sm:text-base text-espresso/85 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {/* Size Selection */}
          {product.sizes.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs uppercase tracking-[0.18em] text-taupe font-semibold">
                  Select Size
                </span>
                <span className="text-xs text-brown font-medium">{selectedSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? "bg-obsidian text-cream border-obsidian"
                        : "bg-ivory text-espresso border-sand hover:border-brown"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color Selection */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs uppercase tracking-[0.18em] text-taupe font-semibold">
                  Select Color
                </span>
                <span className="text-xs text-brown font-medium">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      selectedColor === color
                        ? "bg-brown text-cream border-brown"
                        : "bg-ivory text-espresso border-sand hover:border-brown"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Subtotal */}
          <div className="mt-7 flex items-center justify-between gap-4 bg-ivory border border-sand rounded-2xl p-4">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-taupe mb-1">
                Quantity
              </span>
              <div className="inline-flex items-center border border-sand rounded-full bg-cream">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-espresso hover:text-brown cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  className="p-2 text-espresso hover:text-brown cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="text-right">
              <span className="block text-[11px] uppercase tracking-wider text-taupe">
                Total Price
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-semibold text-obsidian">
                {formatINR(total)}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 py-4 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors cursor-pointer"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                className="w-14 rounded-full border border-sand bg-ivory flex items-center justify-center hover:border-brown transition-colors cursor-pointer shrink-0"
              >
                <Heart
                  className={`w-5 h-5 ${wished ? "fill-brown text-brown" : "text-espresso"}`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                addToCart(product, {
                  size: selectedSize || undefined,
                  color: selectedColor || undefined,
                  quantity,
                  openDrawer: true,
                })
              }
              className="w-full py-3.5 rounded-full border border-obsidian/25 bg-ivory text-obsidian text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 hover:bg-beige transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Bag
            </button>

            <a
              href={buildWhatsAppLink(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-full bg-[#25D366] hover:bg-[#1fb959] text-white text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order / Enquire on WhatsApp
            </a>
          </div>

          {/* Boutique Promises */}
          <div className="mt-8 pt-6 border-t border-sand grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-taupe">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brown shrink-0" />
              <span>Handcrafted with love</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-brown shrink-0" />
              <span>Safe pan-India shipping</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-brown shrink-0" />
              <span>Quality checked before dispatch</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-sand">
          <h2 className="font-serif text-3xl sm:text-4xl text-obsidian font-medium mb-8">
            You May Also Love
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
