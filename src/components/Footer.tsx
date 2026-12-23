"use client";

import Link from "next/link";
import { Lock, MapPin, MessageCircle, Phone } from "lucide-react";
import { InstagramIcon } from "./InstagramIcon";
import { buildWhatsAppLink } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function Footer() {
  const { settings } = useStore();
  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello Sakshii Fashion Studio! I would like to enquire about your products."
  );

  return (
    <footer className="bg-obsidian text-cream/90 border-t border-brown/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <h2 className="font-serif text-3xl font-semibold tracking-[0.06em] text-cream">
              SAKSHII
            </h2>
            <p className="text-[11px] uppercase tracking-[0.28em] text-gold mt-1">
              Fashion Studio
            </p>
            <p className="text-xs tracking-wider text-sand/80 mt-3">
              {settings.tagline}
            </p>
            <p className="text-sm text-sand/70 mt-4 leading-relaxed">
              Handcrafted designer outfits, bespoke ethnic silhouettes, and
              thoughtfully made festive decor crafted with love and precision.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow on Instagram"
                className="w-10 h-10 rounded-full border border-sand/25 flex items-center justify-center hover:bg-gold hover:border-gold hover:text-obsidian transition-colors"
              >
                <InstagramIcon className="w-4 h-4" />
              </a>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className="w-10 h-10 rounded-full border border-sand/25 flex items-center justify-center hover:bg-gold hover:border-gold hover:text-obsidian transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-sand/80">
              <li>
                <Link href="/shop?section=fashion" className="hover:text-cream transition-colors">
                  Fashion Collection
                </Link>
              </li>
              <li>
                <Link href="/shop?section=handmade" className="hover:text-cream transition-colors">
                  Handmade Creations
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Lehengas" className="hover:text-cream transition-colors">
                  Designer Lehengas
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Kurtis" className="hover:text-cream transition-colors">
                  Kurtis & Ethnic Wear
                </Link>
              </li>
              <li>
                <Link href="/shop?category=Rangoli%20and%20Festive%20Items" className="hover:text-cream transition-colors">
                  Rangoli & Festive Decor
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm text-sand/80">
              <li>
                <Link href="/shop" className="hover:text-cream transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-cream transition-colors">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-cream transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-cream transition-colors">
                  Contact & Enquiries
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 text-sand/55 hover:text-gold transition-colors text-xs pt-2"
                >
                  <Lock className="w-3 h-3" />
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs uppercase tracking-[0.2em] text-gold font-semibold mb-4">
              Connect With Us
            </h3>
            <ul className="space-y-3 text-sm text-sand/80">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <a href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`} className="hover:text-cream">
                  {settings.contactPhone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-cream">
                  WhatsApp: {settings.whatsappNumber}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <InstagramIcon className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cream"
                >
                  @{settings.instagramUsername}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
                <span>{settings.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-sand/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-sand/55">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved.
          </p>
          <p>{settings.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
