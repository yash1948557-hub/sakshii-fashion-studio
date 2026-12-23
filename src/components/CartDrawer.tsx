"use client";

import Link from "next/link";
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { buildWhatsAppLink, formatINR } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    closeCart,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const waMessage = [
    "Hello Sakshii Fashion Studio! I would like to order:",
    ...cart.map(
      (i, idx) =>
        `${idx + 1}. ${i.name}${i.size ? ` (${i.size})` : ""}${
          i.color ? ` - ${i.color}` : ""
        } × ${i.quantity} = ${formatINR(i.price * i.quantity)}`
    ),
    `Total: ${formatINR(cartSubtotal)}`,
  ].join("\n");

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-obsidian/55 backdrop-blur-xs animate-fade-in"
        onClick={closeCart}
      />

      <aside className="relative w-full max-w-md bg-cream h-full shadow-2xl flex flex-col animate-slide-right">
        <div className="flex items-center justify-between px-6 py-5 border-b border-sand bg-ivory">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brown" />
            <h2 className="font-serif text-2xl font-medium text-obsidian">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="p-2 rounded-full hover:bg-beige text-espresso transition-colors cursor-pointer"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-beige flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-taupe" />
              </div>
              <p className="font-serif text-2xl text-obsidian mb-2">
                Your bag is empty
              </p>
              <p className="text-sm text-taupe mb-6 max-w-xs">
                Explore our handcrafted fashion pieces and handmade festive creations.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-medium hover:bg-brown transition-colors"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => (
                <li
                  key={item.key}
                  className="flex gap-4 bg-ivory p-3 rounded-2xl border border-sand/70"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-24 rounded-xl object-cover object-top bg-beige shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.productId}`}
                        onClick={closeCart}
                        className="font-serif text-base leading-snug text-obsidian hover:text-brown line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="text-taupe hover:text-red-700 p-1 shrink-0 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {(item.size || item.color) && (
                      <p className="text-xs text-taupe mt-1">
                        {[item.size, item.color].filter(Boolean).join(" · ")}
                      </p>
                    )}

                    <div className="mt-auto pt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-sand rounded-full bg-cream">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity - 1)}
                          className="p-1.5 text-espresso hover:text-brown cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-obsidian">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.key, item.quantity + 1)}
                          className="p-1.5 text-espresso hover:text-brown cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-obsidian">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-sand bg-ivory px-6 py-5 space-y-3">
            <div className="flex items-center justify-between text-base">
              <span className="text-taupe">Subtotal</span>
              <span className="font-serif text-2xl font-semibold text-obsidian">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-taupe">
              Shipping & custom fitting details confirmed at checkout or via WhatsApp.
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="w-full py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-medium flex items-center justify-center hover:bg-brown transition-colors"
            >
              Proceed to Checkout
            </Link>
            <a
              href={buildWhatsAppLink(settings.whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full border border-espresso/25 bg-cream text-espresso text-xs uppercase tracking-[0.16em] font-medium flex items-center justify-center gap-2 hover:bg-beige transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              Order via WhatsApp
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
