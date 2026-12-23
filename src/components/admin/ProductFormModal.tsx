"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Star, Trash2, UploadCloud, X } from "lucide-react";
import {
  FASHION_CATEGORIES,
  HANDMADE_CATEGORIES,
  type Product,
  type ProductSection,
} from "@/lib/types";

const COMMON_SIZES = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "Free Size",
  "Custom",
  "Standard",
];

export function ProductFormModal({
  initialProduct,
  onClose,
  onSaved,
}: {
  initialProduct: Product | null;
  onClose: () => void;
  onSaved: (product: Product) => void;
}) {
  const isEditing = Boolean(initialProduct);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);

  const [name, setName] = useState(initialProduct?.name || "");
  const [description, setDescription] = useState(initialProduct?.description || "");
  const [price, setPrice] = useState(initialProduct ? String(initialProduct.price) : "");
  const [discountPrice, setDiscountPrice] = useState(
    initialProduct?.discountPrice ? String(initialProduct.discountPrice) : ""
  );
  const [section, setSection] = useState<ProductSection>(
    initialProduct?.section || "fashion"
  );
  const [category, setCategory] = useState(
    initialProduct?.category || FASHION_CATEGORIES[0]
  );
  const [sizes, setSizes] = useState<string[]>(initialProduct?.sizes || ["S", "M", "L", "XL"]);
  const [customSize, setCustomSize] = useState("");
  const [colorsText, setColorsText] = useState(
    initialProduct?.colors?.join(", ") || ""
  );
  const [stock, setStock] = useState(
    initialProduct ? String(initialProduct.stock) : "5"
  );
  const [images, setImages] = useState<string[]>(initialProduct?.images || []);
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [newArrival, setNewArrival] = useState(initialProduct?.newArrival ?? true);
  const [bestSeller, setBestSeller] = useState(initialProduct?.bestSeller ?? false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoryList =
    section === "fashion" ? FASHION_CATEGORIES : HANDMADE_CATEGORIES;

  const handleSectionChange = (next: ProductSection) => {
    setSection(next);
    const list = next === "fashion" ? FASHION_CATEGORIES : HANDMADE_CATEGORIES;
    if (!(list as readonly string[]).includes(category)) {
      setCategory(list[0]);
    }
  };

  const uploadFiles = async (fileList: FileList | null): Promise<string[]> => {
    if (!fileList || fileList.length === 0) return [];
    const formData = new FormData();
    Array.from(fileList).forEach((f) => formData.append("files", f));

    setUploading(true);
    setError(null);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Image upload failed.");
        return [];
      }
      return Array.isArray(data.urls) ? data.urls : [];
    } catch {
      setError("Network error while uploading image.");
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const urls = await uploadFiles(e.target.files);
    if (urls.length > 0) setImages((prev) => [...prev, ...urls]);
    e.target.value = "";
  };

  const handleReplaceImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (replaceIndex === null) return;
    const urls = await uploadFiles(e.target.files);
    if (urls[0]) {
      setImages((prev) =>
        prev.map((img, i) => (i === replaceIndex ? urls[0] : img))
      );
    }
    setReplaceIndex(null);
    e.target.value = "";
  };

  const toggleSize = (s: string) => {
    setSizes((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim();
    if (!trimmed) return;
    if (!sizes.includes(trimmed)) setSizes((prev) => [...prev, trimmed]);
    setCustomSize("");
  };

  const saveProduct = async (publishState: boolean) => {
    setError(null);
    if (images.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }
    if (!name.trim()) {
      setError("Product name is required.");
      return;
    }
    const priceNum = Number(price);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Please enter a valid price in ₹.");
      return;
    }
    const discountNum = discountPrice.trim() ? Number(discountPrice) : null;
    if (discountNum !== null && (!Number.isFinite(discountNum) || discountNum < 0)) {
      setError("Please enter a valid discount price.");
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: priceNum,
      discountPrice: discountNum && discountNum < priceNum ? discountNum : null,
      section,
      category,
      sizes,
      colors: colorsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      images,
      published: publishState,
      featured,
      newArrival,
      bestSeller,
    };

    setSaving(true);
    try {
      const url = isEditing
        ? `/api/products/${initialProduct!.id}`
        : "/api/products";
      const method = isEditing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save product.");
        return;
      }
      onSaved(data.product);
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-obsidian/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-cream w-full sm:max-w-3xl max-h-[94vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-ivory border-b border-sand">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-brown font-semibold">
              {isEditing ? "Edit Listing" : "Add New Creation"}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-obsidian font-medium">
              {isEditing ? initialProduct?.name : "Upload Product"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-beige text-espresso cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-6">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
              {error}
            </div>
          )}

          {/* IMAGE UPLOAD SECTION */}
          <div className="bg-ivory border border-sand rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-obsidian">
                  Product Photos *
                </h3>
                <p className="text-xs text-taupe">
                  Upload directly from mobile gallery or computer (JPG, JPEG, PNG, WEBP)
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="px-4 py-2 rounded-full bg-obsidian text-cream text-xs font-medium inline-flex items-center gap-2 hover:bg-brown transition-colors cursor-pointer disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ImagePlus className="w-4 h-4" />
                )}
                {uploading ? "Uploading..." : "Add Photos"}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={handleAddImages}
              className="hidden"
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={handleReplaceImage}
              className="hidden"
            />

            {images.length === 0 ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-10 border-2 border-dashed border-sand hover:border-brown rounded-2xl bg-cream/60 flex flex-col items-center justify-center gap-2 text-taupe hover:text-brown transition-colors cursor-pointer"
              >
                <UploadCloud className="w-8 h-8" />
                <span className="text-sm font-medium">
                  Tap to choose photos from your phone or computer
                </span>
                <span className="text-xs">Multiple images supported · Max 8MB each</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((src, idx) => (
                  <div
                    key={`${src}-${idx}`}
                    className="group relative aspect-[4/5] rounded-xl overflow-hidden border border-sand bg-beige"
                  >
                    <img
                      src={src}
                      alt={`Product preview ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                    {idx === 0 && (
                      <span className="absolute top-2 left-2 bg-obsidian/85 text-cream text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 fill-gold text-gold" />
                        Cover
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-obsidian/85 to-transparent flex items-center justify-center gap-1.5">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setImages((prev) => {
                              const copy = [...prev];
                              const [picked] = copy.splice(idx, 1);
                              return [picked, ...copy];
                            })
                          }
                          title="Set as main cover"
                          className="p-1.5 rounded-full bg-ivory/90 text-obsidian hover:bg-gold cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceIndex(idx);
                          replaceInputRef.current?.click();
                        }}
                        title="Replace photo"
                        className="p-1.5 rounded-full bg-ivory/90 text-obsidian hover:bg-gold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="Delete photo"
                        className="p-1.5 rounded-full bg-ivory/90 text-red-700 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* NAME & DESCRIPTION */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Product Name *
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ivory Pearl Embroidered Kurti"
                className="boutique-input"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Product Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Fabric, handmade work details, custom sizing availability, care tips..."
                className="boutique-input"
              />
            </div>
          </div>

          {/* PRICE & STOCK */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Price (₹) *
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1999"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Discount Price (₹)
              </label>
              <input
                type="number"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional"
                className="boutique-input"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="boutique-input"
              />
            </div>
          </div>

          {/* SECTION & CATEGORY */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Collection Section
              </label>
              <select
                value={section}
                onChange={(e) =>
                  handleSectionChange(e.target.value as ProductSection)
                }
                className="boutique-input"
              >
                <option value="fashion">Fashion Collection</option>
                <option value="handmade">Handmade Creations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="boutique-input"
              >
                {categoryList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* SIZES */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-taupe mb-2 font-semibold">
              Available Sizes
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {COMMON_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleSize(s)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    sizes.includes(s)
                      ? "bg-obsidian text-cream border-obsidian"
                      : "bg-ivory text-espresso border-sand"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={customSize}
                onChange={(e) => setCustomSize(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomSize();
                  }
                }}
                placeholder="Add custom size (e.g. 18 in Diameter)"
                className="boutique-input py-2 text-sm"
              />
              <button
                type="button"
                onClick={addCustomSize}
                className="px-4 py-2 rounded-xl bg-beige text-espresso text-xs font-semibold hover:bg-sand shrink-0 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* COLORS */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-semibold">
              Available Colors (comma-separated)
            </label>
            <input
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              placeholder="e.g. Blush Pink, Ivory, Wine"
              className="boutique-input"
            />
          </div>

          {/* HOMEPAGE BADGES */}
          <div className="flex flex-wrap gap-4 pt-1">
            {[
              { label: "New Arrival", checked: newArrival, set: setNewArrival },
              { label: "Featured", checked: featured, set: setFeatured },
              { label: "Best Seller", checked: bestSeller, set: setBestSeller },
            ].map((item) => (
              <label
                key={item.label}
                className="inline-flex items-center gap-2 text-sm text-espresso cursor-pointer bg-ivory border border-sand px-4 py-2 rounded-full"
              >
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => item.set(e.target.checked)}
                  className="accent-brown w-4 h-4"
                />
                {item.label}
              </label>
            ))}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="px-5 sm:px-7 py-4 bg-ivory border-t border-sand flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 rounded-full border border-sand text-xs uppercase tracking-[0.16em] font-semibold text-taupe hover:text-obsidian cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => saveProduct(false)}
            className="px-6 py-3 rounded-full bg-beige text-obsidian text-xs uppercase tracking-[0.16em] font-semibold hover:bg-sand disabled:opacity-60 cursor-pointer"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={saving || uploading}
            onClick={() => saveProduct(true)}
            className="px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-semibold hover:bg-brown disabled:opacity-60 cursor-pointer"
          >
            {saving ? "Saving..." : isEditing ? "Save & Publish" : "Publish Product"}
          </button>
        </div>
      </div>
    </div>
  );
}
