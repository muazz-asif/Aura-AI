import { ArrowUpDown, Search, X } from 'lucide-react';
import { PRODUCTS, getDiscountPercent } from '../data/catalog';
import { CategoryId, ColorOption, Product, SortOption } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogSectionProps {
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, color: ColorOption, size: string) => void;
  onQuickView: (product: Product, activeColor: ColorOption) => void;
}

const FILTER_TABS: { id: CategoryId; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'men', label: 'Men' },
  { id: 'women', label: 'Women' },
  { id: 'kids', label: 'Kids' },
  { id: 'office', label: 'Office Wear' },
  { id: 'casual', label: 'Casual Wear' },
  { id: 'streetwear', label: 'Streetwear' },
];

export function CatalogSection({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
}: CatalogSectionProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = PRODUCTS.filter((p) => {
    const matchesCat =
      activeCategory === 'all' ||
      p.category === activeCategory ||
      p.tags.includes(activeCategory);

    if (!matchesCat) return false;
    if (!normalizedQuery) return true;

    return (
      p.name.toLowerCase().includes(normalizedQuery) ||
      p.categoryLabel.toLowerCase().includes(normalizedQuery) ||
      p.fabric.toLowerCase().includes(normalizedQuery) ||
      p.description.toLowerCase().includes(normalizedQuery) ||
      p.colors.some((c) => c.name.toLowerCase().includes(normalizedQuery))
    );
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.pricePkr - b.pricePkr;
    if (sortBy === 'price-desc') return b.pricePkr - a.pricePkr;
    if (sortBy === 'rating-desc') return b.rating - a.rating;
    if (sortBy === 'discount-desc') {
      return (
        getDiscountPercent(b.pricePkr, b.originalPricePkr) -
        getDiscountPercent(a.pricePkr, a.originalPricePkr)
      );
    }
    // featured: trending first
    return Number(Boolean(b.isTrending)) - Number(Boolean(a.isTrending));
  });

  return (
    <section id="collections" className="py-16 md:py-24 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#4F46E5] mb-2">
              Trending & Complete Edit
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-[#0B1226]">
              Trending Across Pakistan
            </h2>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter by style, fabric, shade..."
                aria-label="Filter collection"
                className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-slate-200 bg-white text-sm text-[#0B1226] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full sm:w-auto pl-9 pr-8 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-[#0B1226] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              >
                <option value="featured">Sort: Trending</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Highest Rated</option>
                <option value="discount-desc">Biggest Savings</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Segmented Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8">
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectCategory(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0B1226] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:text-[#0B1226]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <span className="ml-auto text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap pl-4">
            {sorted.length} {sorted.length === 1 ? 'Piece' : 'Pieces'}
          </span>
        </div>

        {/* Grid OR Empty State */}
        {sorted.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {sorted.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white py-16 px-6 text-center max-w-lg mx-auto">
            <h3 className="text-lg font-semibold text-[#0B1226]">
              No matching garments found
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your search filter or switching to another category to view all ZAYVAR studio releases.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('all');
                onSearchChange('');
              }}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#0B1226] text-white text-xs font-semibold hover:bg-[#162247] transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
