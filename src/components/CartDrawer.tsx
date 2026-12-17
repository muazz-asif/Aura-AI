import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Info, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { formatPkr } from '../data/catalog';
import { CartItem } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const FREE_DELIVERY_THRESHOLD = 5000;
const STANDARD_DELIVERY_FEE = 250;

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [showSummaryPreview, setShowSummaryPreview] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.pricePkr * item.quantity,
    0
  );
  const qualifiesFreeDelivery = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0;
  const deliveryFee = qualifiesFreeDelivery ? 0 : STANDARD_DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;
  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100)
  );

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
            aria-label="Shopping Bag"
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#0B1226]" />
                <h2 className="text-lg font-semibold text-[#0B1226]">
                  Shopping Bag
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close shopping bag"
                className="p-2 rounded-lg text-slate-500 hover:text-[#0B1226] hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F4F3FF] border-b border-slate-200/80">
                <div className="flex items-center gap-2 text-xs font-medium text-[#0B1226]">
                  <Truck className="w-4 h-4 text-[#4F46E5] shrink-0" />
                  {qualifiesFreeDelivery ? (
                    <span>Unlocked complimentary nationwide delivery across Pakistan</span>
                  ) : (
                    <span>
                      Add <strong className="font-mono tabular-nums">{formatPkr(remainingForFree)}</strong> more for free delivery
                    </span>
                  )}
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#2563EB] to-[#6D28D9] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0B1226]">
                    Your shopping bag is empty
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 max-w-xs leading-relaxed">
                    Explore our 3D Garment Studio or curated categories to add tailored pieces to your bag.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 px-5 py-2.5 rounded-lg bg-[#0B1226] text-white text-xs font-semibold hover:bg-[#162247] transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex gap-4 pb-4 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="w-24 h-20 rounded-lg overflow-hidden bg-[#EEF0FA] shrink-0 border border-slate-200/70">
                        <ProductVisual
                          src={item.image}
                          alt={item.name}
                          silhouette={item.silhouette}
                          colorHex={item.color.hex}
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-[#0B1226] leading-snug line-clamp-1">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <span
                              className="w-3 h-3 rounded-full border border-slate-300 inline-block"
                              style={{ backgroundColor: item.color.hex }}
                            />
                            <span>{item.color.name}</span>
                            <span aria-hidden="true">·</span>
                            <span>Size {item.size}</span>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-slate-600 hover:text-[#0B1226]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-mono tabular-nums font-semibold text-[#0B1226]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-slate-600 hover:text-[#0B1226]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-mono tabular-nums font-semibold text-[#0B1226]">
                            {formatPkr(item.pricePkr * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Totals */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums font-medium text-[#0B1226]">
                      {formatPkr(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Nationwide Delivery</span>
                    <span className="font-mono tabular-nums font-medium text-[#0B1226]">
                      {deliveryFee === 0 ? 'Free' : formatPkr(deliveryFee)}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-semibold text-[#0B1226]">
                    <span>Estimated Total</span>
                    <span className="font-mono tabular-nums">
                      {formatPkr(grandTotal)}
                    </span>
                  </div>
                </div>

                {showSummaryPreview ? (
                  <div className="rounded-xl bg-[#EEF0FF] border border-[#C7D2FE] p-3.5 text-xs text-[#0B1226] space-y-2">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Frontend Storefront Preview
                        </p>
                        <p className="text-slate-600 mt-0.5 leading-relaxed">
                          Bag calculation ({formatPkr(grandTotal)}) is active locally. Payment gateways and server checkout are intentionally disabled in this frontend-only showcase.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSummaryPreview(false)}
                      className="text-xs font-semibold text-[#4F46E5] hover:underline"
                    >
                      Dismiss Notice
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="px-3.5 py-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSummaryPreview(true)}
                      className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#6D28D9] hover:from-[#1D4ED8] hover:to-[#5B21B6] text-xs font-semibold text-white shadow-md transition-all"
                    >
                      Preview Bag Summary ({formatPkr(grandTotal)})
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
