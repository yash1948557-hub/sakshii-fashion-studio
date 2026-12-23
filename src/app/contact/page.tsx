"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { InstagramIcon } from "@/components/InstagramIcon";
import { buildWhatsAppLink } from "@/lib/types";
import { useStore } from "@/components/StoreProvider";

export default function ContactPage() {
  const { settings, notify } = useStore();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const waHref = buildWhatsAppLink(
    settings.whatsappNumber,
    "Hello Sakshii Fashion Studio! I have a question about your products or custom orders."
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, mobile, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send enquiry.");
        return;
      }
      setSent(true);
      setName("");
      setMobile("");
      setMessage("");
      notify("Enquiry sent to Sakshii Fashion Studio!");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-18">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.28em] text-brown font-medium mb-2">
          We’re Here to Help
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-obsidian font-medium">
          Contact {settings.brandName}
        </h1>
        <p className="text-sm sm:text-base text-taupe mt-3">
          Questions about sizing, custom outfit designs, or bulk handmade decor?
          Reach out directly via WhatsApp, phone, Instagram, or the form below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-ivory border border-sand rounded-3xl p-7 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5 text-emerald-700" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                  WhatsApp Number
                </p>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-2xl text-obsidian hover:text-brown transition-colors"
                >
                  {settings.whatsappNumber}
                </a>
                <p className="text-xs text-taupe mt-1">
                  Fastest response for orders & custom enquiries
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-brown" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                  Contact Number
                </p>
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, "")}`}
                  className="font-serif text-2xl text-obsidian hover:text-brown transition-colors"
                >
                  {settings.contactPhone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <InstagramIcon className="w-5 h-5 text-brown" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                  Instagram Profile
                </p>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-2xl text-obsidian hover:text-brown transition-colors"
                >
                  @{settings.instagramUsername}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-brown" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                  Studio Hours
                </p>
                <p className="text-sm text-espresso mt-0.5">{settings.businessHours}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-beige flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-brown" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-taupe font-semibold">
                  Delivery Coverage
                </p>
                <p className="text-sm text-espresso mt-0.5">{settings.location}</p>
              </div>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 rounded-full bg-[#25D366] hover:bg-[#1fb959] text-white text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* Enquiry Form */}
        <div className="lg:col-span-7 bg-ivory border border-sand rounded-3xl p-7 sm:p-9">
          <h2 className="font-serif text-3xl text-obsidian font-medium mb-2">
            Send a Customer Enquiry
          </h2>
          <p className="text-sm text-taupe mb-6">
            Share your requirement and Sakshi will get back to you promptly.
          </p>

          {sent ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <p className="font-serif text-3xl text-obsidian">
                Message Received!
              </p>
              <p className="text-sm text-taupe max-w-sm mx-auto">
                Thank you for reaching out. We’ve saved your enquiry and will respond soon.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-4 px-6 py-2.5 rounded-full border border-obsidian/25 text-xs uppercase tracking-[0.18em] font-medium hover:bg-beige cursor-pointer"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5 font-medium">
                    Your Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                  Your Enquiry *
                </label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about the outfit, handmade decor, custom size, or festive quantity you need..."
                  className="boutique-input"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Sending..." : "Submit Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
