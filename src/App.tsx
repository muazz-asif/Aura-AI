import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { PRODUCTS } from './data/catalog';
import { CartItem, CategoryId, ColorOption, Product, SortOption } from './types/store';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturedCategories } from './components/FeaturedCategories';
import { ThreeProductViewer } from './components/ThreeProductViewer';
import { CatalogSection } from './components/CatalogSection';
import { NewArrivalsSection } from './components/NewArrivalsSection';
import { PromoAndTrustSection } from './components/PromoAndTrustSection';
import { ReviewsAndNewsletter } from './components/ReviewsAndNewsletter';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { QuickViewModal } from './components/QuickViewModal';

const CART_STORAGE_KEY = 'zayvar_cart_v1';
const WISHLIST_STORAGE_KEY = 'zayvar_wishlist_v1';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quickViewState, setQuickViewState] = useState<{
    product: Product | null;
    color: ColorOption | null;
  }>({ product: null, color: null });
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlistIds]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setWishlistOpen(false);
        setQuickViewState({ product: null, color: null });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (message: string) => {
    setToastMsg(message);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === message ? null : prev));
    }, 2400);
  };

  const handleAddToCart = (product: Product, color: ColorOption, size: string) => {
    const key = `${product.id}__${color.name}__${size}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          pricePkr: product.pricePkr,
          color,
          size,
          quantity: 1,
          image: product.image,
          silhouette: product.silhouette,
        },
      ];
    });
    showToast(`Added ${product.name} (${size}) to bag`);
  };

  const handleAddConfigured3DToCart = (payload: {
    linkedProductId: string;
    colorName: string;
    colorHex: string;
    size: string;
  }) => {
    const product = PRODUCTS.find((p) => p.id === payload.linkedProductId);
    if (!product) return;
    handleAddToCart(
      product,
      { name: payload.colorName, hex: payload.colorHex },
      payload.size
    );
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleToggleWishlist = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        if (product) showToast(`Removed ${product.name} from wishlist`);
        return prev.filter((id) => id !== productId);
      }
      if (product) showToast(`Saved ${product.name} to wishlist`);
      return [...prev, productId];
    });
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1226]">
        <Navbar
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          cartCount={totalCartItems}
          wishlistCount={wishlistIds.length}
          onOpenCart={() => setCartOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
        />

        <main className="flex-1">
          <HeroSection
            onShopNow={() =>
              document
                .getElementById('collections')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            onExploreCollection={() =>
              document
                .getElementById('new-arrivals')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            onJumpTo3D={() =>
              document
                .getElementById('studio-3d')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          />

          <FeaturedCategories onSelectCategory={setActiveCategory} />

          <CatalogSection
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onQuickView={(product, color) =>
              setQuickViewState({ product, color })
            }
          />

          <ThreeProductViewer
            onAddConfiguredToCart={handleAddConfigured3DToCart}
            onInspectProduct={(productId) => {
              const found = PRODUCTS.find((p) => p.id === productId);
              if (found) {
                setQuickViewState({ product: found, color: found.colors[0] });
              }
            }}
          />

          <NewArrivalsSection
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onQuickView={(product, color) =>
              setQuickViewState({ product, color })
            }
          />

          <PromoAndTrustSection onShopPromoCollection={setActiveCategory} />

          <ReviewsAndNewsletter />
        </main>

        <Footer
          onSelectCategory={setActiveCategory}
          onOpenCart={() => setCartOpen(true)}
          onOpenWishlist={() => setWishlistOpen(true)}
        />

        {/* Drawers & Modals */}
        <CartDrawer
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
        />

        <WishlistDrawer
          isOpen={wishlistOpen}
          onClose={() => setWishlistOpen(false)}
          wishlistIds={wishlistIds}
          onRemoveFromWishlist={handleToggleWishlist}
          onMoveToCart={handleAddToCart}
          onQuickView={(product, color) =>
            setQuickViewState({ product, color })
          }
        />

        <QuickViewModal
          product={quickViewState.product}
          initialColor={quickViewState.color}
          isWishlisted={
            quickViewState.product
              ? wishlistIds.includes(quickViewState.product.id)
              : false
          }
          onClose={() => setQuickViewState({ product: null, color: null })}
          onToggleWishlist={handleToggleWishlist}
          onAddToCart={handleAddToCart}
          onOpen3DStudio={() =>
            document
              .getElementById('studio-3d')
              ?.scrollIntoView({ behavior: 'smooth' })
          }
        />

        {/* Lightweight Non-Blocking Feedback Toast */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0B1226] text-white text-xs font-medium shadow-2xl border border-white/15"
          >
            <CheckCircle2 className="w-4 h-4 text-[#93C5FD] shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
