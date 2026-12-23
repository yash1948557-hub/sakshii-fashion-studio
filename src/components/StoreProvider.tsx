"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getEffectivePrice, type Product, type StoreSettings } from "@/lib/types";
import { CheckCircle2, X } from "lucide-react";

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size?: string;
  color?: string;
  quantity: number;
  maxStock: number;
}

const FALLBACK_SETTINGS: StoreSettings = {
  brandName: "Sakshii Fashion Studio",
  tagline: "Fashion • Creativity • Handmade",
  contactPhone: "+91 8830305810",
  whatsappNumber: "+91 8830305810",
  instagramUsername: "Sakshi_fashion2",
  instagramUrl: "https://www.instagram.com/Sakshi_fashion2/",
  announcementText:
    "Festive & Custom Order Bookings Open • Pan-India Shipping • Direct WhatsApp Support",
  specialOfferTitle: "Festive Boutique Privilege",
  specialOfferSubtitle:
    "Enjoy bespoke tailoring guidance and complimentary gift wrapping on handcrafted decor & custom outfits.",
  specialOfferCode: "SAKSHII10",
  businessHours: "Mon – Sun · 10:00 AM – 8:30 PM",
  location: "India · Shipping Nationwide",
};

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  settings: StoreSettings;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, opts?: { size?: string; color?: string; quantity?: number; openDrawer?: boolean }) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, name?: string) => void;
  isWishlisted: (productId: string) => boolean;
  cartCount: number;
  cartSubtotal: number;
  refreshSettings: () => Promise<void>;
  notify: (message: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(FALLBACK_SETTINGS);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // Keep fallback settings silently
    }
  }, []);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("sakshii_cart");
      const savedWishlist = localStorage.getItem("sakshii_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
    void refreshSettings();
  }, [refreshSettings]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("sakshii_cart", JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("sakshii_wishlist", JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  const addToCart = useCallback(
    (
      product: Product,
      opts?: { size?: string; color?: string; quantity?: number; openDrawer?: boolean }
    ) => {
      const size = opts?.size ?? product.sizes[0];
      const color = opts?.color ?? product.colors[0];
      const quantity = Math.max(1, opts?.quantity ?? 1);
      const key = `${product.id}__${size || ""}__${color || ""}`;
      const price = getEffectivePrice(product);

      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(Math.max(product.stock, 10), i.quantity + quantity), price }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            price,
            image: product.images[0] || "/images/pastel-pink-lehenga.jpg",
            size,
            color,
            quantity,
            maxStock: Math.max(product.stock, 10),
          },
        ];
      });

      if (opts?.openDrawer !== false) {
        setIsCartOpen(true);
      } else {
        notify(`Added "${product.name}" to your bag`);
      }
    },
    [notify]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(Math.max(i.maxStock, 10), quantity) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, name?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          notify(name ? `Removed "${name}" from wishlist` : "Removed from wishlist");
          return prev.filter((id) => id !== productId);
        }
        notify(name ? `Saved "${name}" to wishlist` : "Saved to wishlist");
        return [...prev, productId];
      });
    },
    [notify]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        settings,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        cartCount,
        cartSubtotal,
        refreshSettings,
        notify,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 bg-obsidian text-cream px-5 py-3 rounded-full shadow-2xl border border-gold/30 text-sm animate-fade-up max-w-[92vw]"
        >
          <CheckCircle2 className="w-4 h-4 text-gold shrink-0" />
          <span className="truncate">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-sand/70 hover:text-cream ml-1"
            aria-label="Close notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
