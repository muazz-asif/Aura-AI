import { PRODUCTS } from '../data/catalog';
import { ColorOption, Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface NewArrivalsSectionProps {
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, color: ColorOption, size: string) => void;
  onQuickView: (product: Product, activeColor: ColorOption) => void;
}

export function NewArrivalsSection({
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: NewArrivalsSectionProps) {
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 6);

  return (
    <section
      id="new-arrivals"
      className="py-16 md:py-24 bg-white border-t border-slate-200/70"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#4F46E5] mb-2">
              Fresh Studio Drops
            </p>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1226]">
              New Arrivals
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            Just landed from our Lahore and Karachi ateliers—precision-cut outerwear, fluid tunics, and heavyweight fleece essentials.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {newArrivals.map((product) => (
            <ProductCard
              key={`new-${product.id}`}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
              preferLabel="New Arrival"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
