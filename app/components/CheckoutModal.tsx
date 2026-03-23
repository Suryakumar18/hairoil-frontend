"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CartItem, useCart } from '@/context/CartContext';
import api from '@/lib/api';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];             // items to order
  onSuccess?: () => void;        // called after order placed (e.g. clear cart)
}

interface FormData {
  name: string; email: string; mobile: string;
  street: string; city: string; state: string; pincode: string;
}

const EMPTY: FormData = { name: '', email: '', mobile: '', street: '', city: '', state: '', pincode: '' };

type Step = 'details' | 'payment' | 'success';

export default function CheckoutModal({ isOpen, onClose, items, onSuccess }: Props) {
  const { clearCart } = useCart();
  const [step, setStep] = useState<Step>('details');
  const [form, setForm] = useState<FormData>(EMPTY);
  const [payMethod, setPayMethod] = useState<'cod' | 'upi' | 'online'>('cod');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [showToast, setShowToast] = useState(false);
  // Snapshot items at checkout open so clearing cart doesn't break the form
  const [frozenItems, setFrozenItems] = useState(items);
  const [frozenTotal, setFrozenTotal] = useState(0);

  React.useEffect(() => {
    if (isOpen && step === 'details') {
      setFrozenItems(items);
      setFrozenTotal(items.reduce((s, i) => s + i.price * i.quantity, 0));
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const total = step === 'success' ? frozenTotal : items.reduce((s, i) => s + i.price * i.quantity, 0);
  const activeItems = step === 'success' ? frozenItems : items;
  const itemCount = activeItems.reduce((s, i) => s + i.quantity, 0);

  const set = (k: keyof FormData, v: string) => {
    setForm(p => ({ ...p, [k]: v }));
    setError('');
  };

  const validateDetails = () => {
    if (!form.name.trim()) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Enter a valid email address.';
    if (!/^[6-9]\d{9}$/.test(form.mobile)) return 'Enter a valid 10-digit mobile number.';
    if (!form.street.trim()) return 'Please enter your address.';
    if (!form.city.trim()) return 'Please enter your city.';
    if (!/^\d{6}$/.test(form.pincode)) return 'Enter a valid 6-digit pincode.';
    return null;
  };

  const handlePlaceOrder = async () => {
    const err = validateDetails();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const res = await api.post('/orders/guest', {
        guestInfo: { name: form.name, email: form.email, mobile: form.mobile },
        items: frozenItems.map(i => ({
          product: i.productId,
          name: i.name,
          imageUrl: i.imageUrl,
          price: i.price,
          quantity: i.quantity,
        })),
        totalAmount: total,
        shippingAddress: {
          name: form.name,
          street: form.street,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          mobile: form.mobile,
        },
        paymentMethod: payMethod,
      });
      if (res.data.success) {
        setOrderId(res.data.order._id);
        setStep('success');
        clearCart();
        onSuccess?.();
        // Show global success toast
        setShowToast(true);
        setTimeout(() => setShowToast(false), 5000);
      } else {
        setError(res.data.message || 'Something went wrong.');
      }
    } catch {
      setError('Could not place order. Please try again.');
    }
    setLoading(false);
  };

  const handleClose = () => {
    setStep('details');
    setForm(EMPTY);
    setError('');
    setOrderId('');
    onClose();
  };

  return (
    <>
    {/* ── Order Success Toast ── */}
    <AnimatePresence>
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: -60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -60 }}
          transition={{ type: 'spring', damping: 22, stiffness: 300 }}
          className="fixed top-5 left-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl"
          style={{ transform: 'translateX(-50%)', background: '#111827', color: '#fff', minWidth: 280 }}>
          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-sm text-white">Order Placed Successfully!</p>
            <p className="text-xs text-gray-400 mt-0.5">We'll deliver it to you soon 🚀</p>
          </div>
          <button onClick={() => setShowToast(false)} className="ml-auto text-gray-500 hover:text-gray-300 text-lg leading-none">×</button>
        </motion.div>
      )}
    </AnimatePresence>

    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
          style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)' }}>

          <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="w-full sm:max-w-lg max-h-[95vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl">

            {/* ── Success State ── */}
            {step === 'success' ? (
              <div className="p-8">
                {/* Top success banner */}
                <div className="text-center mb-6">
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}
                    className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                    <h2 className="text-2xl font-bold text-gray-800 mb-1" style={{ fontFamily: 'var(--font-display)' }}>Order Confirmed!</h2>
                    <p className="text-gray-500 text-sm">Thank you, <strong>{form.name}</strong>! We've received your order.</p>
                  </motion.div>
                </div>

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                  className="space-y-3">
                  {/* Order ID */}
                  <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-amber-600 font-semibold uppercase tracking-widest mb-0.5">Order ID</p>
                      <p className="font-mono text-sm font-bold text-amber-800">#{orderId.slice(-10).toUpperCase()}</p>
                    </div>
                    <span className="text-2xl">📦</span>
                  </div>

                  {/* Items summary */}
                  <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                    {frozenItems.map(item => (
                      <div key={item.productId} className="flex items-center gap-3">
                        <img src={item.imageUrl} alt={item.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                        <p className="flex-1 text-sm text-gray-700 font-medium truncate">{item.name} <span className="text-gray-400">×{item.quantity}</span></p>
                        <p className="text-sm font-bold text-amber-600 flex-shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 flex justify-between">
                      <span className="text-sm font-bold text-gray-700">Total Paid</span>
                      <span className="text-sm font-bold text-amber-600">₹{frozenTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* Delivery info */}
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl px-5 py-3 text-center">
                    <p className="text-xs text-blue-500 font-semibold uppercase tracking-widest mb-1">Delivery Address</p>
                    <p className="text-sm text-blue-800 font-medium">{form.street}, {form.city}{form.state ? `, ${form.state}` : ''} – {form.pincode}</p>
                  </div>

                  <p className="text-xs text-gray-400 text-center pt-1">
                    Confirmation sent to <strong>{form.email}</strong>. Expected delivery in 5–7 business days.
                  </p>

                  <button onClick={handleClose}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-colors text-sm tracking-wide mt-2">
                    Continue Shopping
                  </button>
                </motion.div>
              </div>
            ) : (
              <>
                {/* ── Header ── */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-3xl z-10">
                  <div>
                    <h2 className="font-bold text-gray-800 text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                      {step === 'details' ? 'Shipping Details' : 'Payment'}
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5">{itemCount} item{itemCount !== 1 ? 's' : ''} · ₹{total.toLocaleString('en-IN')}</p>
                  </div>
                  <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-500 text-lg">×</button>
                </div>

                {/* ── Steps indicator ── */}
                <div className="flex items-center gap-2 px-6 py-3 bg-gray-50 border-b border-gray-100">
                  {['details', 'payment'].map((s, i) => (
                    <React.Fragment key={s}>
                      <div className={`flex items-center gap-1.5 text-xs font-semibold ${step === s ? 'text-amber-600' : i < ['details', 'payment'].indexOf(step) ? 'text-green-500' : 'text-gray-300'}`}>
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === s ? 'bg-amber-500 text-white' : i < ['details', 'payment'].indexOf(step) ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                          {i < ['details', 'payment'].indexOf(step) ? '✓' : i + 1}
                        </div>
                        <span className="capitalize">{s}</span>
                      </div>
                      {i < 1 && <div className="flex-1 h-px bg-gray-200" />}
                    </React.Fragment>
                  ))}
                </div>

                <div className="p-6 space-y-5">
                  {/* ── Order Summary ── */}
                  <div className="bg-gray-50 rounded-2xl p-4 space-y-2">
                    {activeItems.map(item => (
                      <div key={item.productId} className="flex items-center gap-3">
                        <img src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-700 truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">Qty {item.quantity} · {item.volume}</p>
                        </div>
                        <p className="text-sm font-bold text-amber-600 flex-shrink-0">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 pt-2 flex justify-between">
                      <span className="text-sm font-bold text-gray-700">Total</span>
                      <span className="text-sm font-bold text-amber-600">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  {/* ── STEP 1: Shipping Details ── */}
                  {step === 'details' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        {([
                          { label: 'Full Name', key: 'name', type: 'text', placeholder: 'Your full name' },
                          { label: 'Email Address', key: 'email', type: 'email', placeholder: 'you@example.com' },
                          { label: 'Mobile Number', key: 'mobile', type: 'tel', placeholder: '10-digit number' },
                          { label: 'Address / Street', key: 'street', type: 'text', placeholder: 'House no., Street, Area' },
                          { label: 'City', key: 'city', type: 'text', placeholder: 'City' },
                          { label: 'State', key: 'state', type: 'text', placeholder: 'State' },
                          { label: 'Pincode', key: 'pincode', type: 'text', placeholder: '6-digit pincode' },
                        ] as { label: string; key: keyof FormData; type: string; placeholder: string }[]).map(f => (
                          <div key={f.key}>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">{f.label}</label>
                            <input type={f.type} value={form[f.key]} onChange={e => set(f.key, e.target.value)}
                              placeholder={f.placeholder}
                              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── STEP 2: Payment ── */}
                  {step === 'payment' && (
                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-gray-600">Choose Payment Method</p>
                      {[
                        { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: '💵' },
                        { id: 'upi', label: 'UPI / QR Code', desc: 'PhonePe, GPay, Paytm', icon: '📱' },
                        { id: 'online', label: 'Credit / Debit Card', desc: 'Visa, Mastercard, RuPay', icon: '💳' },
                      ].map(m => (
                        <label key={m.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${payMethod === m.id ? 'border-amber-400 bg-amber-50' : 'border-gray-100 hover:border-gray-200'}`}>
                          <input type="radio" name="pay" value={m.id} checked={payMethod === m.id as 'cod' | 'upi' | 'online'} onChange={() => setPayMethod(m.id as 'cod' | 'upi' | 'online')} className="accent-amber-500" />
                          <span className="text-2xl">{m.icon}</span>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{m.label}</p>
                            <p className="text-xs text-gray-400">{m.desc}</p>
                          </div>
                        </label>
                      ))}
                      {payMethod !== 'cod' && (
                        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-xs text-blue-600">
                          For demo purposes, clicking "Place Order" will confirm the order directly.
                        </div>
                      )}
                    </div>
                  )}

                  {/* Error */}
                  {error && (
                    <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>
                  )}

                  {/* CTA */}
                  {step === 'details' ? (
                    <button onClick={() => { const e = validateDetails(); if (e) { setError(e); return; } setStep('payment'); }}
                      className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl transition-colors text-sm tracking-wide">
                      Continue to Payment →
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <button onClick={handlePlaceOrder} disabled={loading}
                        className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white font-bold rounded-2xl transition-colors text-sm tracking-wide flex items-center justify-center gap-2">
                        {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Placing Order…</> : `✓ Place Order · ₹${total.toLocaleString('en-IN')}`}
                      </button>
                      <button onClick={() => setStep('details')} className="w-full py-2.5 text-gray-500 text-sm hover:text-gray-700 transition-colors">← Back to Details</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
