import { ArrowRight, Box, ShieldCheck, Truck, RefreshCw, Banknote } from 'lucide-react';
import { motion } from 'framer-motion';
import { HERO_IMAGE } from '../data/catalog';
import { HeroThreeAccent } from './HeroThreeAccent';

interface HeroSectionProps {
  onShopNow: () => void;
  onExploreCollection: () => void;
  onJumpTo3D: () => void;
}

export function HeroSection({
  onShopNow,
  onExploreCollection,
  onJumpTo3D,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative bg-gradient-to-br from-[#0B1226] via-[#111C3D] to-[#1D2454] text-white overflow-hidden"
    >
      {/* Subtle architectural radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 w-[620px] h-[620px] rounded-full bg-[#4F46E5]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 w-[420px] h-[420px] rounded-full bg-[#2563EB]/15 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#C7D2FE] mb-4">
                Lahore · Karachi · Islamabad — 2026 Studio Edit
              </p>
              <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.5rem] font-semibold leading-[1.08] tracking-tight text-balance">
                Future-Tailored Fashion for Modern Pakistan
              </h1>
              <p className="mt-5 text-base text-slate-300 leading-relaxed max-w-xl">
                Architectural office suiting, breathable contemporary kurtas, heavyweight streetwear, and youth essentials. Inspect every silhouette in 360° 3D before it reaches your doorstep.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/25 transition-all whitespace-nowrap shrink-0"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Collection
                </button>
              </div>
            </div>

            {/* Subtle Studio Specs Footer inside Left Column */}
            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span>Men · Women · Kids</span>
              <span aria-hidden="true">·</span>
              <span>PKR 2,950 – 14,950</span>
              <span aria-hidden="true">·</span>
              <span>48h Express Dispatch</span>
            </div>
          </motion.div>

          {/* Right Column: Editorial Lookbook Visual + Floating 3D Atelier Accent */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
            className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] lg:min-h-[480px] rounded-2xl overflow-hidden border border-white/15 bg-[#080D1C] shadow-2xl"
          >
            <img
              src={HERO_IMAGE}
              alt="ZAYVAR Autumn Winter 2026 tailored navy blazer and structured charcoal trench lookbook"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1226]/80 via-transparent to-transparent pointer-events-none" />

            {/* Floating Interactive 3D Garment Viewport Inset */}
            <button
              type="button"
              onClick={onJumpTo3D}
              className="absolute bottom-4 right-4 z-10 flex items-center gap-3 p-2.5 pr-4 rounded-xl bg-[#0B1226]/92 border border-white/20 hover:border-[#6366F1] shadow-2xl transition-colors text-left group"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-[#101935] shrink-0">
                <HeroThreeAccent />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C7D2FE]">
                  <Box className="w-3.5 h-3.5" />
                  3D Garment Studio
                </div>
                <p className="text-xs text-slate-200 mt-1 max-w-[140px]">
                  Inspect 360° silhouettes & fabric finishes
                </p>
                <span className="inline-block mt-1.5 text-[11px] font-medium text-white group-hover:underline">
                  Launch 3D View →
                </span>
              </div>
            </button>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Studio Trust Strip */}
        <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-white">
                Nationwide Express
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Free delivery above Rs. 5,000 across 80+ Pakistani cities
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Banknote className="w-5 h-5 text-[#C7D2FE] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-white">
                Cash on Delivery
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Verify parcel seal before paying at your doorstep
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RefreshCw className="w-5 h-5 text-[#93C5FD] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-white">
                7-Day Easy Exchange
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Hassle-free size swaps with courier pickup
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#C7D2FE] shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-semibold text-white">
                Combed & Breathable
              </div>
              <div className="text-xs text-slate-300 mt-0.5">
                Climate-tuned fabrics woven for Pakistani seasons
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
