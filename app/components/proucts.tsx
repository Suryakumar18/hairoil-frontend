"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useCart, CartItem } from '@/context/CartContext';
import CheckoutModal from './CheckoutModal';
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';
import api from '@/lib/api';

interface Product {
  _id: string; name: string; price: number; originalPrice: number;
  imageUrl: string; volume: string; rating: number; reviews: number;
  badge?: string; ingredients?: string[]; benefits?: string[];
  inStock: boolean; stock: number; featured: boolean;
  tagline?: string; description?: string;
}

const BADGE_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  Bestseller: { bg: "rgba(212,175,55,0.15)", color: "#d4af37", border: "rgba(212,175,55,0.4)" },
  New:        { bg: "rgba(80,200,120,0.12)", color: "#5ac87a", border: "rgba(80,200,120,0.35)" },
  Limited:    { bg: "rgba(220,80,80,0.12)",  color: "#e06060", border: "rgba(220,80,80,0.35)" },
  "Fan Fav":  { bg: "rgba(150,100,220,0.12)",color: "#b07ee0", border: "rgba(150,100,220,0.35)" },
};

const Stars = ({ rating }: { rating: number }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <svg key={i} width="10" height="10" viewBox="0 0 10 10">
        <path d="M5,0.5 L6.1,3.8 L9.5,3.8 L6.8,5.9 L7.9,9.2 L5,7.1 L2.1,9.2 L3.2,5.9 L0.5,3.8 L3.9,3.8Z"
          fill={i <= Math.floor(rating) ? "#d4af37" : "rgba(212,175,55,0.2)"} />
      </svg>
    ))}
  </div>
);

const GoldDivider = ({ className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.5))" }}/>
    <svg width="12" height="12" viewBox="0 0 12 12"><path d="M6,0 L7.2,4.8 L12,6 L7.2,7.2 L6,12 L4.8,7.2 L0,6 L4.8,4.8Z" fill="rgba(212,175,55,0.7)"/></svg>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212,175,55,0.5), transparent)" }}/>
  </div>
);

