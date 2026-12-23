"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { useStore } from "./StoreProvider";

export function ReviewSection({ initialReviews }: { initialReviews: Review[] }) {
  const { notify } = useStore();
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [productTag, setProductTag] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          productTag: productTag || "Sakshii Boutique Creation",
          comment,
          rating,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setReviews((prev) => [data.review, ...prev]);
        setCustomerName("");
        setProductTag("");
        setComment("");
        setRating(5);
        setShowForm(false);
        notify("Thank you for sharing your review!");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-beige/55 border-y border-sand/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-brown font-medium mb-2">
              Client Stories
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-obsidian font-medium">
              Loved by Our Customers
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="self-start sm:self-auto px-6 py-2.5 rounded-full border border-obsidian/25 text-xs uppercase tracking-[0.18em] font-medium text-obsidian hover:bg-obsidian hover:text-cream transition-colors cursor-pointer"
          >
            {showForm ? "Cancel" : "Write a Review"}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 bg-ivory p-6 sm:p-8 rounded-2xl border border-sand max-w-2xl space-y-4 animate-fade-up"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5">
                  Your Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="boutique-input"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5">
                  Product Purchased (Optional)
                </label>
                <input
                  value={productTag}
                  onChange={(e) => setProductTag(e.target.value)}
                  placeholder="e.g. Pastel Blush Lehenga"
                  className="boutique-input"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5">
                Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1 cursor-pointer"
                    aria-label={`Rate ${n} stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        n <= rating ? "fill-gold text-gold" : "text-sand"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-taupe mb-1.5">
                Your Review
              </label>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with Sakshii Fashion Studio..."
                className="boutique-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-7 py-3 rounded-full bg-obsidian text-cream text-xs uppercase tracking-[0.18em] font-medium hover:bg-brown transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Posting..." : "Post Review"}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((review) => (
            <article
              key={review.id}
              className="bg-ivory p-7 rounded-2xl border border-sand/80 flex flex-col justify-between shadow-[0_8px_24px_-18px_rgba(42,28,19,0.2)]"
            >
              <div>
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < review.rating ? "fill-gold text-gold" : "text-sand"
                      }`}
                    />
                  ))}
                </div>
                <p className="font-serif text-xl leading-relaxed text-espresso italic">
                  “{review.comment}”
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-beige">
                <p className="text-sm font-semibold text-obsidian">
                  {review.customerName}
                </p>
                <p className="text-xs text-taupe mt-0.5">{review.productTag}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
