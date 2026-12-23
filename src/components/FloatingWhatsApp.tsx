"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function FloatingWhatsApp() {
  const { settings } = useStore();
  const href = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello Sakshii Fashion Studio! I have an enquiry about your fashion & handmade collection."
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1fb959] text-white px-4 py-3.5 rounded-full shadow-[0_12px_30px_-8px_rgba(37,211,102,0.65)] transition-all duration-300 hover:-translate-y-0.5"
    >
      <MessageCircle className="w-5 h-5 fill-white text-white shrink-0" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline">
        WhatsApp Us
      </span>
    </a>
  );
}
