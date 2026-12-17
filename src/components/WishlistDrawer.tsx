import { AnimatePresence, motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { PRODUCTS, formatPkr } from '../data/catalog';
import { ColorOption, Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  wishlistIds: string[];
  onRemoveFromWishlist: (id: string) => void;
  onMoveToCart: (product: Product, color: ColorOption, size: string) => void;
  onQuickView: (product: Product, color: ColorOption) => void;
}

export function WishlistDrawer({
  isOpen,
  onClose,
  wishlistIds,
  onRemoveFromWishlist,
  onMoveToCart,
  onQuickView,
}: WishlistDrawerProps) {
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id));

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B1226]/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Saved Wishlist"
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-[#4F46E5]" />
                <h2 className="text-lg font-semibold text-[#0B1226]">
                  Saved Wishlist
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  ({savedProducts.length})
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close wishlist"
                className="p-2 rounded-lg text-slate-500 hover:text-[#0B1226] hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {savedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0B1226]">
                    No saved pieces yet
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 max-w-xs leading-relaxed">
                    Tap the heart icon on any garment card to save styles here for quick comparison later.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedProducts.map((product) => {
                    const defaultColor = product.colors[0];
                    const defaultSize =
                      product.sizes[Math.min(1, product.sizes.length - 1)];

                    return (
                      <div
                        key={product.id}
                        className="flex gap-4 pb-4 border-b border-slate-100 last:border-b-0"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onQuickView(product, defaultColor);
                          }}
                          className="w-24 h-20 rounded-lg overflow-hidden bg-[#EEF0FA] shrink-0 border border-slate-200/70"
                        >
                          <ProductVisual
                            src={product.image}
                            alt={product.name}
                            silhouette={product.silhouette}
                            colorHex={defaultColor.hex}
                          />
                        </button>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold text-[#0B1226] leading-snug line-clamp-1">
                                {product.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => onRemoveFromWishlist(product.id)}
                                aria-label={`Remove ${product.name} from wishlist`}
                                className="text-slate-400 hover:text-rose-600 p-1"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <p className="text-xs font-mono tabular-nums font-semibold text-[#0B1226] mt-1">
                              {formatPkr(product.pricePkr)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onMoveToCart(product, defaultColor, defaultSize);
                                onRemoveFromWishlist(product.id);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1226] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              Move to Bag
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onQuickView(product, defaultColor);
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                              Inspect
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
