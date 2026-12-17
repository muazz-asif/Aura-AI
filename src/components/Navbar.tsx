import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { CategoryId } from '../types/store';

interface NavbarProps {
  activeCategory: CategoryId;
  onSelectCategory: (category: CategoryId) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
}: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavClick = (
    action:
      | { type: 'section'; targetId: string }
      | { type: 'category'; category: CategoryId; targetId: string }
  ) => {
    setMobileMenuOpen(false);
    if (action.type === 'category') {
      onSelectCategory(action.category);
    }
    scrollToSection(action.targetId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-[#0B1226] whitespace-nowrap shrink-0"
        >
          ZAYVAR
        </a>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
          aria-label="Primary navigation"
        >
          <button
            type="button"
            onClick={() => {
              onSelectCategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="hover:text-[#0B1226] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#2563EB]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() =>
              handleNavClick({
                type: 'category',
                category: 'men',
                targetId: 'collections',
              })
            }
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeCategory === 'men'
                ? 'text-[#0B1226] border-[#2563EB]'
                : 'border-transparent hover:text-[#0B1226] hover:border-[#2563EB]'
            }`}
          >
            Men
          </button>
          <button
            type="button"
            onClick={() =>
              handleNavClick({
                type: 'category',
                category: 'women',
                targetId: 'collections',
              })
            }
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeCategory === 'women'
                ? 'text-[#0B1226] border-[#2563EB]'
                : 'border-transparent hover:text-[#0B1226] hover:border-[#2563EB]'
            }`}
          >
            Women
          </button>
          <button
            type="button"
            onClick={() =>
              handleNavClick({
                type: 'category',
                category: 'kids',
                targetId: 'collections',
              })
            }
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeCategory === 'kids'
                ? 'text-[#0B1226] border-[#2563EB]'
                : 'border-transparent hover:text-[#0B1226] hover:border-[#2563EB]'
            }`}
          >
            Kids
          </button>
          <button
            type="button"
            onClick={() =>
              handleNavClick({ type: 'section', targetId: 'new-arrivals' })
            }
            className="hover:text-[#0B1226] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#2563EB]"
          >
            New Arrivals
          </button>
          <button
            type="button"
            onClick={() =>
              handleNavClick({
                type: 'category',
                category: 'all',
                targetId: 'collections',
              })
            }
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
              activeCategory === 'all'
                ? 'text-[#0B1226] border-transparent hover:border-[#2563EB]'
                : 'border-transparent hover:text-[#0B1226] hover:border-[#2563EB]'
            }`}
          >
            Collections
          </button>
        </nav>

        {/* Zone 3: Compact Utility Cluster */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Toggle product search"
            className="p-2.5 rounded-lg text-slate-700 hover:text-[#0B1226] hover:bg-slate-100 transition-colors"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative p-2.5 rounded-lg text-slate-700 hover:text-[#0B1226] hover:bg-slate-100 transition-colors"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#4F46E5] text-white text-[10px] font-mono tabular-nums font-semibold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0B1226] hover:bg-[#162247] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono tabular-nums text-[#C7D2FE]">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="lg:hidden p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (e.target.value.trim().length > 0) {
                    scrollToSection('collections');
                  }
                }}
                placeholder="Search blazers, hoodies, kurtas, office wear, kids..."
                aria-label="Search garments"
                autoFocus
                className="w-full text-sm text-[#0B1226] placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="text-xs font-medium text-slate-500 hover:text-[#0B1226] whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {[
                {
                  label: 'Home',
                  onClick: () => {
                    setMobileMenuOpen(false);
                    onSelectCategory('all');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  },
                },
                {
                  label: "Men's Fashion",
                  onClick: () =>
                    handleNavClick({
                      type: 'category',
                      category: 'men',
                      targetId: 'collections',
                    }),
                },
                {
                  label: "Women's Fashion",
                  onClick: () =>
                    handleNavClick({
                      type: 'category',
                      category: 'women',
                      targetId: 'collections',
                    }),
                },
                {
                  label: "Kids' Fashion",
                  onClick: () =>
                    handleNavClick({
                      type: 'category',
                      category: 'kids',
                      targetId: 'collections',
                    }),
                },
                {
                  label: 'New Arrivals',
                  onClick: () =>
                    handleNavClick({
                      type: 'section',
                      targetId: 'new-arrivals',
                    }),
                },
                {
                  label: '3D Garment Studio',
                  onClick: () =>
                    handleNavClick({
                      type: 'section',
                      targetId: 'studio-3d',
                    }),
                },
                {
                  label: 'All Collections',
                  onClick: () =>
                    handleNavClick({
                      type: 'category',
                      category: 'all',
                      targetId: 'collections',
                    }),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#0B1226] transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
