"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import CheckoutModal from './CheckoutModal';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeFromCart, updateQuantity, totalAmount, totalItems } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[80] bg-black/40 backdrop-blur-sm"
              onClick={closeCart} />

            {/* Drawer */}
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-full max-w-sm z-[90] bg-white shadow-2xl flex flex-col">

              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <div>
                  <h2 className="font-bold text-gray-800 text-lg" style={{ fontFamily: 'var(--font-display)' }}>Your Cart</h2>
                  <p className="text-xs text-gray-400">{totalItems} item{totalItems !== 1 ? 's' : ''}</p>
                </div>
                <button onClick={closeCart} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-500 text-xl leading-none">×</button>
              </div>

              {/* Items */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center pb-20">
                    <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mb-4">
                      <svg className="w-8 h-8 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                      </svg>
                    </div>
                    <p className="font-semibold text-gray-500 mb-1">Your cart is empty</p>
                    <p className="text-xs text-gray-400">Add products to begin your ritual</p>
                    <button onClick={closeCart} className="mt-5 px-6 py-2.5 bg-amber-500 text-white text-sm font-semibold rounded-xl hover:bg-amber-600 transition-colors">
                      Browse Products
                    </button>
                  </div>
                ) : (
                  items.map(item => (
                    <motion.div key={item.productId} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }} className="flex gap-3 bg-gray-50 rounded-2xl p-3">
                      <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                        <p className="text-xs text-gray-400 mb-2">{item.volume}</p>
                        <div className="flex items-center justify-between">
                          {/* Qty controls */}
                          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-1 py-0.5">
                            <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-700 rounded transition-colors text-lg leading-none">−</button>
                            <span className="text-sm font-semibold text-gray-700 w-4 text-center">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-700 rounded transition-colors text-lg leading-none">+</button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-amber-600">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                            <button onClick={() => removeFromCart(item.productId)}
                              className="w-6 h-6 flex items-center justify-center rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors text-xs">
                              ✕
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="px-5 py-5 border-t border-gray-100 space-y-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-gray-500 font-medium">Subtotal</span>
                    <span className="text-lg font-bold text-gray-800">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">Free shipping on orders above ₹1,999</p>
                  <button onClick={() => { closeCart(); setCheckoutOpen(true); }}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-colors text-sm tracking-wide">
                    Proceed to Checkout →
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={items}
        onSuccess={() => { /* success screen shown inside modal; user clicks Continue Shopping to close */ }}
      />
    </>
  );
}
