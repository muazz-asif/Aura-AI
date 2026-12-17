import { useState } from 'react';
import { Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { formatPkr, getDiscountPercent } from '../data/catalog';
import { ColorOption, Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product, color: ColorOption, size: string) => void;
  onQuickView: (product: Product, activeColor: ColorOption) => void;
  preferLabel?: 'New Arrival' | 'Trending' | 'Discount';
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onQuickView,
  preferLabel,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<ColorOption>(
    product.colors[0]
  );
  const [justAdded, setJustAdded] = useState(false);
  const [colorPreviewActive, setColorPreviewActive] = useState(false);

  const discount = getDiscountPercent(product.pricePkr, product.originalPricePkr);
  const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)];

  const handleAdd = () => {
    onAddToCart(product, selectedColor, defaultSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  let singleTag: string | null = null;
  if (preferLabel === 'New Arrival' && product.isNewArrival) {
    singleTag = 'New Arrival';
  } else if (discount > 0) {
    singleTag = `${discount}% Off`;
  } else if (product.isNewArrival) {
    singleTag = 'New Arrival';
  }

  return (
    <article className="group bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/5">
      {/* Media Container (65-75% visual focus, 4:3 uniform ratio) */}
      <div className="relative aspect-[4/3] bg-[#F1F3FA] overflow-hidden">
        <button
          type="button"
          onClick={() => onQuickView(product, selectedColor)}
          className="w-full h-full block text-left"
          aria-label={`Quick view ${product.name}`}
        >
          <ProductVisual
            src={product.image}
            alt={`${product.name} in ${selectedColor.name}`}
            silhouette={product.silhouette}
            colorHex={selectedColor.hex}
            useStudioIllustration={colorPreviewActive && !!product.image}
          />
        </button>

        {/* Maximum 1 subtle tag (no pill badge spam) */}
        {singleTag && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 text-[#0B1226] text-[11px] font-semibold tracking-wide shadow-sm">
            {singleTag}
          </span>
        )}

        {/* Top-Right Action Icons: Wishlist & Quick View */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shadow-sm ${
              isWishlisted
                ? 'bg-[#4F46E5] text-white'
                : 'bg-white/95 text-slate-700 hover:text-[#4F46E5]'
            }`}
          >
            <Heart
              className="w-4 h-4"
              fill={isWishlisted ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={() => onQuickView(product, selectedColor)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 rounded-lg bg-white/95 text-slate-700 hover:text-[#0B1226] flex items-center justify-center transition-colors shadow-sm"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Clean Card Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <span className="uppercase tracking-wider font-medium">
              {product.categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-700 font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {product.rating.toFixed(1)}
              <span className="text-slate-400">({product.reviewCount})</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-[#0B1226] leading-snug line-clamp-1">
            <button
              type="button"
              onClick={() => onQuickView(product, selectedColor)}
              className="text-left hover:text-[#2563EB] transition-colors"
            >
              {product.name}
            </button>
          </h3>

          {/* Interactive Color Swatches */}
          <div className="mt-3 flex items-center gap-2">
            {product.colors.map((color, idx) => {
              const active = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    setColorPreviewActive(idx !== 0);
                  }}
                  title={color.name}
                  aria-label={`Select ${color.name} color`}
                  className={`w-5 h-5 rounded-full transition-transform ${
                    active
                      ? 'ring-2 ring-[#2563EB] ring-offset-2 scale-105'
                      : 'border border-slate-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
            <span className="text-xs text-slate-500 ml-1 truncate">
              {selectedColor.name}
            </span>
          </div>
        </div>

        {/* Price Baseline & Add to Bag */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div className="flex flex-col">
            <span className="text-base font-semibold font-mono tabular-nums text-[#0B1226]">
              {formatPkr(product.pricePkr)}
            </span>
            {product.originalPricePkr > product.pricePkr && (
              <span className="text-xs font-mono tabular-nums text-slate-400 line-through">
                {formatPkr(product.originalPricePkr)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
              justAdded
                ? 'bg-[#4F46E5] text-white'
                : 'bg-[#0B1226] hover:bg-gradient-to-r hover:from-[#2563EB] hover:to-[#6D28D9] text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {justAdded ? 'Added' : 'Add to Bag'}
          </button>
        </div>
      </div>
    </article>
  );
}
