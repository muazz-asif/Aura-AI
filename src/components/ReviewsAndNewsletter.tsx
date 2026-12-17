import { FormEvent, useState } from 'react';
import { CheckCircle2, Mail, Star } from 'lucide-react';
import { DEMO_CUSTOMER_REVIEWS } from '../data/catalog';

export function ReviewsAndNewsletter() {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmed) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!emailRegex.test(trimmed)) {
      setErrorMsg('Please enter a valid email address (e.g. name@domain.com).');
      return;
    }

    setErrorMsg(null);
    setSubscribedEmail(trimmed);
    setEmail('');
  };

  return (
    <>
      {/* Customer Reviews (Demo Content) */}
      <section className="py-16 md:py-20 bg-[#F8FAFC] border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#4F46E5] mb-2">
                Community Impressions · Demo Showcase
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1226]">
                Worn Across Lahore, Karachi & Islamabad
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Sample demo testimonials illustrating fit & delivery feedback
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DEMO_CUSTOMER_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-slate-200/80 bg-white p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-4 h-4 text-amber-500 fill-amber-500"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    “{review.quote}”
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0B1226] to-[#4F46E5] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                    {review.initials}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0B1226] truncate">
                      {review.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {review.city} · {review.role}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-14 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-[#0B1226] via-[#172554] to-[#3B1F7A] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-xl">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-[#C7D2FE] mb-2">
                <Mail className="w-4 h-4" />
                Private Studio Access
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
                Get early access to seasonal drops & 3D lookbooks
              </h2>
              <p className="mt-2.5 text-sm text-slate-200 leading-relaxed">
                Receive curated wardrobe notes, restock alerts, and Pakistan-exclusive seasonal previews directly in your inbox.
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              {subscribedEmail ? (
                <div className="rounded-xl bg-white/10 border border-white/20 p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-white">
                      You’re on the ZAYVAR Studio list
                    </div>
                    <p className="text-xs text-slate-200 mt-1">
                      Demo confirmation recorded for {subscribedEmail}. You can unsubscribe anytime.
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="Enter your email address"
                      aria-label="Email address for newsletter"
                      className="flex-1 px-4 py-3 rounded-xl bg-white text-sm text-[#0B1226] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#93C5FD]"
                    />
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-xs font-semibold text-white shadow-lg transition-all whitespace-nowrap shrink-0"
                    >
                      Subscribe
                    </button>
                  </div>
                  {errorMsg && (
                    <p role="alert" className="text-xs text-rose-200 mt-1">
                      {errorMsg}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
