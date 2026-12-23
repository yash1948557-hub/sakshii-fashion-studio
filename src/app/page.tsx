import Link from "next/link";
import {
  ArrowRight,
  HeartHandshake,
  MessageCircle,
  Phone,
  Scissors,
  Sparkles,
  Truck,
} from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import { readDb } from "@/lib/store";
import { buildWhatsAppLink } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { ReviewSection } from "@/components/ReviewSection";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = readDb();
  const published = db.products.filter((p) => p.published);
  const newArrivals = published.filter((p) => p.newArrival).slice(0, 4);
  const featured = published.filter((p) => p.featured).slice(0, 4);
  const bestSellers = published.filter((p) => p.bestSeller).slice(0, 4);
  const settings = db.settings;

  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello Sakshii Fashion Studio! I would like to enquire about custom designs or placing an order."
  );

  const instaShowcase = [
    "/images/pastel-pink-lehenga.jpg",
    "/images/crochet-rose-garland.jpg",
    "/images/wine-jacket-set.jpg",
    "/images/lotus-diya-runner.jpg",
  ];

  return (
    <div className="bg-cream">
      {/* 1. HERO BANNER */}
      <section className="relative min-h-[78vh] sm:min-h-[84vh] flex items-center overflow-hidden bg-espresso">
        <img
          src="/images/hero-banner.jpg"
          alt="Sakshii Fashion Studio luxury boutique atelier"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/82 via-espresso/58 to-obsidian/15" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-xl animate-fade-up">
            <p className="text-xs sm:text-[13px] uppercase tracking-[0.34em] text-gold font-medium mb-4">
              {settings.tagline}
            </p>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-medium text-cream leading-[1.05] tracking-[0.01em]">
              Sakshii Fashion Studio
            </h1>
            <p className="mt-5 text-base sm:text-lg text-sand/90 leading-relaxed max-w-lg">
              Timeless designer ethnic wear and thoughtfully handcrafted festive
              decor—designed to celebrate your elegance, home, and every special
              occasion.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/shop"
                className="px-8 py-3.5 rounded-full bg-cream text-obsidian text-xs uppercase tracking-[0.22em] font-semibold hover:bg-gold hover:text-obsidian transition-colors inline-flex items-center gap-2 shadow-lg"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/shop?section=handmade"
                className="px-8 py-3.5 rounded-full border border-cream/55 text-cream text-xs uppercase tracking-[0.22em] font-medium hover:bg-cream/15 transition-colors"
              >
                Handmade Creations
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="bg-ivory border-b border-sand/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
          {[
            {
              icon: Scissors,
              title: "Custom Tailoring",
              sub: "Made to your measurements",
            },
            {
              icon: Sparkles,
              title: "Handcrafted Luxury",
              sub: "Artisan decor & garments",
            },
            {
              icon: HeartHandshake,
              title: "Direct WhatsApp Care",
              sub: "Chat directly with Sakshi",
            },
            {
              icon: Truck,
              title: "Pan-India Delivery",
              sub: "Safely packed & shipped",
            },
          ].map((item) => (
            <div key={item.title} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5 text-brown" />
              </div>
              <div>
                <p className="text-sm font-semibold text-obsidian">{item.title}</p>
                <p className="text-xs text-taupe">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TWO MAIN SHOPPING WORLDS */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
            Explore Our Boutique
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl text-obsidian font-medium">
            Two Worlds of Craftsmanship
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {/* Fashion Collection */}
          <Link
            href="/shop?section=fashion"
            className="group relative aspect-[4/5] sm:aspect-[16/14] rounded-3xl overflow-hidden bg-espresso shadow-lg"
          >
            <img
              src="/images/pastel-pink-lehenga.jpg"
              alt="Fashion Collection"
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-10 text-cream">
              <p className="text-[11px] uppercase tracking-[0.28em] text-gold font-medium mb-2">
                Collection 01
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-medium">
                Fashion Collection
              </h3>
              <p className="text-sm text-sand/85 mt-2 max-w-sm">
                Ethnic Wear · Kurtis · Lehengas · Sarees · Western & Designer Dresses
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-cream border-b border-gold pb-1 group-hover:text-gold transition-colors">
                Explore Fashion
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* Handmade Creations */}
          <Link
            href="/shop?section=handmade"
            className="group relative aspect-[4/5] sm:aspect-[16/14] rounded-3xl overflow-hidden bg-espresso shadow-lg"
          >
            <img
              src="/images/crochet-rose-garland.jpg"
              alt="Handmade Creations"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/25 to-transparent" />
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-10 text-cream">
              <p className="text-[11px] uppercase tracking-[0.28em] text-gold font-medium mb-2">
                Collection 02
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl font-medium">
                Handmade Creations
              </h3>
              <p className="text-sm text-sand/85 mt-2 max-w-sm">
                Garlands · Rangoli & Festive Items · Home Decor · Handmade Gifts
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] font-semibold text-cream border-b border-gold pb-1 group-hover:text-gold transition-colors">
                Explore Handmade
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. NEW ARRIVALS */}
      {newArrivals.length > 0 && (
        <section className="py-14 sm:py-20 bg-ivory border-y border-sand/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-brown font-medium mb-2">
                  Fresh From the Studio
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
                  New Arrivals
                </h2>
              </div>
              <Link
                href="/shop?tag=new"
                className="text-xs uppercase tracking-[0.2em] font-semibold text-brown hover:text-obsidian inline-flex items-center gap-1.5"
              >
                View All
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. SPECIAL OFFERS BANNER */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-espresso text-cream px-7 py-14 sm:p-16 text-center shadow-xl border border-gold/25">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-gold/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-brown/40 blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <p className="text-xs uppercase tracking-[0.32em] text-gold font-medium mb-3">
              Special Boutique Offer
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium">
              {settings.specialOfferTitle}
            </h2>
            <p className="text-sm sm:text-base text-sand/85 mt-4 leading-relaxed">
              {settings.specialOfferSubtitle}
            </p>
            {settings.specialOfferCode && (
              <p className="mt-5 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-obsidian/60 border border-gold/40 text-xs tracking-[0.2em] uppercase text-gold font-semibold">
                Mention Code: {settings.specialOfferCode}
              </p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/shop"
                className="px-7 py-3.5 rounded-full bg-cream text-obsidian text-xs uppercase tracking-[0.2em] font-semibold hover:bg-gold transition-colors"
              >
                Shop Collection
              </Link>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 rounded-full border border-cream/35 text-cream text-xs uppercase tracking-[0.2em] font-medium hover:bg-cream/10 transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURED PRODUCTS */}
      {featured.length > 0 && (
        <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-brown font-medium mb-2">
                Curated by Sakshi
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
                Featured Creations
              </h2>
            </div>
            <Link
              href="/shop?tag=featured"
              className="text-xs uppercase tracking-[0.2em] font-semibold text-brown hover:text-obsidian inline-flex items-center gap-1.5"
            >
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 7. BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section className="py-14 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-brown font-medium mb-2">
                Most Loved Pieces
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?tag=bestseller"
              className="text-xs uppercase tracking-[0.2em] font-semibold text-brown hover:text-obsidian inline-flex items-center gap-1.5"
            >
              Shop Best Sellers
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {bestSellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 8. CUSTOMER REVIEWS */}
      <ReviewSection initialReviews={db.reviews} />

      {/* 9. INSTAGRAM SECTION */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-brown font-medium mb-2">
            <InstagramIcon className="w-4 h-4" />
            @{settings.instagramUsername}
          </div>
          <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
            Follow Us on Instagram
          </h2>
          <p className="text-sm text-taupe mt-2">
            Behind-the-scenes stitching, custom orders, and festive handmade reels.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {instaShowcase.map((src, i) => (
            <a
              key={src}
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative aspect-square rounded-2xl overflow-hidden bg-beige border border-sand/60"
            >
              <img
                src={src}
                alt={`Sakshii Fashion Studio creation ${i + 1}`}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-obsidian/0 group-hover:bg-obsidian/45 transition-colors flex items-center justify-center">
                <InstagramIcon className="w-8 h-8 text-cream opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </a>
          ))}
        </div>

        <div className="text-center mt-8">
          <a
            href={settings.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-medium hover:bg-brown transition-colors"
          >
            <InstagramIcon className="w-4 h-4" />
            Visit @{settings.instagramUsername}
          </a>
        </div>
      </section>

      {/* 10. CONTACT US STRIP */}
      <section className="py-16 bg-ivory border-t border-sand/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
            Custom Orders & Enquiries
          </p>
          <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
            Have a Vision? Let’s Craft It Together
          </h2>
          <p className="text-sm sm:text-base text-taupe mt-3 max-w-xl mx-auto">
            Reach out directly for custom-fitted outfits, wedding lehengas, bulk festive decor, or gifting orders.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-7 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1fb959] text-white text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 shadow-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {settings.whatsappNumber}
            </a>
            <a
              href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
              className="px-7 py-3.5 rounded-full border border-obsidian/25 text-obsidian text-xs uppercase tracking-[0.18em] font-semibold hover:bg-beige inline-flex items-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4" />
              Call Now
            </a>
            <Link
              href="/contact"
              className="px-7 py-3.5 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-semibold hover:bg-brown transition-colors"
            >
              Contact Page
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
