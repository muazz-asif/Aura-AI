import {
  ArrowRight,
  Award,
  BadgePercent,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { PROMO_CAMPAIGN_IMAGE } from '../data/catalog';
import { CategoryId } from '../types/store';

interface PromoAndTrustSectionProps {
  onShopPromoCollection: (category: CategoryId) => void;
}

const TRUST_PILLARS = [
  {
    icon: Award,
    title: 'Premium Quality',
    description:
      '420 GSM organic French terry, Supima cotton blends, and double-faced twill tested for lasting drape.',
  },
  {
    icon: BadgePercent,
    title: 'Affordable PKR Value',
    description:
      'Direct atelier-to-wardrobe pricing with transparent Pakistani Rupee rates and zero retail markups.',
  },
  {
    icon: Truck,
    title: 'Fast Nationwide Delivery',
    description:
      '24–48 hour dispatch to Lahore, Karachi, Islamabad, Rawalpindi, Multan, and Faisalabad.',
  },
  {
    icon: RefreshCw,
    title: 'Easy 7-Day Returns',
    description:
      'Simple doorstep courier exchange or return within 7 days if your fit is not spot-on.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Shopping',
    description:
      'Tamper-evident sealed packaging with Cash on Delivery inspection across Pakistan.',
  },
];

export function PromoAndTrustSection({
  onShopPromoCollection,
}: PromoAndTrustSectionProps) {
  return (
    <>
      {/* Seasonal Promotional Campaign Banner */}
      <section className="py-12 md:py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-2xl overflow-hidden bg-[#0B1226] text-white border border-white/10 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center bg-gradient-to-br from-[#0B1226] via-[#131F45] to-[#231D5B]">
                <p className="text-xs font-medium tracking-widest uppercase text-[#C7D2FE]">
                  Seasonal Fashion Campaign · Limited-Time Edit
                </p>
                <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                  The Winter Studio Edit — Save Up to 25%
                </h2>
                <p className="mt-4 text-sm text-slate-200 leading-relaxed max-w-lg">
                  Upgrade your workweek and weekend rotation with structured wool-blend blazers, belted trenches, and heavyweight hoodies tailored for crisp evenings.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      onShopPromoCollection('office');
                      document
                        .getElementById('collections')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-xs font-semibold text-white shadow-lg transition-all whitespace-nowrap"
                  >
                    Shop Collection
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono tabular-nums text-[#C7D2FE]">
                    Free Delivery Over Rs. 5,000
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[380px]">
                <img
                  src={PROMO_CAMPAIGN_IMAGE}
                  alt="ZAYVAR Winter Studio Edit architectural outerwear collection"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#231D5B]/55 via-transparent to-transparent pointer-events-none hidden lg:block" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us? */}
      <section className="py-16 md:py-20 bg-white border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium tracking-widest uppercase text-[#4F46E5] mb-2">
              The ZAYVAR Standard
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1226]">
              Why Choose Us?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-semibold text-[#0B1226]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
