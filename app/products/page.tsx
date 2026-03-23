"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useTheme } from '@/context/ThemeContext';
import CheckoutModal from '../components/CheckoutModal';
import { CartItem } from '@/context/CartContext';
import api from '@/lib/api';

interface Product {
  _id: string; name: string; price: number; originalPrice: number;
  imageUrl: string; videoUrl?: string; volume: string; rating: number;
  reviews: number; badge: string; ingredients: string[]; benefits: string[];
  inStock: boolean; stock: number; featured: boolean; description?: string;
}

const BADGES = ['All', 'Bestseller', 'New', 'Limited', 'Fan Fav'];
const SORTS = [
  { label: 'Featured', val: 'featured' },
  { label: 'Price: Low → High', val: 'price_asc' },
  { label: 'Price: High → Low', val: 'price_desc' },
  { label: 'Highest Rated', val: 'rating' },
  { label: 'Most Reviews', val: 'reviews' },
];

const BADGE_COLOR: Record<string, { bg: string; text: string }> = {
  Bestseller: { bg: '#fef9ec', text: '#b45309' },
  New:        { bg: '#f0fdf4', text: '#15803d' },
  Limited:    { bg: '#fef2f2', text: '#b91c1c' },
  'Fan Fav':  { bg: '#faf5ff', text: '#7c3aed' },
};

const Stars = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <svg key={i} width="11" height="11" viewBox="0 0 10 10">
        <path d="M5,0.5 L6.1,3.8 L9.5,3.8 L6.8,5.9 L7.9,9.2 L5,7.1 L2.1,9.2 L3.2,5.9 L0.5,3.8 L3.9,3.8Z"
          fill={i <= Math.floor(rating) ? '#d4af37' : 'rgba(212,175,55,0.2)'} />
      </svg>
    ))}
  </div>
);

