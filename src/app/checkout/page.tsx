"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { buildWhatsAppLink, formatINR, type Order } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, settings } = useStore();
  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          mobile,
          address,
          city,
          state: stateName,
          pinCode,
          notes: notes || undefined,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not place order. Please check your details.");
        return;
      }
      setConfirmedOrder(data.order);
      clearCart();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const waConfirmMessage = [
      `Hello Sakshii Fashion Studio! I just placed an order.`,
      `Order No: ${confirmedOrder.orderNumber}`,
      `Name: ${confirmedOrder.customerName}`,
      `Mobile: ${confirmedOrder.mobile}`,
      `Items:`,
      ...confirmedOrder.items.map(
        (i, idx) =>
          `${idx + 1}. ${i.name}${i.size ? ` (${i.size})` : ""}${
            i.color ? ` - ${i.color}` : ""
          } × ${i.quantity} = ${formatINR(i.price * i.quantity)}`
      ),
      `Total: ${formatINR(confirmedOrder.totalAmount)}`,
      `Address: ${confirmedOrder.address}, ${confirmedOrder.city}, ${confirmedOrder.state} - ${confirmedOrder.pinCode}`,
    ].join("\n");

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-ivory border border-sand rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8 text-emerald-700" />
          </div>
          <p className="text-xs uppercase tracking-[0.26em] text-brown font-semibold mb-2">
            Order Received
          </p>
          <h1 className="font-serif text-4xl text-obsidian font-medium">
            Thank You, {confirmedOrder.customerName}!
          </h1>
          <p className="text-sm text-taupe mt-3">
            Your order <strong className="text-obsidian">{confirmedOrder.orderNumber}</strong>{" "}
            has been saved. Sakshi will confirm delivery & payment details with you shortly.
          </p>

          <div className="mt-7 bg-cream border border-sand/80 rounded-2xl p-5 text-left space-y-2.5 text-sm">
            {confirmedOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-3">
                <span className="text-espresso">
                  {item.name} × {item.quantity}
                  {item.size ? ` (${item.size})` : ""}
                </span>
                <span className="font-semibold text-obsidian shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-sand flex justify-between text-base font-semibold text-obsidian">
              <span>Total Amount</span>
              <span>{formatINR(confirmedOrder.totalAmount)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={buildWhatsAppLink(settings.whatsappNumber, waConfirmMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1fb959] text-white text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Confirm on WhatsApp
            </a>
            <Link
              href="/shop"
              className="px-7 py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-semibold hover:bg-brown transition-colors"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-ivory border border-sand rounded-3xl p-10">
          <ShoppingBag className="w-10 h-10 text-taupe mx-auto mb-4" />
          <h1 className="font-serif text-3xl text-obsidian mb-2">
            Your shopping bag is empty
          </h1>
          <p className="text-sm text-taupe mb-6">
            Add your favorite outfits or handmade decor pieces before checking out.
          </p>
          <Link
            href="/shop"
            className="inline-flex px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-semibold hover:bg-brown transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
          Complete Your Order
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-obsidian font-medium">
          Checkout
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-ivory border border-sand rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <h2 className="font-serif text-2xl text-obsidian font-medium border-b border-beige pb-3">
            Delivery Details
          </h2>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Customer Name *
              </label>
              <input
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                Mobile Number *
              </label>
              <input
                required
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                className="boutique-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
              Full Address *
            </label>
            <textarea
              required
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Flat No., Street, Landmark, Area"
              className="boutique-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                City *
              </label>
              <input
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                State *
              </label>
              <input
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                PIN Code *
              </label>
              <input
                required
                pattern="\d{6}"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ""))}
                placeholder="6-digit PIN"
                className="boutique-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
              Custom Measurements / Order Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any custom fitting request, gift note, or delivery preference..."
              className="boutique-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.22em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? "Placing Your Order..."
              : `Place Order · ${formatINR(cartSubtotal)}`}
          </button>

          <p className="text-xs text-taupe flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brown" />
            Payment (UPI / Bank / COD) confirmed directly with Sakshii Fashion Studio
          </p>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-ivory border border-sand rounded-3xl p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl text-obsidian font-medium border-b border-beige pb-3">
            Order Summary
          </h2>

          <ul className="space-y-4 max-h-96 overflow-y-auto pr-1">
            {cart.map((item) => (
              <li key={item.key} className="flex gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 rounded-xl object-cover object-top bg-beige shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-base text-obsidian leading-snug line-clamp-2">
                    {item.name}
                  </p>
                  <p className="text-xs text-taupe mt-0.5">
                    {[
                      `Qty: ${item.quantity}`,
                      item.size,
                      item.color,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <span className="text-sm font-semibold text-obsidian shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-sand pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-taupe">
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-taupe">
              <span>Shipping</span>
              <span>Confirmed on WhatsApp</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-beige">
              <span className="text-base font-semibold text-obsidian">Total</span>
              <span className="font-serif text-3xl font-semibold text-obsidian">
                {formatINR(cartSubtotal)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
