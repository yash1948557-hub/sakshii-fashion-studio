"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Inbox,
  LogOut,
  MessageCircle,
  Package,
  Phone,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import {
  ORDER_STATUSES,
  buildWhatsAppLink,
  formatINR,
  getEffectivePrice,
  type Enquiry,
  type Order,
  type OrderStatus,
  type Product,
  type StoreSettings,
} from "@/lib/types";
import { useStore } from "@/components/StoreProvider";
import { ProductFormModal } from "./ProductFormModal";

type AdminTab = "products" | "orders" | "enquiries" | "settings";

export function AdminDashboard({
  adminName,
  onLogout,
}: {
  adminName: string;
  onLogout: () => void;
}) {
  const { refreshSettings, notify } = useStore();
  const [tab, setTab] = useState<AdminTab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [settingsForm, setSettingsForm] = useState<StoreSettings | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes, enqRes, setRes] = await Promise.all([
        fetch("/api/products?all=true", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/enquiries", { cache: "no-store" }),
        fetch("/api/settings", { cache: "no-store" }),
      ]);

      if (prodRes.ok) {
        const d = await prodRes.json();
        setProducts(d.products || []);
      }
      if (ordRes.ok) {
        const d = await ordRes.json();
        setOrders(d.orders || []);
      }
      if (enqRes.ok) {
        const d = await enqRes.json();
        setEnquiries(d.enquiries || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettingsForm(d.settings || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleTogglePublish = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !product.published }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      notify(data.product.published ? "Product published live!" : "Moved to drafts.");
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Delete "${product.name}" permanently?`)) return;
    const res = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      notify("Product deleted.");
    }
  };

  const handleOrderStatus = async (orderId: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      notify(`Order marked as ${status}.`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      if (res.ok) {
        const data = await res.json();
        setSettingsForm(data.settings);
        await refreshSettings();
        notify("Contact & Instagram settings updated live!");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleLogoutClick = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    onLogout();
  };

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sand">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-brown font-semibold">
            Owner Dashboard
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-obsidian font-medium">
            Welcome, {adminName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="px-4 py-2 rounded-full border border-sand bg-ivory text-xs font-semibold text-espresso hover:bg-beige inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Store
          </Link>
          <button
            type="button"
            onClick={handleLogoutClick}
            className="px-4 py-2 rounded-full border border-red-200 bg-red-50 text-xs font-semibold text-red-800 hover:bg-red-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 my-6">
        {[
          { label: "Total Products", value: products.length },
          {
            label: "Published Live",
            value: products.filter((p) => p.published).length,
          },
          { label: "Customer Orders", value: orders.length },
          { label: "Order Value", value: formatINR(totalRevenue) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-ivory border border-sand rounded-2xl p-4 sm:p-5"
          >
            <p className="text-[11px] uppercase tracking-wider text-taupe font-medium">
              {stat.label}
            </p>
            <p className="font-serif text-3xl sm:text-4xl font-semibold text-obsidian mt-1">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Mobile-friendly Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
        {[
          { id: "products", label: "Products", icon: ShoppingBag, count: products.length },
          { id: "orders", label: "Orders", icon: Package, count: orders.length },
          { id: "enquiries", label: "Enquiries", icon: Inbox, count: enquiries.length },
          { id: "settings", label: "Settings", icon: Settings },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as AdminTab)}
            className={`px-4 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
              tab === t.id
                ? "bg-obsidian text-cream"
                : "bg-ivory border border-sand text-espresso hover:bg-beige"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
            {typeof t.count === "number" && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  tab === t.id ? "bg-gold text-obsidian" : "bg-beige text-brown"
                }`}
              >
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 bg-beige rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* PRODUCTS TAB */}
          {tab === "products" && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your products..."
                    className="boutique-input pl-10 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setModalOpen(true);
                  }}
                  className="px-6 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 hover:bg-brown transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add New Product
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    className="bg-ivory border border-sand rounded-2xl p-4 flex gap-4"
                  >
                    <img
                      src={product.images[0] || "/images/pastel-pink-lehenga.jpg"}
                      alt={product.name}
                      className="w-24 h-28 rounded-xl object-cover object-top bg-beige shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${
                            product.published
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-beige text-taupe border border-sand"
                          }`}
                        >
                          {product.published ? "Live" : "Draft"}
                        </span>
                        <span className="text-[11px] text-taupe">
                          Stock: {product.stock}
                        </span>
                      </div>

                      <h3 className="font-serif text-lg text-obsidian leading-snug line-clamp-2 mt-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-taupe truncate">{product.category}</p>

                      <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-sm font-semibold text-obsidian">
                          {formatINR(getEffectivePrice(product))}
                        </span>
                        {product.discountPrice &&
                          product.discountPrice < product.price && (
                            <span className="text-xs text-taupe line-through">
                              {formatINR(product.price)}
                            </span>
                          )}
                      </div>

                      <div className="mt-auto pt-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(product);
                            setModalOpen(true);
                          }}
                          className="flex-1 py-1.5 px-2.5 rounded-lg bg-beige hover:bg-sand text-espresso text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(product)}
                          title={product.published ? "Hide from store" : "Publish live"}
                          className="p-1.5 rounded-lg border border-sand hover:bg-beige text-espresso cursor-pointer"
                        >
                          {product.published ? (
                            <EyeOff className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          title="Delete product"
                          className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {tab === "orders" && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="bg-ivory border border-sand rounded-3xl p-12 text-center">
                  <Package className="w-10 h-10 text-taupe mx-auto mb-3" />
                  <p className="font-serif text-2xl text-obsidian">No orders yet</p>
                  <p className="text-sm text-taupe mt-1">
                    When customers place orders at checkout, they will appear right here.
                  </p>
                </div>
              ) : (
                orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-ivory border border-sand rounded-2xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-beige">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-brown font-semibold">
                          {order.orderNumber} ·{" "}
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                        <h3 className="font-serif text-2xl text-obsidian">
                          {order.customerName}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-serif text-2xl font-semibold text-obsidian">
                          {formatINR(order.totalAmount)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          aria-label={`Order status for ${order.orderNumber}`}
                          className="boutique-input py-2 px-3 text-xs font-semibold w-auto"
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-1">
                        <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                          Delivery & Contact
                        </p>
                        <p className="text-espresso">
                          {order.address}, {order.city}, {order.state} - {order.pinCode}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <a
                            href={`tel:${order.mobile.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-brown hover:underline"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            {order.mobile}
                          </a>
                          <a
                            href={buildWhatsAppLink(
                              order.mobile,
                              `Hello ${order.customerName}! Regarding your Sakshii Fashion Studio order ${order.orderNumber} (${order.status}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp Customer
                          </a>
                        </div>
                        {order.notes && (
                          <p className="text-xs text-taupe italic pt-1">
                            Note: {order.notes}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                          Ordered Items
                        </p>
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between gap-2 text-xs">
                            <span className="text-espresso">
                              {item.name} × {item.quantity}
                              {item.size ? ` (${item.size})` : ""}
                              {item.color ? ` · ${item.color}` : ""}
                            </span>
                            <span className="font-semibold shrink-0">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ENQUIRIES TAB */}
          {tab === "enquiries" && (
            <div className="space-y-4">
              {enquiries.length === 0 ? (
                <div className="bg-ivory border border-sand rounded-3xl p-12 text-center">
                  <Inbox className="w-10 h-10 text-taupe mx-auto mb-3" />
                  <p className="font-serif text-2xl text-obsidian">No enquiries yet</p>
                  <p className="text-sm text-taupe mt-1">
                    Messages submitted on the Contact page will appear here.
                  </p>
                </div>
              ) : (
                enquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-ivory border border-sand rounded-2xl p-5 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-serif text-xl text-obsidian font-medium">
                          {enq.name}
                        </p>
                        <p className="text-xs text-taupe">{enq.mobile}</p>
                      </div>
                      <a
                        href={buildWhatsAppLink(
                          enq.mobile,
                          `Hello ${enq.name}! Thank you for contacting Sakshii Fashion Studio.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-full bg-[#25D366] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Reply on WhatsApp
                      </a>
                    </div>
                    <p className="text-sm text-espresso/90 pt-2 border-t border-beige whitespace-pre-line">
                      {enq.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SETTINGS TAB */}
          {tab === "settings" && settingsForm && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-ivory border border-sand rounded-3xl p-6 sm:p-8 max-w-2xl space-y-5"
            >
              <div>
                <h2 className="font-serif text-3xl text-obsidian font-medium">
                  Store Contact & Social Settings
                </h2>
                <p className="text-xs text-taupe mt-1">
                  Updates saved here appear immediately across the public website.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    Contact Mobile Number
                  </label>
                  <input
                    required
                    value={settingsForm.contactPhone}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, contactPhone: e.target.value })
                    }
                    className="boutique-input"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    WhatsApp Number
                  </label>
                  <input
                    required
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className="boutique-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    Instagram Username
                  </label>
                  <input
                    required
                    value={settingsForm.instagramUsername}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        instagramUsername: e.target.value,
                      })
                    }
                    className="boutique-input"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    Instagram Profile Link
                  </label>
                  <input
                    required
                    type="url"
                    value={settingsForm.instagramUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                    }
                    className="boutique-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                  Top Announcement Bar Text
                </label>
                <input
                  value={settingsForm.announcementText}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      announcementText: e.target.value,
                    })
                  }
                  className="boutique-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    Special Offer Title
                  </label>
                  <input
                    value={settingsForm.specialOfferTitle}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        specialOfferTitle: e.target.value,
                      })
                    }
                    className="boutique-input"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                    Offer Code
                  </label>
                  <input
                    value={settingsForm.specialOfferCode}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        specialOfferCode: e.target.value,
                      })
                    }
                    className="boutique-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                  Special Offer Subtitle
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.specialOfferSubtitle}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      specialOfferSubtitle: e.target.value,
                    })
                  }
                  className="boutique-input"
                />
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-8 py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingSettings ? "Saving..." : "Save Settings"}
              </button>
            </form>
          )}
        </>
      )}

      {modalOpen && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => {
            setModalOpen(false);
            setEditingProduct(null);
          }}
          onSaved={(saved) => {
            setProducts((prev) => {
              const exists = prev.some((p) => p.id === saved.id);
              return exists
                ? prev.map((p) => (p.id === saved.id ? saved : p))
                : [saved, ...prev];
            });
            setModalOpen(false);
            setEditingProduct(null);
            notify(
              saved.published
                ? `"${saved.name}" is now live on the store!`
                : `"${saved.name}" saved as draft.`
            );
          }}
        />
      )}
    </div>
  );
}