export default function ProductsPage() {
  const { addToCart, openCart } = useCart();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [badge, setBadge] = useState('All');
  const [sort, setSort] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [toast, setToast] = useState('');
  const [checkoutItem, setCheckoutItem] = useState<CartItem[] | null>(null);
  const [addedId, setAddedId] = useState('');

  useEffect(() => {
    api.get('/products').then(r => {
      setProducts(r.data.products || []);
    }).catch(() => setProducts([])).finally(() => setLoading(false));
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const handleAddToCart = (p: Product) => {
    addToCart({ productId: p._id, name: p.name, price: p.price, originalPrice: p.originalPrice, imageUrl: p.imageUrl, volume: p.volume });
    setAddedId(p._id);
    setTimeout(() => setAddedId(''), 1500);
    showToast(`${p.name} added to cart`);
    openCart();
  };

  const handleBuyNow = (p: Product) => {
    setCheckoutItem([{ productId: p._id, name: p.name, price: p.price, originalPrice: p.originalPrice, imageUrl: p.imageUrl, volume: p.volume, quantity: 1 }]);
  };

  const filtered = useMemo(() => {
    let list = [...products];
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.ingredients?.some(i => i.toLowerCase().includes(search.toLowerCase())));
    if (badge !== 'All') list = list.filter(p => p.badge === badge);
    if (inStockOnly) list = list.filter(p => p.inStock);
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (sort === 'reviews') list.sort((a, b) => b.reviews - a.reviews);
    else list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return list;
  }, [products, search, badge, sort, inStockOnly]);

  const bg = isDark ? '#0a0806' : '#ffffff';
  const cardBg = isDark ? 'linear-gradient(160deg,rgba(14,10,4,0.95),rgba(4,2,1,1))' : '#ffffff';
  const cardBorder = isDark ? 'rgba(212,175,55,0.14)' : 'rgba(0,0,0,0.08)';
  const textPrimary = isDark ? 'rgba(225,200,148,0.92)' : '#111111';
  const textMuted = isDark ? 'rgba(180,155,110,0.5)' : '#666666';
  const filterBg = isDark ? '#0f0b07' : '#ffffff';
  const filterBorder = isDark ? 'rgba(212,175,55,0.12)' : 'rgba(0,0,0,0.08)';
  const inputBg = isDark ? 'rgba(255,255,255,0.04)' : '#f5f5f5';
  const inputBorder = isDark ? 'rgba(212,175,55,0.18)' : 'rgba(0,0,0,0.12)';
  const inputColor = isDark ? '#e9cb93' : '#111111';

  return (
    <div style={{ background: bg, minHeight: '100vh' }}>

      {/* ── Page Header ── */}
      <div className="relative py-14 px-6 text-center overflow-hidden"
        style={{ background: isDark ? 'linear-gradient(to bottom, #120d08, #0a0806)' : '#ffffff', borderBottom: `1px solid ${filterBorder}` }}>
        <p className="text-[10px] tracking-[0.4em] uppercase font-semibold mb-3" style={{ color: 'rgba(212,175,55,0.7)' }}>Ancient Wisdom · Modern Ritual</p>
        <h1 className="text-4xl md:text-5xl font-bold mb-3" style={{ fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg,#f6eaac 0%,#d4af37 44%,#9e7415 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
          Sacred Hair Oils
        </h1>
        <p className="text-sm max-w-md mx-auto" style={{ color: textMuted, fontStyle: 'italic' }}>
          Cold-pressed. Ayurveda-rooted. Crafted with 5000-year-old botanical wisdom.
        </p>
        <Link href="/" className="inline-flex items-center gap-1 mt-4 text-xs" style={{ color: textMuted }}>← Back to home</Link>
      </div>

      {/* ── Sticky Filter Bar ── */}
      <div className="sticky top-[74px] z-30 border-b px-4 sm:px-8 py-3"
        style={{ background: filterBg, borderColor: filterBorder, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">

          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" fill="none" viewBox="0 0 24 24" stroke={inputColor} strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border outline-none focus:ring-2 focus:ring-amber-100 transition-all"
              style={{ background: inputBg, borderColor: inputBorder, color: inputColor }} />
          </div>

          {/* Badge filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {BADGES.map(b => (
              <button key={b} onClick={() => setBadge(b)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all border"
                style={{
                  background: badge === b ? '#d4af37' : 'transparent',
                  color: badge === b ? '#fff' : textMuted,
                  borderColor: badge === b ? '#d4af37' : filterBorder,
                }}>
                {b}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select value={sort} onChange={e => setSort(e.target.value)}
            className="text-xs rounded-xl px-3 py-2 border outline-none cursor-pointer"
            style={{ background: inputBg, borderColor: inputBorder, color: inputColor }}>
            {SORTS.map(s => <option key={s.val} value={s.val}>{s.label}</option>)}
          </select>

          {/* In stock toggle */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div onClick={() => setInStockOnly(!inStockOnly)}
              className={`w-9 h-5 rounded-full transition-colors relative ${inStockOnly ? 'bg-amber-500' : 'bg-gray-300'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${inStockOnly ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-xs font-medium" style={{ color: textMuted }}>In stock</span>
          </label>

          <p className="text-xs ml-auto" style={{ color: textMuted }}>{filtered.length} products</p>
        </div>
      </div>

      {/* ── Products Grid ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-10 h-10 rounded-full border-2 border-amber-200 border-t-amber-500 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-2xl mb-2">🌿</p>
            <p className="font-semibold" style={{ color: textMuted }}>No products match your filters</p>
            <button onClick={() => { setSearch(''); setBadge('All'); setInStockOnly(false); }} className="mt-3 text-sm text-amber-600 underline">Clear filters</button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            <AnimatePresence>
              {filtered.map(p => (
                <motion.div key={p._id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  whileHover={{ y: -4 }} transition={{ duration: 0.3 }}
                  className="rounded-2xl border overflow-hidden flex flex-col group"
                  style={{ background: cardBg, borderColor: cardBorder, boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.5)' : '0 2px 16px rgba(0,0,0,0.06)' }}>

                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden" style={{ background: isDark ? '#0a0806' : '#f5f5f5' }}>
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    {p.badge && (
                      <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full"
                        style={{ background: BADGE_COLOR[p.badge]?.bg || '#fef9ec', color: BADGE_COLOR[p.badge]?.text || '#b45309' }}>
                        {p.badge}
                      </span>
                    )}
                    <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-1 rounded-full"
                      style={{ background: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.85)', color: textMuted, backdropFilter: 'blur(4px)' }}>
                      {p.volume}
                    </span>
                    {(!p.inStock || p.stock === 0) && (
                      <div className="absolute inset-0 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.52)', backdropFilter: 'blur(2px)' }}>
                        <span className="text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest" style={{ background: '#ef4444', boxShadow: '0 4px 16px rgba(239,68,68,0.4)' }}>Out of Stock</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-4">
                    <h3 className="font-bold text-sm mb-1 leading-snug" style={{ color: textPrimary, fontFamily: 'var(--font-display)' }}>{p.name}</h3>

                    <div className="flex items-center gap-2 mb-2">
                      <Stars rating={p.rating} />
                      <span className="text-[10px]" style={{ color: 'rgba(212,175,55,0.6)' }}>{p.rating} ({p.reviews?.toLocaleString()})</span>
                    </div>

                    {p.ingredients?.length > 0 && (
                      <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: textMuted }}>
                        {p.ingredients.slice(0, 3).join(' · ')}
                      </p>
                    )}

                    <div className="mt-auto space-y-2.5">
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-bold" style={{ color: '#d4af37' }}>₹{p.price.toLocaleString('en-IN')}</span>
                        <span className="text-xs line-through" style={{ color: textMuted }}>₹{p.originalPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] font-bold text-green-600 ml-auto">
                          {Math.round((1 - p.price / p.originalPrice) * 100)}% OFF
                        </span>
                      </div>

                      {(p.inStock && p.stock !== 0) ? (
                        <div className="grid grid-cols-2 gap-2">
                          <motion.button whileTap={{ scale: 0.97 }}
                            onClick={() => handleAddToCart(p)}
                            className="py-2.5 text-xs font-bold rounded-xl border-2 transition-all"
                            style={{ borderColor: '#d4af37', color: addedId === p._id ? '#fff' : '#d4af37', background: addedId === p._id ? '#d4af37' : 'transparent' }}>
                            {addedId === p._id ? '✓ Added' : '+ Cart'}
                          </motion.button>
                          <motion.button whileTap={{ scale: 0.97 }}
                            onClick={() => handleBuyNow(p)}
                            className="py-2.5 text-xs font-bold rounded-xl transition-all text-white"
                            style={{ background: 'linear-gradient(135deg,#d4af37,#b06808)' }}>
                            Buy Now
                          </motion.button>
                        </div>
                      ) : (
                        <button disabled className="w-full py-2.5 text-xs font-bold rounded-xl cursor-not-allowed" style={{ background: '#fee2e2', color: '#ef4444', border: '1px solid #fecaca' }}>
                          Out of Stock
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full text-sm font-semibold shadow-xl"
            style={{ background: '#d4af37', color: '#050300' }}>
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Checkout Modal */}
      {checkoutItem && (
        <CheckoutModal
          isOpen={true}
          onClose={() => setCheckoutItem(null)}
          items={checkoutItem}
          onSuccess={() => setCheckoutItem(null)}
        />
      )}
    </div>
  );
}
