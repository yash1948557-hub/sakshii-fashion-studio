export type ProductSection = "fashion" | "handmade";

export const FASHION_CATEGORIES = [
  "Ethnic Wear",
  "Kurtis",
  "Lehengas",
  "Sarees",
  "Western Wear",
  "Designer Dresses",
  "Custom Designed Outfits",
] as const;

export const HANDMADE_CATEGORIES = [
  "Handmade Decoration Items",
  "Flowers and Garlands",
  "Handmade Gifts",
  "Wall Decorations",
  "Home Decor",
  "Rangoli and Festive Items",
  "Customized Handmade Products",
] as const;

export const ALL_CATEGORIES = [...FASHION_CATEGORIES, ...HANDMADE_CATEGORIES] as const;

export const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  discountPrice: number | null;
  section: ProductSection;
  category: string;
  sizes: string[];
  colors: string[];
  stock: number;
  images: string[];
  published: boolean;
  featured: boolean;
  newArrival: boolean;
  bestSeller: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enquiry {
  id: string;
  name: string;
  mobile: string;
  message: string;
  productName?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  productTag: string;
  createdAt: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  contactPhone: string;
  whatsappNumber: string;
  instagramUsername: string;
  instagramUrl: string;
  announcementText: string;
  specialOfferTitle: string;
  specialOfferSubtitle: string;
  specialOfferCode: string;
  businessHours: string;
  location: string;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  recoveryCodeHash: string;
  createdAt: string;
}

export interface AdminSession {
  tokenHash: string;
  adminId: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoreDatabase {
  admins: AdminUser[];
  sessions: AdminSession[];
  products: Product[];
  orders: Order[];
  enquiries: Enquiry[];
  reviews: Review[];
  settings: StoreSettings;
}

export function getEffectivePrice(product: Pick<Product, "price" | "discountPrice">): number {
  if (
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

export function getDiscountPercent(product: Pick<Product, "price" | "discountPrice">): number {
  if (
    typeof product.discountPrice === "number" &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return Math.round(((product.price - product.discountPrice) / product.price) * 100);
  }
  return 0;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cleanWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const digits = cleanWhatsAppDigits(phone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
