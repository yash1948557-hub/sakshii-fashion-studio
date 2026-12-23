"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { InstagramIcon } from "./InstagramIcon";
import { useStore } from "./StoreProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop?section=fashion", label: "Fashion" },
  { href: "/shop?section=handmade", label: "Handmade" },
  { href: "/shop", label: "Shop All" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const { cartCount, wishlist, openCart, settings } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <div className="bg-obsidian text-cream text-[11px] sm:text-xs tracking-[0.14em] uppercase py-2 px-4 text-center">
        <p className="truncate">{settings.announcementText}</p>
      </div>

      {/* Main Nav */}
      <div className="bg-cream/92 backdrop-blur-md border-b border-sand/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-obsidian hover:text-brown"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="flex flex-col leading-none group">
              <span className="font-serif text-xl sm:text-2xl lg:text-[27px] font-semibold tracking-[0.06em] text-obsidian group-hover:text-brown transition-colors">
                SAKSHII
              </span>
              <span className="text-[9px] sm:text-[10px] tracking-[0.28em] uppercase text-brown font-medium mt-0.5">
                Fashion Studio
              </span>
            </Link>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs uppercase tracking-[0.18em] text-espresso/85 hover:text-brown transition-colors font-medium relative after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-brown hover:after:w-full after:transition-all"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="p-2 text-espresso hover:text-brown transition-colors cursor-pointer"
              aria-label="Search products"
            >
              <Search className="w-[19px] h-[19px]" />
            </button>

            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex p-2 text-espresso hover:text-brown transition-colors"
              aria-label="Instagram"
              title={`@${settings.instagramUsername}`}
            >
              <InstagramIcon className="w-[19px] h-[19px]" />
            </a>

            <Link
              href="/wishlist"
              className="relative p-2 text-espresso hover:text-brown transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-[19px] h-[19px]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-brown text-cream text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              className="relative p-2 text-espresso hover:text-brown transition-colors cursor-pointer"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-obsidian text-cream text-[10px] font-semibold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex p-2 text-taupe hover:text-obsidian transition-colors"
              aria-label="Owner Admin Login"
              title="Admin Portal"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-sand/70 bg-ivory px-4 py-3 animate-fade-in">
            <form
              onSubmit={handleSearch}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lehengas, kurtis, rangoli, garlands..."
                className="boutique-input py-2.5"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-obsidian text-cream text-xs uppercase tracking-widest font-medium hover:bg-brown transition-colors shrink-0 cursor-pointer"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-2 text-taupe hover:text-obsidian"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-obsidian/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-[82vw] max-w-xs bg-cream h-full shadow-2xl flex flex-col animate-fade-in">
            <div className="flex items-center justify-between p-5 border-b border-sand">
              <div>
                <p className="font-serif text-xl font-semibold tracking-[0.06em] text-obsidian">
                  SAKSHII
                </p>
                <p className="text-[10px] tracking-[0.24em] uppercase text-brown">
                  Fashion Studio
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-espresso"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-5 flex flex-col gap-1 overflow-y-auto">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 px-2 border-b border-sand/50 text-sm uppercase tracking-[0.16em] text-espresso hover:text-brown font-medium"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="py-3 px-2 border-b border-sand/50 text-sm uppercase tracking-[0.16em] text-espresso hover:text-brown font-medium flex items-center justify-between"
              >
                <span>Wishlist</span>
                <span className="text-xs text-taupe">{wishlist.length}</span>
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="py-3 px-2 text-xs uppercase tracking-[0.16em] text-taupe hover:text-obsidian mt-4 flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                Owner Admin Portal
              </Link>
            </nav>

            <div className="p-5 bg-beige/70 border-t border-sand space-y-2">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs uppercase tracking-wider text-espresso hover:text-brown font-medium"
              >
                <InstagramIcon className="w-4 h-4" />
                @{settings.instagramUsername}
              </a>
              <p className="text-xs text-taupe">{settings.whatsappNumber}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
