import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Heart, ShoppingBag, Star, Truck, X } from 'lucide-react';
import { formatPkr, getDiscountPercent } from '../data/catalog';
import { ColorOption, Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface QuickViewModalProps {
  product: Product | null;
  initialColor: ColorOption | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, color: ColorOption, size: string) => void;
  onOpen3DStudio: () => void;
}

export function QuickViewModal({
  product,
  initialColor,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
  onOpen3DStudio,
}: QuickViewModalProps) {
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(
    initialColor
  );
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [useIllustration, setUseIllustration] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedColor(initialColor || product.colors[0]);
      setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)]);
      setUseIllustration(false);
      setAdded(false);
    }
  }, [product, initialColor]);

  if (!product || !selectedColor) return null;

  const discount = getDiscountPercent(product.pricePkr, product.originalPricePkr);

  const handleAdd = () => {
    onAddToCart(product, selectedColor, selectedSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0B1226]/70 backdrop-blur-xs"
          aria-hidden="true"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
          className="relative z-10 w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product quick view"
            className="absolute top-4 right-4 z-20 p-2 rounded-lg bg-white/90 text-slate-600 hover:text-[#0B1226] shadow-sm transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Media Column */}
          <div className="md:col-span-6 bg-[#F1F3FA] relative min-h-[280px] sm:min-h-[380px]">
            <ProductVisual
              src={product.image}
              alt={`${product.name} in ${selectedColor.name}`}
              silhouette={product.silhouette}
              colorHex={selectedColor.hex}
              useStudioIllustration={useIllustration && !!product.image}
            />
            {product.image && (
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-white/95 p-1 rounded-lg shadow-sm">
                <button
                  type="button"
                  onClick={() => setUseIllustration(false)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    !useIllustration
                      ? 'bg-[#0B1226] text-white'
                      : 'text-slate-600 hover:text-[#0B1226]'
                  }`}
                >
                  Lookbook Photo
                </button>
                <button
                  type="button"
                  onClick={() => setUseIllustration(true)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    useIllustration
                      ? 'bg-[#0B1226] text-white'
                      : 'text-slate-600 hover:text-[#0B1226]'
                  }`}
                >
                  Color Schematic
                </button>
              </div>
            )}
          </div>

          {/* Right Purchase Column */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="uppercase tracking-wider font-medium text-[#4F46E5]">
                  {product.categoryLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {product.rating.toFixed(1)} ({product.reviewCount} reviews)
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-semibold text-[#0B1226] leading-tight">
                {product.name}
              </h2>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl font-mono tabular-nums font-semibold text-[#0B1226]">
                  {formatPkr(product.pricePkr)}
                </span>
                {product.originalPricePkr > product.pricePkr && (
                  <>
                    <span className="text-sm font-mono tabular-nums text-slate-400 line-through">
                      {formatPkr(product.originalPricePkr)}
                    </span>
                    <span className="text-xs font-semibold text-[#4F46E5]">
                      Save {discount}%
                    </span>
                  </>
                )}
              </div>

              <p className="mt-4 text-sm text-slate-600 leading-relaxed">
                {product.description}
              </p>

              {/* Specs */}
              <div className="mt-4 py-3 border-y border-slate-100 space-y-1.5 text-xs text-slate-600">
                <div>
                  <strong className="text-[#0B1226]">Fabric:</strong> {product.fabric}
                </div>
                <div>
                  <strong className="text-[#0B1226]">Cut & Fit:</strong> {product.fit}
                </div>
              </div>

              {/* Color Selection */}
              <div className="mt-5">
                <div className="text-xs font-semibold text-[#0B1226] mb-2">
                  Shade: <span className="font-normal text-slate-600">{selectedColor.name}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {product.colors.map((color, idx) => {
                    const active = selectedColor.name === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => {
                          setSelectedColor(color);
                          if (product.image) setUseIllustration(idx !== 0);
                        }}
                        aria-label={`Select color ${color.name}`}
                        className={`w-7 h-7 rounded-full transition-transform ${
                          active
                            ? 'ring-2 ring-[#2563EB] ring-offset-2 scale-105'
                            : 'border border-slate-300 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Size Selection */}
              <div className="mt-5">
                <div className="text-xs font-semibold text-[#0B1226] mb-2">
                  Select Size
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        selectedSize === size
                          ? 'bg-[#0B1226] text-white border-[#0B1226]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-xs font-semibold text-white shadow-md transition-all"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {added ? 'Added to Bag' : 'Add to Shopping Bag'}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`p-3.5 rounded-xl border transition-colors ${
                    isWishlisted
                      ? 'bg-[#EEF0FF] border-[#4F46E5] text-[#4F46E5]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isWishlisted ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#4F46E5]" />
                  48h Delivery across Pakistan
                </span>
                {product.model3dType && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpen3DStudio();
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    <Box className="w-3.5 h-3.5" />
                    Inspect in 3D Studio
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