const ProductCard = ({ product, onBuyNow }: { product: Product; onBuyNow: (p: Product) => void }) => {
  const { addToCart, openCart } = useCart();
  const { isDark } = useTheme();
  const [added, setAdded] = useState(false);
  const badge = product.badge ? BADGE_STYLES[product.badge] : null;
  const isOutOfStock = !product.inStock || product.stock === 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart({ productId: product._id, name: product.name, price: product.price, originalPrice: product.originalPrice, imageUrl: product.imageUrl, volume: product.volume });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
    openCart();
  };

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] } } }}
      whileHover={{ y: -6, transition: { duration: 0.35, ease: "easeOut" } }}
      className="group relative flex flex-col rounded-2xl border overflow-hidden"
      style={{
        background: isDark ? "linear-gradient(160deg, rgba(14,10,4,0.95) 0%, rgba(4,2,1,1) 100%)" : "#ffffff",
        borderColor: isDark ? "rgba(212,175,55,0.14)" : "rgba(0,0,0,0.08)",
        boxShadow: isDark ? "0 12px 48px rgba(0,0,0,0.55)" : "0 4px 24px rgba(0,0,0,0.06)"
      }}
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: isDark ? "radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.09) 0%, transparent 65%)" : "radial-gradient(ellipse at 50% 0%, rgba(0,0,0,0.03) 0%, transparent 65%)" }} />

      {badge && (
        <div className="absolute top-4 left-4 z-20 px-2.5 py-1 text-[9px] uppercase tracking-widest font-bold rounded-full border backdrop-blur-sm"
          style={{ background: badge.bg, color: badge.color, borderColor: badge.border }}>
          {product.badge}
        </div>
      )}
      <div className="absolute top-4 right-4 z-20 px-2.5 py-1 text-[9px] uppercase tracking-wider rounded-full border backdrop-blur-sm"
        style={{ background: "rgba(0,0,0,0.5)", color: "rgba(212,175,55,0.6)", borderColor: "rgba(212,175,55,0.15)" }}>
        {product.volume}
      </div>

      <div className="relative w-full aspect-[4/3] overflow-hidden flex items-center justify-center"
        style={{ background: isDark ? "radial-gradient(circle at 50% 60%, rgba(30,20,5,1) 0%, rgba(5,3,1,1) 100%)" : "#f5f5f5" }}>
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 opacity-10 group-hover:opacity-25 transition-opacity duration-700"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='100' cy='100' r='90' fill='none' stroke='%23d4af37' stroke-width='0.8'/%3E%3Ccircle cx='100' cy='100' r='70' fill='none' stroke='%23d4af37' stroke-width='0.5'/%3E%3C/svg%3E")`, backgroundSize: "70%", backgroundPosition: "center", backgroundRepeat: "no-repeat" }} />
        <motion.div whileHover={{ scale: 1.07, y: -4 }} transition={{ duration: 0.45, ease: "easeOut" }}
          className="relative z-10 w-[72%] h-[72%] rounded-xl overflow-hidden"
          style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.9), 0 0 40px rgba(212,175,55,0.06)" }}>
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: "inset 0 0 40px rgba(0,0,0,0.7)" }} />
        </motion.div>

        {/* Out of Stock overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-30 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }}>
            <span className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest"
              style={{ background: "#ef4444", color: "#ffffff", boxShadow: "0 4px 16px rgba(239,68,68,0.4)" }}>
              Out of Stock
            </span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none"
          style={{ background: "linear-gradient(to top, rgba(4,2,1,1) 0%, transparent 100%)" }} />
      </div>

      <div className="flex flex-col flex-grow p-5 pt-4">
        <div className="text-[9px] uppercase tracking-[0.25em] mb-1.5 font-medium" style={{ color: isDark ? "rgba(212,175,55,0.55)" : "#888888" }}>
          {product.tagline || product.benefits?.[0] || ''}
        </div>
        <h3 className="text-lg font-bold mb-1 transition-colors duration-300"
          style={{ color: isDark ? "rgba(225,200,148,0.92)" : "#111111", fontFamily: "var(--font-display)" }}>
          {product.name}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <Stars rating={product.rating} />
          <span className="text-[10px]" style={{ color: isDark ? "rgba(212,175,55,0.6)" : "#888888" }}>{product.rating} ({product.reviews?.toLocaleString()})</span>
        </div>
        {product.ingredients && product.ingredients.length > 0 && (
          <div className="text-[10px] uppercase tracking-widest mb-3 font-light" style={{ color: isDark ? "rgba(190,165,110,0.38)" : "#aaaaaa" }}>
            {product.ingredients.slice(0, 3).join(' • ')}
          </div>
        )}
        {product.benefits && product.benefits.length > 0 && (
          <div className="inline-flex self-start items-center gap-1.5 px-3 py-1.5 rounded-full mb-5 text-[10px]"
            style={{ background: isDark ? "rgba(212,175,55,0.06)" : "rgba(0,0,0,0.04)", border: isDark ? "1px solid rgba(212,175,55,0.12)" : "1px solid rgba(0,0,0,0.08)", color: isDark ? "rgba(212,175,55,0.65)" : "#555555" }}>
            <svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3" fill="rgba(212,175,55,0.5)"/></svg>
            {product.benefits[0]}
          </div>
        )}

        <GoldDivider className="mb-4" />

        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-wide" style={{ color: isDark ? "#d4af37" : "#111111", fontFamily: "var(--font-display)" }}>
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] line-through" style={{ color: isDark ? "rgba(180,150,100,0.35)" : "#aaaaaa" }}>
              ₹{product.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>
          <motion.button
            onClick={() => !isOutOfStock && onBuyNow(product)}
            whileHover={isOutOfStock ? {} : { scale: 1.04 }}
            whileTap={isOutOfStock ? {} : { scale: 0.96 }}
            disabled={isOutOfStock}
            className="flex-1 max-w-[120px] h-11 rounded-xl font-bold text-[11px] uppercase tracking-widest overflow-hidden transition-all"
            style={{
              background: isOutOfStock
                ? (isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)")
                : (isDark ? "linear-gradient(135deg, rgba(212,175,55,0.18) 0%, rgba(180,140,30,0.22) 100%)" : "linear-gradient(135deg, #b48745, #7a5424)"),
              border: isDark ? "1px solid rgba(212,175,55,0.45)" : "none",
              color: isOutOfStock ? (isDark ? "rgba(255,255,255,0.2)" : "#bbbbbb") : (isDark ? "#d4af37" : "#ffffff"),
              cursor: isOutOfStock ? "not-allowed" : "pointer",
            }}>
            {isOutOfStock ? "Unavailable" : "Buy Now"}
          </motion.button>
        </div>

        <motion.button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          whileHover={isOutOfStock ? {} : { scale: 1.02 }}
          whileTap={isOutOfStock ? {} : { scale: 0.97 }}
          className="w-full h-10 rounded-xl font-bold text-[11px] uppercase tracking-widest transition-all"
          style={{
            background: isOutOfStock
              ? (isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)")
              : (added ? (isDark ? "rgba(212,175,55,0.2)" : "rgba(0,0,0,0.06)") : "transparent"),
            border: isDark ? "1px solid rgba(212,175,55,0.25)" : "1px solid rgba(0,0,0,0.12)",
            color: isOutOfStock
              ? (isDark ? "rgba(255,255,255,0.15)" : "#cccccc")
              : (added ? (isDark ? "#eed187" : "#111111") : (isDark ? "rgba(212,175,55,0.55)" : "#555555")),
            cursor: isOutOfStock ? "not-allowed" : "pointer",
          }}>
          {isOutOfStock ? "Out of Stock" : (added ? "✓ Added to Cart" : "+ Add to Cart")}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default function Products() {
  const [checkoutItem, setCheckoutItem] = useState<CartItem[] | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const { isDark } = useTheme();
  const pd = useSiteContent('products');
  const eyebrow        = (pd.eyebrow        as string) || 'Ancient Wisdom · Modern Ritual';
  const heading        = (pd.heading        as string) || 'Sacred Hair Oils';
  const subtitle       = (pd.subtitle       as string) || 'Cold-pressed. Ayurveda-rooted. Crafted with 5000-year-old botanical wisdom.';
  const shippingText   = (pd.shippingText   as string) || 'Free shipping on orders above ₹1,999';
  const viewCollText   = (pd.viewCollectionText as string) || 'View Full Collection →';

  useEffect(() => {
    api.get('/products').then(r => setProducts(r.data.products || [])).catch(() => {});
  }, []);

  const handleBuyNow = (p: Product) => {
    setCheckoutItem([{ productId: p._id, name: p.name, price: p.price, originalPrice: p.originalPrice, imageUrl: p.imageUrl, volume: p.volume, quantity: 1 }]);
  };

  const displayProducts = products.length > 0 ? products : [];

  return (
    <section className="relative w-full py-24 px-6 md:px-12 overflow-hidden min-h-screen" style={{ background: isDark ? "#000000" : "#ffffff" }}>
      <div className="absolute inset-0 pointer-events-none z-0" style={{ opacity: 0.03, backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "180px 180px" }} />
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(212,175,55,0.04) 0%, transparent 70%)", filter: "blur(40px)" }} />

      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-16">
          <motion.div initial={{ opacity: 0, y: -10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}
            className="text-[10px] tracking-[0.4em] uppercase font-semibold mb-4" style={{ color: isDark ? "rgba(212,175,55,0.65)" : "#7a5010" }}>
            {eyebrow}
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold tracking-wide mb-3"
            style={{ background: "linear-gradient(135deg, #f6eaac 0%, #d4af37 44%, #9e7415 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "var(--font-display)" }}>
            {heading}
          </motion.h2>
          <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.25 }}
            className="text-sm mb-8 max-w-md" style={{ color: isDark ? "rgba(180,155,110,0.55)" : "#888888", fontStyle: "italic" }}>
            {subtitle}
          </motion.p>
          <GoldDivider className="w-full max-w-[280px]" />
        </div>

        {displayProducts.length > 0 ? (
          <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
            initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8">
            {displayProducts.map(p => <ProductCard key={p._id} product={p} onBuyNow={handleBuyNow} />)}
          </motion.div>
        ) : (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-amber-200 border-t-amber-500 animate-spin" />
          </div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-col items-center mt-16 gap-5">
          <GoldDivider className="w-full max-w-[300px]" />
          <p className="text-xs uppercase tracking-[0.3em]" style={{ color: isDark ? "rgba(212,175,55,0.4)" : "#888888" }}>{shippingText}</p>
          <Link href="/products">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              className="px-10 py-3.5 rounded-full text-xs uppercase tracking-widest font-semibold transition-all duration-300 cursor-pointer"
              style={{ background: "transparent", border: isDark ? "1px solid rgba(212,175,55,0.3)" : "1px solid rgba(0,0,0,0.2)", color: isDark ? "rgba(212,175,55,0.75)" : "#444444" }}>
              {viewCollText}
            </motion.div>
          </Link>
        </motion.div>
      </div>

      {checkoutItem && (
        <CheckoutModal isOpen={true} onClose={() => setCheckoutItem(null)} items={checkoutItem} onSuccess={() => setCheckoutItem(null)} />
      )}
    </section>
  );
}
