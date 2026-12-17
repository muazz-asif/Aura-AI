import { Instagram, Mail, MapPin, Phone, Share2 } from 'lucide-react';
import { CategoryId } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

export function Footer({
  onSelectCategory,
  onOpenCart,
  onOpenWishlist,
}: FooterProps) {
  const jumpToCategory = (cat: CategoryId) => {
    onSelectCategory(cat);
    document.getElementById('collections')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B1226] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-4">
            <div className="font-display text-2xl font-bold tracking-tight text-white">
              ZAYVAR
            </div>
            <p className="mt-3 text-xs text-slate-400 leading-relaxed max-w-sm">
              Contemporary Pakistani fashion house combining architectural tailoring, breathable regional textiles, and interactive 3D garment inspection for everyday professionals, university creatives, and families.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="#collections"
                aria-label="ZAYVAR Lookbook"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-200 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#studio-3d"
                aria-label="Share 3D Studio"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-200 transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('men')}
                  className="hover:text-white transition-colors"
                >
                  Men's Fashion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('women')}
                  className="hover:text-white transition-colors"
                >
                  Women's Fashion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('kids')}
                  className="hover:text-white transition-colors"
                >
                  Kids' Fashion
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('office')}
                  className="hover:text-white transition-colors"
                >
                  Office Wear
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => jumpToCategory('streetwear')}
                  className="hover:text-white transition-colors"
                >
                  Streetwear
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Support & Policies
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('studio-3d')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="hover:text-white transition-colors"
                >
                  3D Fit & Inspection Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-white transition-colors"
                >
                  Shopping Bag & Delivery Info
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenWishlist}
                  className="hover:text-white transition-colors"
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <span className="text-slate-400">
                  7-Day Size Exchange Policy (Pakistan)
                </span>
              </li>
              <li>
                <span className="text-slate-400">
                  Cash on Delivery & Parcel Verification
                </span>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-4">
              Atelier Contact
            </h3>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#93C5FD] shrink-0 mt-0.5" />
                <span>MM Alam Road, Gulberg III, Lahore & Clifton Block 4, Karachi</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#93C5FD] shrink-0" />
                <span className="font-mono tabular-nums">+92 42 3578 9012</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#93C5FD] shrink-0" />
                <span>studio@zayvar.pk</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} ZAYVAR Studio Pakistan. Frontend e-commerce showcase.</p>
          <p>All prices displayed in Pakistani Rupees (PKR).</p>
        </div>
      </div>
    </footer>
  );
}
