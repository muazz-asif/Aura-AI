import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../data/catalog';
import { CategoryId } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface FeaturedCategoriesProps {
  onSelectCategory: (category: CategoryId) => void;
}

export function FeaturedCategories({ onSelectCategory }: FeaturedCategoriesProps) {
  const handlePick = (id: CategoryId) => {
    onSelectCategory(id);
    const el = document.getElementById('collections');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="py-16 md:py-20 bg-white border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#4F46E5] mb-2">
              Curated Wardrobe Lines
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1226]">
              Shop by Category
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            From Gulberg 9-to-5 tailoring to Clifton weekend streetwear—designed for comfort across ages 15 to 45 and kids.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CATEGORIES.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              onClick={() => handlePick(cat.id)}
              className="group text-left rounded-xl border border-slate-200/80 bg-[#F8FAFC] overflow-hidden flex flex-col hover:border-[#4F46E5]/50 hover:shadow-md transition-all"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EEF0FA]">
                <ProductVisual
                  src={cat.image}
                  alt={cat.title}
                  silhouette={cat.silhouette}
                  colorHex={cat.accentHex}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1226]/50 via-transparent to-transparent opacity-60 group-hover:opacity-75 transition-opacity pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <span className="text-xs font-mono tabular-nums text-white/90">
                    {cat.itemCount} Styles
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center group-hover:bg-white group-hover:text-[#0B1226] transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <h3 className="text-base font-semibold text-[#0B1226] group-hover:text-[#2563EB] transition-colors">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  {cat.subtitle}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
