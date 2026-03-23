"use client";
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

/* ══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */
type Tab = 'dashboard' | 'products' | 'site-content' | 'orders' | 'users';
type ContentSection = 'hero' | 'about' | 'ingredients' | 'faq' | 'results' | 'footer' | 'products';

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  orderId?: string;
  orderAmount?: number;
  customerName?: string;
  read: boolean;
  createdAt: string;
}

interface Product {
  _id: string; name: string; price: number; originalPrice: number;
  imageUrl: string; videoUrl?: string; volume: string; rating: number;
  reviews: number; badge: string; ingredients: string[]; benefits: string[];
  inStock: boolean; featured: boolean; stock: number;
}
interface Order {
  _id: string;
  user: { name: string; email: string } | null;
  guestInfo?: { name?: string; email?: string; mobile?: string };
  totalAmount: number;
  status: string;
  createdAt: string;
  paymentMethod?: string;
  paymentStatus?: string;
  trackingId?: string;
  shippingAddress?: {
    name?: string;
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    mobile?: string;
  };
  items: { name?: string; imageUrl?: string; quantity: number; price: number }[];
}
interface UserRow {
  _id: string; name: string; email: string; mobile: string;
  role: string; isActive: boolean; createdAt: string;
}
interface Stats {
  totalUsers: number; totalOrders: number; totalProducts: number;
  totalRevenue: number; recentOrders: Order[];
  revenueByDay: { date: string; revenue: number; orders: number }[];
  revenueByMonth: { month: string; revenue: number; orders: number }[];
  ordersByStatus: { _id: string; count: number }[];
  topProducts: { _id: string; name: string; totalSold: number; revenue: number }[];
  lowStockProducts: { _id: string; name: string; stock: number; inStock: boolean; imageUrl?: string }[];
  thisMonthRevenue: number;
  lastMonthRevenue: number;
}

const EMPTY_PRODUCT: Omit<Product, '_id'> = {
  name: '', price: 0, originalPrice: 0, imageUrl: '', videoUrl: '',
  volume: '100ml', rating: 4.5, reviews: 0, badge: '',
  ingredients: [], benefits: [], inStock: true, featured: false, stock: 100,
};

/* ══════════════════════════════════════════
   SHARED UI ATOMS — all use Poppins
══════════════════════════════════════════ */
const AP = { fontFamily: 'var(--font-poppins), sans-serif' }; // admin poppins shorthand

const Field = ({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) => (
  <div>
    <label style={{ ...AP, fontSize: 11, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>{label}</label>
    {children}
    {hint && <p style={{ ...AP, fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{hint}</p>}
  </div>
);

const AInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} style={{ ...AP, ...props.style }}
    className={`w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 font-medium outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-white placeholder:text-gray-400 placeholder:font-normal ${props.className || ''}`} />
);

const ATextarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} style={{ ...AP, ...props.style }}
    className={`w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 font-medium outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-white resize-none placeholder:text-gray-400 placeholder:font-normal ${props.className || ''}`} />
);

const ASelect = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} style={{ ...AP, ...props.style }}
    className={`w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-900 font-medium outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100 transition-all bg-white ${props.className || ''}`} />
);

const SectionCard = ({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="px-6 py-4 border-b border-gray-100">
      <p style={{ ...AP, fontWeight: 700, fontSize: 14, color: '#111827' }}>{title}</p>
      {desc && <p style={{ ...AP, fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{desc}</p>}
    </div>
    <div className="p-6 space-y-5">{children}</div>
  </div>
);

const SaveBtn = ({ onClick, loading, label = 'Save Changes' }: { onClick: () => void; loading?: boolean; label?: string }) => (
  <button onClick={onClick} disabled={loading} style={{ ...AP, fontWeight: 600, fontSize: 13 }}
    className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl transition-colors disabled:opacity-60 shadow-sm shadow-amber-200">
    {loading
      ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</>
      : <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>{label}</>}
  </button>
);

/* ── Sidebar icons ── */
const Icons = {
  dashboard: <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  products:  <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"/></svg>,
  content:   <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>,
  orders:    <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"/></svg>,
  users:     <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>,
  logout:    <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"/></svg>,
};

/* ══════════════════════════════════════════
   STATUS BADGE
══════════════════════════════════════════ */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    pending:    ['#fef3c7', '#92400e'],
    confirmed:  ['#dbeafe', '#1e40af'],
    processing: ['#ede9fe', '#5b21b6'],
    shipped:    ['#e0f2fe', '#0369a1'],
    delivered:  ['#dcfce7', '#166534'],
    cancelled:  ['#fee2e2', '#991b1b'],
  };
  const [bg, text] = map[status] || ['#f3f4f6', '#374151'];
  return (
    <span style={{ ...AP, background: bg, color: text, fontWeight: 600, fontSize: 11, padding: '3px 10px', borderRadius: 20, whiteSpace: 'nowrap', textTransform: 'capitalize' }}>
      {status}
    </span>
  );
}

/* ══════════════════════════════════════════
   MAIN
══════════════════════════════════════════ */
export default function AdminPage() {
  const { user, isAdmin, loading, logout } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<Tab>('dashboard');
  const [orderTab, setOrderTab] = useState<'pending' | 'delivered' | 'all'>('pending');
  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [siteContent, setSiteContent] = useState<Record<string, unknown>>({});
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [activeSection, setActiveSection] = useState<ContentSection>('hero');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderRefreshTick, setOrderRefreshTick] = useState(0);
  const [newOrderBanner, setNewOrderBanner] = useState<{ msg: string; kind: 'order' | 'low_stock' | 'out_of_stock' } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) router.replace('/login');
  }, [user, isAdmin, loading, router]);

  const load = useCallback(async (endpoint: string, setter: (d: unknown) => void) => {
    try { const r = await api.get(endpoint); setter(r.data); }
    catch { showToast('Failed to load data', false); }
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    if (tab === 'dashboard') load('/admin/dashboard', d => setStats((d as { stats: Stats }).stats));
    if (tab === 'products')  load('/products', d => setProducts((d as { products: Product[] }).products));
    if (tab === 'site-content') load('/site-content', d => setSiteContent((d as { content: Record<string, unknown> }).content));
    if (tab === 'users') load('/admin/users', d => setUsers((d as { users: UserRow[] }).users));
  }, [tab, isAdmin, load]);

  useEffect(() => {
    if (!isAdmin || tab !== 'orders') return;
    const q = orderTab === 'all' ? '' : `?status=${orderTab}`;
    load(`/orders${q}`, d => setOrders((d as { orders: Order[] }).orders));
  }, [tab, orderTab, isAdmin, load]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // WebSocket: real-time new order notifications + live order table update
  useEffect(() => {
    if (loading || !isAdmin) return;

    // Request browser notification permission
    if (typeof window !== 'undefined' && 'Notification' in window && window.Notification.permission === 'default') {
      window.Notification.requestPermission();
    }

    // Fetch existing notifications from REST
    api.get('/notifications').then(r => {
      const data = r.data as { notifications: NotificationItem[]; unreadCount: number };
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    }).catch(() => {});

    // Derive WebSocket URL from NEXT_PUBLIC_API_URL
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const wsUrl = apiUrl
      .replace(/\/api$/, '')
      .replace(/^http/, 'ws') + '/ws';

    let ws: WebSocket;
    let reconnectTimer: ReturnType<typeof setTimeout>;
    let alive = true;

    function connect() {
      if (!alive) return;
      ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        // connected — nothing to send, just listen
      };

      ws.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data) as {
            type: string;
            notification: NotificationItem;
            order?: Order;
            product?: { _id: string; name: string; stock: number; imageUrl?: string };
          };

          const { notification: notif } = payload;

          // Always add to notifications bell
          setNotifications(prev => [notif, ...prev]);
          setUnreadCount(prev => prev + 1);

          if (payload.type === 'new_order' && payload.order) {
            setOrders(prev => [payload.order!, ...prev]);
            setNewOrderBanner({ msg: notif.message, kind: 'order' });
            setTimeout(() => setNewOrderBanner(null), 6000);
          }

          if ((payload.type === 'low_stock' || payload.type === 'out_of_stock') && payload.product) {
            setProducts(prev => prev.map(p =>
              p._id === payload.product!._id
                ? { ...p, stock: payload.product!.stock, inStock: payload.product!.stock > 0 }
                : p
            ));
            setNewOrderBanner({
              msg: notif.message,
              kind: payload.type as 'low_stock' | 'out_of_stock',
            });
            setTimeout(() => setNewOrderBanner(null), 8000);
          }

          // OS-level push notification
          if ('Notification' in window && window.Notification.permission === 'granted') {
            new window.Notification(notif.title, { body: notif.message, icon: '/favicon.ico' });
          }
        } catch { /* ignore bad frames */ }
      };

      ws.onclose = () => {
        if (alive) {
          // Auto-reconnect after 3 s
          reconnectTimer = setTimeout(connect, 3000);
        }
      };

      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      alive = false;
      clearTimeout(reconnectTimer);
      if (ws) ws.close();
    };
  }, [isAdmin, loading]);

  const getSection = <T,>(s: string) => (siteContent[s] || {}) as T;
  const setSection = (s: string, d: unknown) => setSiteContent(p => ({ ...p, [s]: d }));
  const saveSection = async (s: string) => {
    setSaving(true);
    try { await api.put(`/site-content/${s}`, { content: siteContent[s] }); showToast(`${s} section saved!`); }
    catch { showToast('Save failed', false); }
    setSaving(false);
  };

  const saveProduct = async () => {
    if (!editingProduct) return;
    try {
      if (editingProduct._id) {
        const res = await api.put(`/products/${editingProduct._id}`, editingProduct);
        const updated: Product = res.data.product;
        setProducts(prev => prev.map(p => p._id === updated._id ? { ...p, ...updated } : p));
        showToast('Product updated!');
      } else {
        const res = await api.post('/products', editingProduct);
        const created: Product = res.data.product;
        setProducts(prev => [created, ...prev]);
        showToast('Product added!');
      }
      setEditingProduct(null);
    } catch { showToast('Failed to save product', false); }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product?')) return;
    try { await api.delete(`/products/${id}`); showToast('Deleted!'); load('/products', d => setProducts((d as { products: Product[] }).products)); }
    catch { showToast('Delete failed', false); }
  };

  if (loading) return (
    <div style={{ ...AP, minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="w-10 h-10 border-[3px] border-amber-100 border-t-amber-500 rounded-full animate-spin mx-auto mb-4" />
        <p style={{ color: '#64748b', fontWeight: 600 }}>Loading admin panel…</p>
      </div>
    </div>
  );
  if (!user || !isAdmin) return null;

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard',    label: 'Dashboard',    icon: Icons.dashboard },
    { id: 'products',     label: 'Products',     icon: Icons.products  },
    { id: 'site-content', label: 'Site Content', icon: Icons.content   },
    { id: 'orders',       label: 'Orders',       icon: Icons.orders    },
    { id: 'users',        label: 'Users',        icon: Icons.users     },
  ];

  return (
    <div style={{ ...AP, display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>

      {/* ══ Toast ══ */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={{ position: 'fixed', top: 20, right: 24, zIndex: 9999, display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px', borderRadius: 12, background: toast.ok ? '#111827' : '#ef4444', color: '#fff', fontWeight: 600, fontSize: 13, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', ...AP }}>
            {toast.ok ? '✓' : '✕'} {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ Live Alert Banner ══ */}
      <AnimatePresence>
        {newOrderBanner && (() => {
          const isOrder = newOrderBanner.kind === 'order';
          const isOut   = newOrderBanner.kind === 'out_of_stock';
          const isLow   = newOrderBanner.kind === 'low_stock';
          const icon    = isOrder ? '📦' : isOut ? '🚫' : '⚠️';
          const label   = isOrder ? 'New Order!' : isOut ? 'Out of Stock!' : 'Low Stock!';
          const accent  = isOrder ? 'rgba(212,175,55,0.9)' : isOut ? '#f87171' : '#fb923c';
          const border  = isOrder ? 'rgba(212,175,55,0.3)' : isOut ? 'rgba(239,68,68,0.4)' : 'rgba(251,146,60,0.4)';
          return (
            <motion.div
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 60, scale: 0.95 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderRadius: 16, background: '#0f172a', color: '#fff', fontWeight: 600, fontSize: 13, boxShadow: '0 12px 40px rgba(0,0,0,0.3)', border: `1px solid ${border}`, ...AP, whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: 20 }}>{icon}</span>
              <div>
                <div style={{ fontSize: 11, color: accent, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 13 }}>{newOrderBanner.msg}</div>
              </div>
              <button onClick={() => { setTab(isOrder ? 'orders' : 'products'); setNewOrderBanner(null); }}
                style={{ marginLeft: 8, padding: '5px 12px', background: 'rgba(255,255,255,0.08)', border: `1px solid ${border}`, borderRadius: 8, color: accent, fontSize: 11, fontWeight: 700, cursor: 'pointer', ...AP }}>
                View
              </button>
              <button onClick={() => setNewOrderBanner(null)}
                style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                ×
              </button>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* ══ Order Detail Modal ══ */}
      <AnimatePresence>
        {selectedOrder && (() => {
          const o = selectedOrder;
          const name    = o.user?.name   || o.guestInfo?.name   || 'Guest';
          const email   = o.user?.email  || o.guestInfo?.email  || '—';
          const mobile  = o.guestInfo?.mobile || o.shippingAddress?.mobile || '—';
          const addr    = o.shippingAddress;
          const isPending = ['pending','confirmed','processing','shipped'].includes(o.status);
          return (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 10000, display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end' }}
              onClick={() => setSelectedOrder(null)}>
              <motion.div
                initial={{ x: 420 }} animate={{ x: 0 }} exit={{ x: 420 }} transition={{ type: 'spring', damping: 28, stiffness: 260 }}
                onClick={e => e.stopPropagation()}
                style={{ width: 460, maxWidth: '100vw', height: '100vh', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 40px rgba(0,0,0,0.15)', overflowY: 'auto' }}>

                {/* Header */}
                <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#fff', zIndex: 1 }}>
                  <div>
                    <p style={{ ...AP, fontWeight: 800, fontSize: 16, color: '#0f172a' }}>Order Details</p>
                    <p style={{ ...AP, fontSize: 12, color: '#94a3b8', fontFamily: 'monospace', marginTop: 2 }}>#{o._id.slice(-8).toUpperCase()} · {new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', background: '#f1f5f9', cursor: 'pointer', fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>×</button>
                </div>

                <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>

                  {/* Status + Payment row */}
                  <div style={{ display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1, background: '#f8fafc', borderRadius: 12, padding: '14px 16px' }}>
                      <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Order Status</p>
                      <StatusBadge status={o.status} />
                    </div>
                    <div style={{ flex: 1, background: '#f8fafc', borderRadius: 12, padding: '14px 16px' }}>
                      <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Payment</p>
                      <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>{o.paymentMethod || 'COD'}</p>
                      <p style={{ ...AP, fontSize: 11, color: o.paymentStatus === 'paid' ? '#16a34a' : '#f59e0b', fontWeight: 600, marginTop: 2 }}>{o.paymentStatus || 'pending'}</p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div style={{ background: '#f8fafc', borderRadius: 12, padding: '16px' }}>
                    <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Customer Information</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      {[
                        { label: 'Name',   value: name },
                        { label: 'Email',  value: email },
                        { label: 'Mobile', value: mobile },
                      ].map(f => (
                        <div key={f.label} style={{ gridColumn: f.label === 'Email' ? 'span 2' : undefined }}>
                          <p style={{ ...AP, fontSize: 10, color: '#94a3b8', fontWeight: 600, marginBottom: 3 }}>{f.label}</p>
                          <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#0f172a', wordBreak: 'break-all' }}>{f.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div style={{ background: '#f8fafc', borderRadius: 12, padding: '16px' }}>
                    <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Shipping Address</p>
                    {addr ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {addr.name && <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{addr.name}</p>}
                        {addr.street && <p style={{ ...AP, fontSize: 13, color: '#374151' }}>{addr.street}</p>}
                        {(addr.city || addr.state || addr.pincode) && (
                          <p style={{ ...AP, fontSize: 13, color: '#374151' }}>
                            {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
                          </p>
                        )}
                        {addr.mobile && <p style={{ ...AP, fontSize: 12, color: '#64748b', marginTop: 4 }}>📞 {addr.mobile}</p>}
                      </div>
                    ) : (
                      <p style={{ ...AP, fontSize: 13, color: '#94a3b8', fontStyle: 'italic' }}>No shipping address provided</p>
                    )}
                  </div>

                  {/* Order Items */}
                  <div>
                    <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>Items Ordered</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {o.items.map((item, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f8fafc', borderRadius: 10, padding: '10px 14px' }}>
                          {item.imageUrl && (
                            <img src={item.imageUrl} alt={item.name || ''} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', background: '#e5e7eb', flexShrink: 0 }} />
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name || 'Product'}</p>
                            <p style={{ ...AP, fontSize: 12, color: '#64748b', marginTop: 2 }}>Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}</p>
                          </div>
                          <p style={{ ...AP, fontSize: 13, fontWeight: 800, color: '#f59e0b', flexShrink: 0 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: '#fffbeb', borderRadius: 12, border: '1px solid #fde68a' }}>
                    <p style={{ ...AP, fontWeight: 700, fontSize: 14, color: '#92400e' }}>Total Amount</p>
                    <p style={{ ...AP, fontWeight: 800, fontSize: 20, color: '#f59e0b' }}>₹{o.totalAmount?.toLocaleString('en-IN')}</p>
                  </div>

                  {/* Tracking ID */}
                  {o.trackingId && (
                    <div style={{ background: '#f0f9ff', borderRadius: 12, padding: '14px 16px', border: '1px solid #bae6fd' }}>
                      <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Tracking ID</p>
                      <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#0f172a', fontFamily: 'monospace' }}>{o.trackingId}</p>
                    </div>
                  )}

                  {/* Actions */}
                  {isPending && (
                    <button onClick={async () => {
                      try {
                        await api.put(`/orders/${o._id}/status`, { status: 'delivered' });
                        showToast('Marked as Delivered!');
                        setSelectedOrder(prev => prev ? { ...prev, status: 'delivered' } : null);
                        const q = orderTab === 'all' ? '' : `?status=${orderTab}`;
                        load(`/orders${q}`, d => setOrders((d as { orders: Order[] }).orders));
                      } catch { showToast('Failed', false); }
                    }}
                      style={{ ...AP, width: '100%', padding: '14px', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                      ✓ Mark as Delivered
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* ══ SIDEBAR ══ */}
      <aside className="hidden md:flex" style={{ width: 240, minHeight: '100vh', background: '#0f172a', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>

        {/* Logo */}
        <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ background: 'linear-gradient(135deg,#f6eaac 0%,#d4af37 50%,#9e7415 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', fontFamily: 'var(--font-display)' }}>
            ShiroVeda
          </div>
          <div style={{ marginTop: 4, display: 'inline-flex', alignItems: 'center', gap: 5, background: 'rgba(212,175,55,0.12)', border: '1px solid rgba(212,175,55,0.2)', borderRadius: 6, padding: '2px 8px' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ color: 'rgba(212,175,55,0.9)', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Admin Panel</span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', paddingLeft: 12, paddingBottom: 8 }}>Navigation</p>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, border: 'none', cursor: 'pointer', transition: 'all 0.15s ease', textAlign: 'left', width: '100%',
                background: active ? 'rgba(212,175,55,0.14)' : 'transparent',
                color: active ? '#fbbf24' : 'rgba(255,255,255,0.55)',
                fontWeight: active ? 700 : 500, fontSize: 13, fontFamily: 'var(--font-poppins)',
                borderLeft: active ? '3px solid #d4af37' : '3px solid transparent',
              }}>
                <span style={{ opacity: active ? 1 : 0.6 }}>{t.icon}</span>
                {t.label}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 10, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg,#d4af37,#9e7415)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name}</p>
              <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 500 }}>Administrator</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <a href="/" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: 600, textDecoration: 'none', border: 'none', cursor: 'pointer', transition: 'background 0.15s' }}>
              ↗ Site
            </a>
            <button onClick={() => { logout(); router.push('/'); }}
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 8, background: 'rgba(239,68,68,0.1)', color: 'rgba(239,68,68,0.7)', fontSize: 11, fontWeight: 600, border: 'none', cursor: 'pointer', transition: 'background 0.15s', fontFamily: 'var(--font-poppins)' }}>
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* ══ MAIN CONTENT ══ */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>

        {/* Top bar */}
        <header style={{ background: '#fff', borderBottom: '1px solid #f1f5f9', padding: '0 20px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 40, boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Mobile: ShiroVeda brand */}
            <span className="md:hidden" style={{ ...AP, fontSize: 16, fontWeight: 800, background: 'linear-gradient(135deg,#d4af37,#9e7415)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>ShiroVeda</span>
            <div className="hidden md:block">
              <p style={{ ...AP, fontSize: 18, fontWeight: 800, color: '#0f172a' }}>{TABS.find(t => t.id === tab)?.label}</p>
              <p style={{ ...AP, fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>ShiroVeda Admin · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <p className="md:hidden" style={{ ...AP, fontSize: 15, fontWeight: 800, color: '#0f172a' }}>{TABS.find(t => t.id === tab)?.label}</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

            {/* Notification Bell */}
            <div ref={notifRef} style={{ position: 'relative' }}>
              <button onClick={() => {
                setNotifOpen(p => !p);
                if (!notifOpen && unreadCount > 0) {
                  api.put('/notifications/read-all').then(() => setUnreadCount(0)).catch(() => {});
                  setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                }
              }} style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg style={{ width: 20, height: 20, color: '#64748b' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
                </svg>
                {unreadCount > 0 && (
                  <span style={{ position: 'absolute', top: 0, right: 0, minWidth: 16, height: 16, borderRadius: 8, background: '#ef4444', color: '#fff', fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px', lineHeight: 1 }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.96 }} transition={{ duration: 0.15 }}
                    style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 320, background: '#fff', borderRadius: 14, border: '1px solid #f1f5f9', boxShadow: '0 16px 48px rgba(0,0,0,0.12)', zIndex: 9999, overflow: 'hidden' }}>
                    <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <p style={{ ...AP, fontWeight: 800, fontSize: 13, color: '#0f172a' }}>Notifications</p>
                      {notifications.length > 0 && (
                        <button onClick={() => {
                          api.put('/notifications/read-all').catch(() => {});
                          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
                          setUnreadCount(0);
                        }} style={{ ...AP, fontSize: 11, color: '#f59e0b', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '32px 16px', textAlign: 'center' }}>
                          <div style={{ fontSize: 32, marginBottom: 8 }}>🔔</div>
                          <p style={{ ...AP, fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>No notifications yet</p>
                        </div>
                      ) : (
                        notifications.slice(0, 20).map(n => (
                          <div key={n._id} style={{ padding: '12px 16px', borderBottom: '1px solid #f8fafc', background: n.read ? '#fff' : '#fffbeb', display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer' }}
                            onClick={() => { setTab('orders'); setNotifOpen(false); }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0,
                              background: n.type === 'out_of_stock' ? '#fee2e2' : n.type === 'low_stock' ? '#fef3c7' : '#dcfce7' }}>
                              {n.type === 'out_of_stock' ? '🚫' : n.type === 'low_stock' ? '⚠️' : '📦'}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <p style={{ ...AP, fontSize: 12, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{n.title}</p>
                              <p style={{ ...AP, fontSize: 11, color: '#64748b', fontWeight: 500, lineHeight: 1.4 }}>{n.message}</p>
                              <p style={{ ...AP, fontSize: 10, color: '#94a3b8', fontWeight: 400, marginTop: 4 }}>
                                {new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            {!n.read && <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#f59e0b', flexShrink: 0, marginTop: 4 }} />}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e' }} />
            <span style={{ ...AP, fontSize: 12, fontWeight: 600, color: '#64748b' }}>Online</span>
          </div>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>

          {/* ══ DASHBOARD ══ */}
          {tab === 'dashboard' && (
            <div style={{ width: '100%' }}>
              {stats ? (
                <>
                  {/* ── KPI Cards ── */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 16, marginBottom: 24 }}>
                    {(() => {
                      const revGrowth = stats.lastMonthRevenue > 0
                        ? Math.round(((stats.thisMonthRevenue - stats.lastMonthRevenue) / stats.lastMonthRevenue) * 100)
                        : stats.thisMonthRevenue > 0 ? 100 : 0;
                      return [
                        { label: 'Total Revenue', value: `₹${stats.totalRevenue?.toLocaleString('en-IN') || 0}`, icon: '₹', color: '#f59e0b', grad: 'linear-gradient(135deg,#fef3c7,#fffbeb)', sub: `This month ₹${stats.thisMonthRevenue?.toLocaleString('en-IN')}`, trend: revGrowth, trendLabel: 'vs last month' },
                        { label: 'Total Orders', value: stats.totalOrders, icon: '📦', color: '#3b82f6', grad: 'linear-gradient(135deg,#dbeafe,#eff6ff)', sub: `${stats.ordersByStatus?.find(s=>s._id==='pending')?.count||0} pending`, trend: null, trendLabel: '' },
                        { label: 'Products', value: stats.totalProducts, icon: '🛍️', color: '#8b5cf6', grad: 'linear-gradient(135deg,#ede9fe,#f5f3ff)', sub: `${stats.lowStockProducts?.length||0} low / out of stock`, trend: null, trendLabel: '' },
                        { label: 'Customers', value: stats.totalUsers, icon: '👥', color: '#10b981', grad: 'linear-gradient(135deg,#d1fae5,#f0fdf4)', sub: 'Registered users', trend: null, trendLabel: '' },
                      ];
                    })().map(s => (
                      <motion.div key={s.label} whileHover={{ y: -3, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }} transition={{ duration: 0.2 }}
                        style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)', cursor: 'default', position: 'relative', overflow: 'hidden' }}>
                        <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: s.grad, opacity: 0.8 }} />
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <p style={{ ...AP, fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</p>
                          <div style={{ width: 38, height: 38, borderRadius: 12, background: s.grad, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800, color: s.color }}>{s.icon}</div>
                        </div>
                        <p style={{ ...AP, fontSize: 28, fontWeight: 900, color: '#0f172a', lineHeight: 1, marginBottom: 6 }}>{s.value}</p>
                        <p style={{ ...AP, fontSize: 11, color: '#94a3b8', fontWeight: 500 }}>{s.sub}</p>
                        {s.trend !== null && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 8 }}>
                            <span style={{ fontSize: 11, fontWeight: 700, color: s.trend >= 0 ? '#10b981' : '#ef4444', background: s.trend >= 0 ? '#d1fae5' : '#fee2e2', borderRadius: 6, padding: '2px 7px' }}>
                              {s.trend >= 0 ? '▲' : '▼'} {Math.abs(s.trend)}%
                            </span>
                            <span style={{ ...AP, fontSize: 10, color: '#94a3b8' }}>{s.trendLabel}</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>

                  {/* ── Charts Row 1: Revenue area + Orders by status pie ── */}
                  {(() => {
                    // Always use real data from API. Only show "no data yet" when 0 total orders.
                    const noOrders = stats.totalOrders === 0;
                    const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
                    const placeholderDay = DAYS.map((d, i) => ({ date: d, revenue: [1200,2800,1800,3400,2200,4100,3200][i], orders: [1,2,1,3,2,4,3][i] }));
                    const areaData = noOrders ? placeholderDay : (stats.revenueByDay || []);
                    const isAreaPlaceholder = noOrders;

                    const STATUS_COLORS: Record<string, string> = { pending: '#f59e0b', processing: '#3b82f6', shipped: '#8b5cf6', delivered: '#10b981', cancelled: '#ef4444' };
                    const realPie = (stats.ordersByStatus || []).map(s => ({ name: s._id, value: s.count, color: STATUS_COLORS[s._id] || '#94a3b8' }));
                    const placeholderPie = [
                      { name: 'pending', value: 1, color: '#f59e0b' },
                      { name: 'delivered', value: 1, color: '#10b981' },
                      { name: 'processing', value: 1, color: '#3b82f6' },
                    ];
                    const isPiePlaceholder = noOrders;
                    const pieData = isPiePlaceholder ? placeholderPie : realPie;

                    return (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, marginBottom: 16 }}>
                    {/* Revenue Area Chart */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: '20px 20px 12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'relative' }}>
                      {isAreaPlaceholder && (
                        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -10%)', zIndex: 2, textAlign: 'center', pointerEvents: 'none' }}>
                          <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>No orders yet</p>
                          <p style={{ ...AP, fontSize: 11, color: '#cbd5e1' }}>Chart will fill as orders come in</p>
                        </div>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                        <div>
                          <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a' }}>Revenue & Orders</p>
                          <p style={{ ...AP, fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Last 7 days</p>
                        </div>
                        <div style={{ display: 'flex', gap: 16 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
                            <span style={{ ...AP, fontSize: 11, color: '#64748b' }}>Revenue</span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#3b82f6' }} />
                            <span style={{ ...AP, fontSize: 11, color: '#64748b' }}>Orders</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ opacity: isAreaPlaceholder ? 0.25 : 1 }}>
                        <ResponsiveContainer width="100%" height={220}>
                          <AreaChart data={areaData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                              </linearGradient>
                              <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fontFamily: 'var(--font-poppins)', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="rev" tick={{ fontSize: 10, fontFamily: 'var(--font-poppins)', fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
                            <YAxis yAxisId="ord" orientation="right" tick={{ fontSize: 10, fontFamily: 'var(--font-poppins)', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            {!isAreaPlaceholder && <Tooltip contentStyle={{ fontFamily: 'var(--font-poppins)', fontSize: 12, borderRadius: 10, border: '1px solid #f1f5f9', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} formatter={((val: unknown, name: unknown) => [name === 'revenue' ? `₹${Number(val).toLocaleString('en-IN')}` : val, name === 'revenue' ? 'Revenue' : 'Orders']) as never} />}
                            <Area yAxisId="rev" type="monotone" dataKey="revenue" stroke="#f59e0b" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                            <Area yAxisId="ord" type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} fill="url(#ordGrad)" dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Orders by Status Pie */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'relative' }}>
                      <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a', marginBottom: 4 }}>Order Status</p>
                      <p style={{ ...AP, fontSize: 11, color: '#94a3b8', marginBottom: 16 }}>Distribution</p>
                      {isPiePlaceholder && (
                        <div style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', zIndex: 2, pointerEvents: 'none' }}>
                          <p style={{ ...AP, fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>No orders yet</p>
                        </div>
                      )}
                      <div style={{ opacity: isPiePlaceholder ? 0.2 : 1 }}>
                        <ResponsiveContainer width="100%" height={160}>
                          <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                              {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                            </Pie>
                            {!isPiePlaceholder && <Tooltip contentStyle={{ fontFamily: 'var(--font-poppins)', fontSize: 12, borderRadius: 10, border: '1px solid #f1f5f9' }} formatter={((v: unknown) => [v, 'Orders']) as never} />}
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {(isPiePlaceholder
                          ? [{ name: 'pending', color: '#f59e0b' }, { name: 'processing', color: '#3b82f6' }, { name: 'shipped', color: '#8b5cf6' }, { name: 'delivered', color: '#10b981' }, { name: 'cancelled', color: '#ef4444' }]
                          : pieData
                        ).map(d => (
                          <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
                              <span style={{ ...AP, fontSize: 11, color: '#64748b', textTransform: 'capitalize' }}>{d.name}</span>
                            </div>
                            <span style={{ ...AP, fontSize: 12, fontWeight: 700, color: isPiePlaceholder ? '#e2e8f0' : '#0f172a' }}>
                              {isPiePlaceholder ? '—' : (d as { value: number }).value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                    );
                  })()}

                  {/* ── Charts Row 2: Monthly bar + Top products ── */}
                  {(() => {
                    const noOrders = stats.totalOrders === 0;
                    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun'];
                    const placeholderMonths = MONTHS.map((m, i) => ({ month: m, revenue: [8000,12000,9500,15000,11000,18000][i], orders: [5,8,6,10,7,12][i] }));
                    const monthData = noOrders ? placeholderMonths : (stats.revenueByMonth || []);
                    const isMonthPlaceholder = noOrders;

                    const colors = ['#f59e0b', '#3b82f6', '#8b5cf6', '#10b981', '#ef4444'];
                    const placeholderProducts = [
                      { name: 'Bhringraj Growth Oil', totalSold: 48, pct: 100 },
                      { name: 'Amla Scalp Elixir', totalSold: 35, pct: 73 },
                      { name: 'Neem Strength Blend', totalSold: 27, pct: 56 },
                      { name: 'Kumkumadi Lustre Oil', totalSold: 19, pct: 40 },
                      { name: 'Hibiscus Night Ritual', totalSold: 12, pct: 25 },
                    ];
                    const realProducts = (stats.topProducts || []).map((p) => ({
                      name: p.name || 'Unknown', totalSold: p.totalSold,
                      pct: Math.round((p.totalSold / (stats.topProducts[0]?.totalSold || 1)) * 100),
                    }));
                    const isProductsPlaceholder = noOrders || realProducts.length === 0;
                    const displayProducts = isProductsPlaceholder ? placeholderProducts : realProducts;

                    return (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    {/* Monthly Revenue Bar */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: '20px 20px 12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'relative' }}>
                      {isMonthPlaceholder && (
                        <div style={{ position: 'absolute', top: '55%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center', zIndex: 2, pointerEvents: 'none' }}>
                          <p style={{ ...AP, fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>No revenue yet</p>
                          <p style={{ ...AP, fontSize: 11, color: '#cbd5e1' }}>Awaiting first orders</p>
                        </div>
                      )}
                      <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a', marginBottom: 4 }}>Monthly Revenue</p>
                      <p style={{ ...AP, fontSize: 11, color: '#94a3b8', marginBottom: 16 }}>Last 6 months</p>
                      <div style={{ opacity: isMonthPlaceholder ? 0.2 : 1 }}>
                        <ResponsiveContainer width="100%" height={200}>
                          <BarChart data={monthData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fontFamily: 'var(--font-poppins)', fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fontFamily: 'var(--font-poppins)', fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `₹${(v/1000).toFixed(0)}k` : `₹${v}`} />
                            {!isMonthPlaceholder && <Tooltip contentStyle={{ fontFamily: 'var(--font-poppins)', fontSize: 12, borderRadius: 10, border: '1px solid #f1f5f9' }} formatter={((v: unknown) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']) as never} />}
                            <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                              {monthData.map((_, i) => (
                                <Cell key={i} fill={i === monthData.length - 1 ? '#f59e0b' : '#fde68a'} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Top Products */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                        <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a' }}>Top Products</p>
                        {isProductsPlaceholder && <span style={{ ...AP, fontSize: 10, fontWeight: 600, color: '#94a3b8', background: '#f1f5f9', padding: '3px 8px', borderRadius: 6 }}>Sample data</span>}
                      </div>
                      <p style={{ ...AP, fontSize: 11, color: '#94a3b8', marginBottom: 16 }}>By units sold</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {displayProducts.map((p, i) => (
                          <div key={i} style={{ opacity: isProductsPlaceholder ? 0.5 : 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                              <span style={{ ...AP, fontSize: 12, fontWeight: 600, color: '#0f172a', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginRight: 8 }}>
                                <span style={{ ...AP, fontSize: 10, fontWeight: 800, color: colors[i], marginRight: 6 }}>#{i + 1}</span>
                                {p.name}
                              </span>
                              <span style={{ ...AP, fontSize: 11, fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                                {isProductsPlaceholder ? '— sold' : `${p.totalSold} sold`}
                              </span>
                            </div>
                            <div style={{ height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${p.pct}%`, background: colors[i], borderRadius: 99, transition: 'width 1s ease' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                    );
                  })()}

                  {/* ── Row 3: Recent orders + Low stock ── */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
                    {/* Recent Orders */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ padding: '18px 24px', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a' }}>Recent Orders</p>
                        <button onClick={() => setTab('orders')} style={{ ...AP, fontSize: 12, fontWeight: 600, color: '#f59e0b', background: 'none', border: 'none', cursor: 'pointer' }}>View all →</button>
                      </div>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ background: '#f8fafc' }}>
                            {['Customer', 'Amount', 'Status', 'Date'].map(h => (
                              <th key={h} style={{ ...AP, textAlign: 'left', padding: '10px 20px', fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(stats.recentOrders || []).length === 0 ? (
                            // Skeleton placeholder rows
                            [1,2,3,4].map(n => (
                              <tr key={n} style={{ borderTop: '1px solid #f8fafc' }}>
                                <td style={{ padding: '14px 20px' }}><div style={{ height: 12, borderRadius: 6, background: '#f1f5f9', width: `${[70,55,80,60][n-1]}%` }} /></td>
                                <td style={{ padding: '14px 20px' }}><div style={{ height: 12, borderRadius: 6, background: '#fef9ec', width: 60 }} /></td>
                                <td style={{ padding: '14px 20px' }}><div style={{ height: 22, borderRadius: 8, background: '#f8fafc', width: 70 }} /></td>
                                <td style={{ padding: '14px 20px' }}><div style={{ height: 12, borderRadius: 6, background: '#f1f5f9', width: 55 }} /></td>
                              </tr>
                            ))
                          ) : (stats.recentOrders || []).map(o => (
                            <tr key={o._id} style={{ borderTop: '1px solid #f8fafc' }}
                              onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')}
                              onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                              <td style={{ ...AP, padding: '12px 20px', fontWeight: 700, fontSize: 13, color: '#0f172a' }}>{o.user?.name || o.guestInfo?.name || 'Guest'}</td>
                              <td style={{ ...AP, padding: '12px 20px', fontWeight: 700, fontSize: 13, color: '#f59e0b' }}>₹{o.totalAmount?.toLocaleString('en-IN')}</td>
                              <td style={{ padding: '12px 20px' }}><StatusBadge status={o.status} /></td>
                              <td style={{ ...AP, padding: '12px 20px', fontSize: 12, color: '#94a3b8', fontWeight: 500 }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                            </tr>
                          ))}
                          {(stats.recentOrders || []).length === 0 && (
                            <tr><td colSpan={4} style={{ ...AP, textAlign: 'center', padding: '10px 20px 18px', fontSize: 12, color: '#cbd5e1', fontWeight: 600 }}>No orders placed yet</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Low Stock Alert Panel */}
                    <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 18, padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 16 }}>⚠️</span>
                        <p style={{ ...AP, fontWeight: 800, fontSize: 15, color: '#0f172a' }}>Stock Alerts</p>
                      </div>
                      <p style={{ ...AP, fontSize: 11, color: '#94a3b8', marginBottom: 16 }}>Products needing restock</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {(stats.lowStockProducts || []).length === 0 ? (
                          <>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: '16px 0 8px', gap: 6 }}>
                              <span style={{ fontSize: 28 }}>✅</span>
                              <p style={{ ...AP, fontSize: 12, color: '#10b981', fontWeight: 700 }}>All products well stocked!</p>
                            </div>
                            {/* Ghost skeleton rows */}
                            {[1,2,3].map(n => (
                              <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: '#f8fafc', border: '1px solid #f1f5f9', opacity: 0.4 }}>
                                <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e2e8f0', flexShrink: 0 }} />
                                <div style={{ flex: 1 }}>
                                  <div style={{ height: 11, borderRadius: 5, background: '#e2e8f0', width: `${[75,60,85][n-1]}%`, marginBottom: 6 }} />
                                  <div style={{ height: 9, borderRadius: 5, background: '#f1f5f9', width: 50 }} />
                                </div>
                                <div style={{ height: 26, width: 36, borderRadius: 6, background: '#e2e8f0' }} />
                              </div>
                            ))}
                          </>
                        ) : (stats.lowStockProducts || []).map(p => {
                          const isOut = p.stock === 0 || !p.inStock;
                          return (
                            <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 12, background: isOut ? '#fff5f5' : '#fffbeb', border: `1px solid ${isOut ? '#fecaca' : '#fde68a'}` }}>
                              {p.imageUrl && <img src={p.imageUrl} alt={p.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ ...AP, fontSize: 12, fontWeight: 700, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                                <p style={{ ...AP, fontSize: 10, fontWeight: 700, color: isOut ? '#ef4444' : '#f59e0b', marginTop: 2 }}>
                                  {isOut ? '🚫 Out of Stock' : `⚠ ${p.stock} left`}
                                </p>
                              </div>
                              <button onClick={() => { setTab('products'); }} style={{ ...AP, fontSize: 10, fontWeight: 700, color: '#64748b', background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', flexShrink: 0 }}>Edit</button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              ) : <Spinner />}
            </div>
          )}

          {/* ══ PRODUCTS ══ */}
          {tab === 'products' && (
            <div style={{ width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <p style={{ ...AP, fontSize: 13, color: '#64748b', fontWeight: 500 }}>{products.length} products in catalogue</p>
                <button onClick={() => setEditingProduct({ ...EMPTY_PRODUCT })}
                  style={{ ...AP, display: 'flex', alignItems: 'center', gap: 6, padding: '10px 20px', background: '#0f172a', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: 'pointer', boxShadow: '0 2px 8px rgba(15,23,42,0.25)', whiteSpace: 'nowrap' }}>
                  + Add Product
                </button>
              </div>

              {/* Product Modal */}
              <AnimatePresence>
                {editingProduct && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(8px)', overflowY: 'auto' }}>
                    <motion.div initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }}
                      style={{ width: '100%', maxWidth: 660, background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.25)' }}>
                      <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
                        <p style={{ ...AP, fontWeight: 800, fontSize: 16, color: '#0f172a' }}>{editingProduct._id ? 'Edit Product' : 'Add New Product'}</p>
                        <button onClick={() => setEditingProduct(null)} style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontSize: 18 }}>×</button>
                      </div>
                      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16, maxHeight: '70vh', overflowY: 'auto' }}>
                        <Field label="Product Name">
                          <AInput value={editingProduct.name || ''} onChange={e => setEditingProduct(p => ({ ...p!, name: e.target.value }))} placeholder="e.g. Bhringraj Growth Oil" />
                        </Field>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                          <Field label="Sale Price (₹)"><AInput type="number" value={editingProduct.price || ''} onChange={e => setEditingProduct(p => ({ ...p!, price: Number(e.target.value) }))} placeholder="1499" /></Field>
                          <Field label="Original Price (₹)"><AInput type="number" value={editingProduct.originalPrice || ''} onChange={e => setEditingProduct(p => ({ ...p!, originalPrice: Number(e.target.value) }))} placeholder="1899" /></Field>
                          <Field label="Volume"><AInput value={editingProduct.volume || ''} onChange={e => setEditingProduct(p => ({ ...p!, volume: e.target.value }))} placeholder="100ml" /></Field>
                          <Field label="Badge">
                            <ASelect value={editingProduct.badge || ''} onChange={e => setEditingProduct(p => ({ ...p!, badge: e.target.value }))}>
                              <option value="">No Badge</option>
                              <option value="Bestseller">Bestseller</option>
                              <option value="New">New</option>
                              <option value="Limited">Limited</option>
                              <option value="Fan Fav">Fan Fav</option>
                            </ASelect>
                          </Field>
                          <Field label="Rating (0-5)"><AInput type="number" step="0.1" min="0" max="5" value={editingProduct.rating || ''} onChange={e => setEditingProduct(p => ({ ...p!, rating: Number(e.target.value) }))} placeholder="4.5" /></Field>
                          <Field label="Reviews Count"><AInput type="number" value={editingProduct.reviews || ''} onChange={e => setEditingProduct(p => ({ ...p!, reviews: Number(e.target.value) }))} placeholder="0" /></Field>
          <Field label="Stock Quantity" hint="Units available. Low-stock alert at ≤ 5, out-of-stock at 0.">
            <AInput type="number" min="0" value={editingProduct.stock !== undefined ? editingProduct.stock : 100} onChange={e => setEditingProduct(p => ({ ...p!, stock: Number(e.target.value) }))} placeholder="100" />
          </Field>
                        </div>
                        <Field label="Image URL" hint="Paste any public image URL">
                          <AInput type="url" value={editingProduct.imageUrl || ''} onChange={e => setEditingProduct(p => ({ ...p!, imageUrl: e.target.value }))} placeholder="https://images.unsplash.com/..." />
                          {editingProduct.imageUrl && <img src={editingProduct.imageUrl} alt="preview" style={{ marginTop: 8, height: 80, width: 80, objectFit: 'cover', borderRadius: 10, border: '1px solid #e2e8f0' }} />}
                        </Field>
                        <Field label="Video URL" hint="Optional — public video URL">
                          <AInput type="url" value={editingProduct.videoUrl || ''} onChange={e => setEditingProduct(p => ({ ...p!, videoUrl: e.target.value }))} placeholder="https://..." />
                        </Field>
                        <Field label="Ingredients" hint="Comma-separated">
                          <AInput value={editingProduct.ingredients?.join(', ') || ''} onChange={e => setEditingProduct(p => ({ ...p!, ingredients: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="Bhringraj, Amla, Brahmi" />
                        </Field>
                        <Field label="Benefits" hint="Comma-separated">
                          <AInput value={editingProduct.benefits?.join(', ') || ''} onChange={e => setEditingProduct(p => ({ ...p!, benefits: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="Regrowth, Strengthens" />
                        </Field>
                        <div style={{ display: 'flex', gap: 20 }}>
                          {[{ label: 'In Stock', field: 'inStock' }, { label: 'Featured', field: 'featured' }].map(t => (
                            <label key={t.field} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                              <input type="checkbox" checked={(editingProduct[t.field as keyof typeof editingProduct] as boolean) ?? false} onChange={e => setEditingProduct(p => ({ ...p!, [t.field]: e.target.checked }))} style={{ width: 16, height: 16, accentColor: '#f59e0b' }} />
                              <span style={{ ...AP, fontSize: 13, fontWeight: 600, color: '#374151' }}>{t.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div style={{ padding: '16px 24px', borderTop: '1px solid #f1f5f9', background: '#f8fafc', display: 'flex', gap: 10 }}>
                        <button onClick={saveProduct}
                          style={{ ...AP, flex: 1, padding: '11px 0', background: '#0f172a', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                          {editingProduct._id ? 'Update Product' : 'Add Product'}
                        </button>
                        <button onClick={() => setEditingProduct(null)}
                          style={{ ...AP, padding: '11px 20px', background: '#fff', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: 12, fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                          Cancel
                        </button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Products table */}
              <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                        {['Image', 'Product', 'Price', 'Volume', 'Rating', 'Badge', 'Stock', 'Featured', 'Actions'].map(h => (
                          <th key={h} style={{ ...AP, textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p._id} style={{ borderBottom: '1px solid #f8fafc' }} onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')} onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                          <td style={{ padding: '10px 16px' }}>
                            <img src={p.imageUrl} alt={p.name} style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 10, border: '1px solid #e2e8f0', display: 'block' }} />
                          </td>
                          <td style={{ padding: '10px 16px', minWidth: 180 }}>
                            <p style={{ ...AP, fontWeight: 700, fontSize: 13, color: '#0f172a', marginBottom: 2 }}>{p.name}</p>
                            <p style={{ ...AP, fontSize: 11, color: '#94a3b8' }}>{p.ingredients?.slice(0, 2).join(', ')}{p.ingredients?.length > 2 ? '…' : ''}</p>
                          </td>
                          <td style={{ padding: '10px 16px', whiteSpace: 'nowrap' }}>
                            <p style={{ ...AP, fontWeight: 800, fontSize: 13, color: '#f59e0b' }}>₹{p.price.toLocaleString('en-IN')}</p>
                            <p style={{ ...AP, fontSize: 11, color: '#94a3b8', textDecoration: 'line-through' }}>₹{p.originalPrice.toLocaleString('en-IN')}</p>
                          </td>
                          <td style={{ ...AP, padding: '10px 16px', fontSize: 13, color: '#374151', fontWeight: 600 }}>{p.volume}</td>
                          <td style={{ ...AP, padding: '10px 16px', fontSize: 13, color: '#374151', fontWeight: 600 }}>{p.rating}★ <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: 11 }}>({p.reviews})</span></td>
                          <td style={{ padding: '10px 16px' }}>
                            {p.badge ? <span style={{ ...AP, background: '#fef3c7', color: '#92400e', fontWeight: 700, fontSize: 11, padding: '3px 10px', borderRadius: 20 }}>{p.badge}</span>
                              : <span style={{ ...AP, color: '#cbd5e1', fontSize: 12 }}>—</span>}
                          </td>
                          <td style={{ padding: '10px 16px' }}>
                            {(() => {
                              const s = p.stock ?? 100;
                              const outOfStock = !p.inStock || s === 0;
                              const low = s <= 5 && s > 0;
                              const bg = outOfStock ? '#fee2e2' : low ? '#fef3c7' : '#dcfce7';
                              const color = outOfStock ? '#991b1b' : low ? '#92400e' : '#166534';
                              return (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                                  <span style={{ ...AP, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: bg, color, display: 'inline-block', width: 'fit-content' }}>
                                    {outOfStock ? '⚠ Out of Stock' : low ? `⚠ Low: ${s} left` : `${s} in stock`}
                                  </span>
                                </div>
                              );
                            })()}
                          </td>
                          <td style={{ padding: '10px 16px' }}>
                            <span style={{ ...AP, fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: p.featured ? '#ede9fe' : '#f3f4f6', color: p.featured ? '#5b21b6' : '#9ca3af' }}>
                              {p.featured ? 'Yes' : 'No'}
                            </span>
                          </td>
                          <td style={{ padding: '10px 16px' }}>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button onClick={() => setEditingProduct({ ...p, stock: p.stock ?? 100 })}
                                style={{ ...AP, padding: '6px 14px', background: '#f8fafc', color: '#0f172a', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                Edit
                              </button>
                              <button onClick={() => deleteProduct(p._id)}
                                style={{ ...AP, padding: '6px 14px', background: '#fff5f5', color: '#ef4444', border: '1px solid #fee2e2', borderRadius: 8, fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {products.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8', ...AP, fontWeight: 600 }}>No products yet. Click &quot;+ Add Product&quot; to get started.</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══ SITE CONTENT ══ */}
          {tab === 'site-content' && (
            <div style={{ width: '100%' }}>
              <p style={{ ...AP, fontSize: 13, color: '#64748b', marginBottom: 20 }}>Edit every section of your website. Images and videos are set by URL — no file uploads needed.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
                {(['hero','products','about','ingredients','faq','results','footer'] as ContentSection[]).map(s => (
                  <button key={s} onClick={() => setActiveSection(s)}
                    style={{ ...AP, padding: '8px 18px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12, textTransform: 'capitalize', transition: 'all 0.15s',
                      background: activeSection === s ? '#0f172a' : '#fff',
                      color: activeSection === s ? '#fff' : '#64748b',
                      boxShadow: activeSection === s ? '0 2px 8px rgba(15,23,42,0.2)' : '0 0 0 1px #e2e8f0',
                    }}>
                    {s}
                  </button>
                ))}
              </div>
              {activeSection === 'hero'        && <HeroEditor        data={getSection('hero')}        onChange={d => setSection('hero', d)}        onSave={() => saveSection('hero')}        saving={saving} />}
              {activeSection === 'products'    && <ProductsContentEditor data={getSection('products')} onChange={d => setSection('products', d)} onSave={() => saveSection('products')} saving={saving} />}
              {activeSection === 'about'       && <AboutEditor       data={getSection('about')}       onChange={d => setSection('about', d)}       onSave={() => saveSection('about')}       saving={saving} />}
              {activeSection === 'ingredients' && <IngredientsEditor data={getSection('ingredients')} onChange={d => setSection('ingredients', d)} onSave={() => saveSection('ingredients')} saving={saving} />}
              {activeSection === 'faq'         && <FaqEditor         data={getSection('faq')}         onChange={d => setSection('faq', d)}         onSave={() => saveSection('faq')}         saving={saving} />}
              {activeSection === 'results'     && <ResultsEditor     data={getSection('results')}     onChange={d => setSection('results', d)}     onSave={() => saveSection('results')}     saving={saving} />}
              {activeSection === 'footer'      && <FooterEditor      data={getSection('footer')}      onChange={d => setSection('footer', d)}      onSave={() => saveSection('footer')}      saving={saving} />}
            </div>
          )}

          {/* ══ ORDERS ══ */}
          {tab === 'orders' && (
            <div style={{ width: '100%' }}>
              {/* 3 sub-tabs */}
              <div style={{ display: 'flex', gap: 4, marginBottom: 20, background: '#f1f5f9', padding: 4, borderRadius: 14, width: 'fit-content' }}>
                {([
                  { id: 'pending' as const, label: '🕐 Pending', color: '#92400e' },
                  { id: 'delivered' as const, label: '✅ Delivered', color: '#166534' },
                  { id: 'all' as const, label: '📋 All Orders', color: '#1e40af' },
                ]).map(t => (
                  <button key={t.id} onClick={() => setOrderTab(t.id)}
                    style={{ ...AP, padding: '8px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12, transition: 'all 0.15s',
                      background: orderTab === t.id ? '#fff' : 'transparent',
                      color: orderTab === t.id ? t.color : '#64748b',
                      boxShadow: orderTab === t.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                    }}>
                    {t.label}
                  </button>
                ))}
              </div>

              <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                        {['Order ID', 'Customer', 'Amount', 'Items', 'Status', 'Date', 'Actions'].map(h => (
                          <th key={h} style={{ ...AP, textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(o => {
                        const name  = o.user?.name  || o.guestInfo?.name  || 'Guest';
                        const email = o.user?.email || o.guestInfo?.email || '—';
                        const isPending = ['pending','confirmed','processing','shipped'].includes(o.status);
                        return (
                          <tr key={o._id} style={{ borderBottom: '1px solid #f8fafc' }} onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')} onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                            <td style={{ ...AP, padding: '13px 16px', fontFamily: 'monospace', fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>#{o._id.slice(-8).toUpperCase()}</td>
                            <td style={{ ...AP, padding: '13px 16px' }}>
                              <div style={{ fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{name}</div>
                              <div style={{ fontSize: 11, color: '#64748b', marginTop: 1 }}>{email}</div>
                            </td>
                            <td style={{ ...AP, padding: '13px 16px', fontWeight: 800, fontSize: 13, color: '#f59e0b' }}>₹{o.totalAmount?.toLocaleString('en-IN')}</td>
                            <td style={{ ...AP, padding: '13px 16px', fontSize: 12, color: '#64748b' }}>{o.items?.length} item{o.items?.length !== 1 ? 's' : ''}</td>
                            <td style={{ padding: '13px 16px' }}><StatusBadge status={o.status} /></td>
                            <td style={{ ...AP, padding: '13px 16px', fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                            <td style={{ padding: '13px 16px' }}>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <button onClick={() => setSelectedOrder(o)}
                                  style={{ ...AP, padding: '6px 12px', background: '#f0f9ff', color: '#0369a1', border: '1px solid #bae6fd', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                  View Details
                                </button>
                                {isPending && (
                                  <button onClick={async () => {
                                    try {
                                      await api.put(`/orders/${o._id}/status`, { status: 'delivered' });
                                      showToast('Marked as Delivered!');
                                      const q = orderTab === 'all' ? '' : `?status=${orderTab}`;
                                      load(`/orders${q}`, d => setOrders((d as { orders: Order[] }).orders));
                                    } catch { showToast('Failed', false); }
                                  }}
                                    style={{ ...AP, padding: '6px 12px', background: '#f0fdf4', color: '#166534', border: '1px solid #bbf7d0', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                    ✓ Deliver
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  {orders.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8', ...AP, fontWeight: 600 }}>
                      {orderTab === 'pending' ? 'No pending orders right now.' : orderTab === 'delivered' ? 'No delivered orders yet.' : 'No orders found.'}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ══ USERS ══ */}
          {tab === 'users' && (
            <div style={{ width: '100%' }}>
              <p style={{ ...AP, fontSize: 13, color: '#64748b', marginBottom: 20 }}>{users.length} registered users</p>
              <div style={{ background: '#fff', border: '1px solid #f1f5f9', borderRadius: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                        {['Name', 'Email', 'Mobile', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                          <th key={h} style={{ ...AP, textAlign: 'left', padding: '12px 16px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.map(u => (
                        <tr key={u._id} style={{ borderBottom: '1px solid #f8fafc' }} onMouseEnter={e => (e.currentTarget.style.background = '#fafafa')} onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                          <td style={{ ...AP, padding: '13px 16px', fontWeight: 800, fontSize: 13, color: '#0f172a' }}>{u.name}</td>
                          <td style={{ ...AP, padding: '13px 16px', fontSize: 12, color: '#64748b' }}>{u.email}</td>
                          <td style={{ ...AP, padding: '13px 16px', fontSize: 12, color: '#64748b' }}>{u.mobile}</td>
                          <td style={{ padding: '13px 16px' }}>
                            <select value={u.role} style={{ ...AP, fontSize: 12, fontWeight: 600, padding: '5px 10px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#0f172a', outline: 'none', cursor: 'pointer' }}
                              onChange={async e => {
                                try { await api.put(`/admin/users/${u._id}/role`, { role: e.target.value }); showToast('Role updated!'); load('/admin/users', d => setUsers((d as { users: UserRow[] }).users)); }
                                catch { showToast('Failed', false); }
                              }}>
                              <option value="user">User</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td style={{ padding: '13px 16px' }}>
                            <span style={{ ...AP, fontSize: 11, fontWeight: 700, padding: '4px 10px', borderRadius: 20, background: u.isActive ? '#dcfce7' : '#fee2e2', color: u.isActive ? '#166534' : '#991b1b' }}>
                              {u.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td style={{ ...AP, padding: '13px 16px', fontSize: 11, color: '#94a3b8' }}>{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                          <td style={{ padding: '13px 16px' }}>
                            <button onClick={async () => {
                              try { await api.put(`/admin/users/${u._id}/toggle`); showToast('Updated!'); load('/admin/users', d => setUsers((d as { users: UserRow[] }).users)); }
                              catch { showToast('Failed', false); }
                            }}
                              style={{ ...AP, padding: '6px 14px', fontSize: 11, fontWeight: 700, borderRadius: 8, border: `1px solid ${u.isActive ? '#fee2e2' : '#bbf7d0'}`, background: u.isActive ? '#fff5f5' : '#f0fdf4', color: u.isActive ? '#ef4444' : '#166534', cursor: 'pointer' }}>
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8', ...AP }}>No users yet.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* ══ Mobile bottom nav (md and below) ══ */}
        <nav className="md:hidden" style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-around', padding: '8px 0', position: 'sticky', bottom: 0, zIndex: 50, flexShrink: 0 }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '6px 10px', border: 'none', background: 'none', cursor: 'pointer', color: active ? '#fbbf24' : 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-poppins)', fontSize: 9, fontWeight: active ? 700 : 500, transition: 'color 0.15s', minWidth: 52 }}>
                <span style={{ opacity: active ? 1 : 0.5 }}>{t.icon}</span>
                {t.label.split(' ')[0]}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SECTION EDITORS
══════════════════════════════════════════ */

function ProductsContentEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { eyebrow?: string; heading?: string; subtitle?: string; shippingText?: string; viewCollectionText?: string };
  const set = (k: string, v: string) => onChange({ ...d, [k]: v });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(420px,1fr))', gap: 16 }}>
      <SectionCard title="Products Section Header">
        <Field label="Eyebrow Text" hint="Small text above the heading"><AInput value={d.eyebrow||''} onChange={e=>set('eyebrow',e.target.value)} placeholder="Ancient Wisdom · Modern Ritual" /></Field>
        <Field label="Section Heading"><AInput value={d.heading||''} onChange={e=>set('heading',e.target.value)} placeholder="Sacred Hair Oils" /></Field>
        <Field label="Subtitle / Description"><ATextarea rows={2} value={d.subtitle||''} onChange={e=>set('subtitle',e.target.value)} placeholder="Cold-pressed. Ayurveda-rooted..." /></Field>
      </SectionCard>
      <SectionCard title="Products Section Footer">
        <Field label="Shipping Banner Text"><AInput value={d.shippingText||''} onChange={e=>set('shippingText',e.target.value)} placeholder="Free shipping on orders above ₹1,999" /></Field>
        <Field label="View Collection Button Text"><AInput value={d.viewCollectionText||''} onChange={e=>set('viewCollectionText',e.target.value)} placeholder="View Full Collection →" /></Field>
        <SaveBtn onClick={onSave} loading={saving} />
      </SectionCard>
    </div>
  );
}

function HeroEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { badge?: string; headline?: string; subtitle?: string; imageUrl?: string; videoUrl?: string; ctaText?: string; stat1?: Record<string,string>; stat2?: Record<string,string>; stat3?: Record<string,string> };
  const set = (k: string, v: unknown) => onChange({ ...d, [k]: v });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(480px,1fr))', gap: 16 }}>
      <SectionCard title="Hero Text">
        <Field label="Badge / Eyebrow"><AInput value={d.badge||''} onChange={e=>set('badge',e.target.value)} placeholder="Ayurvedic Excellence · Est. 2020" /></Field>
        <Field label="Headline" hint="The large animated heading"><AInput value={d.headline||''} onChange={e=>set('headline',e.target.value)} placeholder="Awaken Your Hair's Vitality" /></Field>
        <Field label="Body Text"><ATextarea rows={4} value={d.subtitle||''} onChange={e=>set('subtitle',e.target.value)} /></Field>
        <Field label="CTA Button Text"><AInput value={d.ctaText||''} onChange={e=>set('ctaText',e.target.value)} placeholder="Discover the Ritual" /></Field>
      </SectionCard>
      <div style={{display:'flex',flexDirection:'column',gap:16}}>
        <SectionCard title="Hero Media" desc="Images and videos loaded by URL">
          <Field label="Hero Image URL"><AInput type="url" value={d.imageUrl||''} onChange={e=>set('imageUrl',e.target.value)} placeholder="https://..." />
            {d.imageUrl && <img src={d.imageUrl as string} alt="preview" style={{marginTop:8,height:80,borderRadius:10,objectFit:'cover',border:'1px solid #e2e8f0'}}/>}
          </Field>
          <Field label="Hero Video URL"><AInput type="url" value={d.videoUrl||''} onChange={e=>set('videoUrl',e.target.value)} placeholder="https://..." /></Field>
        </SectionCard>
        <SectionCard title="Stats">
          {(['stat1','stat2','stat3'] as const).map((s,i)=>(
            <div key={s} style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:10}}>
              <Field label={`Stat ${i+1} Value`}><AInput value={(d[s] as Record<string,string>)?.value||''} onChange={e=>set(s,{...((d[s]||{}) as object),value:e.target.value})} placeholder="94%" /></Field>
              <Field label="Label"><AInput value={(d[s] as Record<string,string>)?.label||''} onChange={e=>set(s,{...((d[s]||{}) as object),label:e.target.value})} placeholder="saw reduced hair fall" /></Field>
            </div>
          ))}
        </SectionCard>
        <SaveBtn onClick={onSave} loading={saving} />
      </div>
    </div>
  );
}

function AboutEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { title?: string; description?: string; pillars?: Record<string,string>[] };
  const pillars = d.pillars || [{},{},{}];
  const setPillar = (i: number, k: string, v: string) => onChange({ ...d, pillars: pillars.map((p,idx)=>idx===i?{...p,[k]:v}:p) });
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(420px,1fr))',gap:16}}>
      <SectionCard title="About Section">
        <Field label="Promise Title"><AInput value={d.title||''} onChange={e=>onChange({...d,title:e.target.value})} placeholder="Our Promise" /></Field>
        <Field label="Promise Quote"><ATextarea rows={4} value={d.description||''} onChange={e=>onChange({...d,description:e.target.value})} /></Field>
        <SaveBtn onClick={onSave} loading={saving} />
      </SectionCard>
      <SectionCard title="Three Pillars">
        {pillars.map((p,i)=>(
          <div key={i} style={{padding:16,background:'#f8fafc',borderRadius:12,display:'flex',flexDirection:'column',gap:10,marginBottom:12}}>
            <p style={{...AP,fontSize:11,fontWeight:700,color:'#94a3b8',textTransform:'uppercase'}}>Pillar {i+1}</p>
            <div style={{display:'grid',gridTemplateColumns:'56px 1fr',gap:10}}>
              <Field label="Icon"><AInput value={p.icon||''} onChange={e=>setPillar(i,'icon',e.target.value)} placeholder="📜" /></Field>
              <Field label="Title"><AInput value={p.title||''} onChange={e=>setPillar(i,'title',e.target.value)} placeholder="Ancient Wisdom" /></Field>
            </div>
            <Field label="Description"><ATextarea rows={2} value={p.description||''} onChange={e=>setPillar(i,'description',e.target.value)} /></Field>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

function IngredientsEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { title?: string; subtitle?: string; videoUrl?: string; items?: Record<string,string>[] };
  const items = d.items || [];
  const setItem = (i: number, k: string, v: string) => onChange({ ...d, items: items.map((it,idx)=>idx===i?{...it,[k]:v}:it) });
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <SectionCard title="Section Header">
        <Field label="Title"><AInput value={d.title||''} onChange={e=>onChange({...d,title:e.target.value})} placeholder="The Sacred Four" /></Field>
        <Field label="Subtitle"><AInput value={d.subtitle||''} onChange={e=>onChange({...d,subtitle:e.target.value})} /></Field>
        <Field label="Video URL" hint="Video shown alongside ingredients"><AInput type="url" value={d.videoUrl||''} onChange={e=>onChange({...d,videoUrl:e.target.value})} placeholder="https://..." /></Field>
      </SectionCard>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(380px,1fr))',gap:16}}>
      {items.map((it,i)=>(
        <SectionCard key={i} title={`Ingredient ${i+1}${it.name?` — ${it.name}`:''}`}>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <Field label="Name"><AInput value={it.name||''} onChange={e=>setItem(i,'name',e.target.value)} placeholder="Bhringraj" /></Field>
            <Field label="Subtitle"><AInput value={it.subtitle||''} onChange={e=>setItem(i,'subtitle',e.target.value)} placeholder="The King of Hair" /></Field>
          </div>
          <Field label="Description"><ATextarea rows={2} value={it.description||''} onChange={e=>setItem(i,'description',e.target.value)} /></Field>
          <Field label="Benefit Tag"><AInput value={it.benefit||''} onChange={e=>setItem(i,'benefit',e.target.value)} placeholder="Follicle Awakening" /></Field>
          <Field label="Image URL" hint="Paste any public image URL">
            <AInput type="url" value={it.imageUrl||''} onChange={e=>setItem(i,'imageUrl',e.target.value)} placeholder="https://..." />
            {it.imageUrl && <img src={it.imageUrl} alt="" style={{marginTop:8,height:64,width:64,objectFit:'cover',borderRadius:8,border:'1px solid #e2e8f0'}}/>}
          </Field>
          <button onClick={()=>onChange({...d,items:items.filter((_,idx)=>idx!==i)})} style={{...AP,fontSize:12,fontWeight:600,color:'#ef4444',background:'none',border:'none',cursor:'pointer',textAlign:'left'}}>− Remove</button>
        </SectionCard>
      ))}
      </div>
      <button onClick={()=>onChange({...d,items:[...items,{name:'',subtitle:'',description:'',benefit:'',imageUrl:''}]})}
        style={{...AP,padding:'14px',background:'#f8fafc',border:'2px dashed #e2e8f0',borderRadius:14,fontSize:13,fontWeight:600,color:'#64748b',cursor:'pointer',width:'100%'}}>
        + Add Ingredient
      </button>
      <SaveBtn onClick={onSave} loading={saving} />
    </div>
  );
}

function FaqEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { title?: string; items?: Record<string,string>[] };
  const items = d.items || [];
  return (
    <div style={{display:'flex',flexDirection:'column',gap:16}}>
      <SectionCard title="FAQ Section">
        <Field label="Section Title"><AInput value={d.title||''} onChange={e=>onChange({...d,title:e.target.value})} placeholder="Frequently Asked" /></Field>
      </SectionCard>
      <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(420px,1fr))',gap:16}}>
      {items.map((it,i)=>(
        <SectionCard key={i} title={`Question ${i+1}`}>
          <Field label="Question"><AInput value={it.question||''} onChange={e=>onChange({...d,items:items.map((x,idx)=>idx===i?{...x,question:e.target.value}:x)})} placeholder="How long to see results?" /></Field>
          <Field label="Answer"><ATextarea rows={3} value={it.answer||''} onChange={e=>onChange({...d,items:items.map((x,idx)=>idx===i?{...x,answer:e.target.value}:x)})} /></Field>
          <button onClick={()=>onChange({...d,items:items.filter((_,idx)=>idx!==i)})} style={{...AP,fontSize:12,fontWeight:600,color:'#ef4444',background:'none',border:'none',cursor:'pointer'}}>− Remove</button>
        </SectionCard>
      ))}
      </div>
      <button onClick={()=>onChange({...d,items:[...items,{question:'',answer:''}]})}
        style={{...AP,padding:'14px',background:'#f8fafc',border:'2px dashed #e2e8f0',borderRadius:14,fontSize:13,fontWeight:600,color:'#64748b',cursor:'pointer',width:'100%'}}>
        + Add Question
      </button>
      <SaveBtn onClick={onSave} loading={saving} />
    </div>
  );
}

function ResultsEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { title?: string; statHighlight?: string; statText?: string; beforeImage?: string; afterImage?: string; testimonial?: Record<string,unknown> };
  const t = (d.testimonial || {}) as Record<string,unknown>;
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(400px,1fr))',gap:16}}>
      <SectionCard title="Stats">
        <Field label="Section Title"><AInput value={d.title||''} onChange={e=>onChange({...d,title:e.target.value})} /></Field>
        <div style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:12}}>
          <Field label="Highlight"><AInput value={d.statHighlight||''} onChange={e=>onChange({...d,statHighlight:e.target.value})} placeholder="94%" /></Field>
          <Field label="Stat Text"><AInput value={d.statText||''} onChange={e=>onChange({...d,statText:e.target.value})} /></Field>
        </div>
      </SectionCard>
      <SectionCard title="Before / After Images" desc="Paste public image URLs">
        <Field label="Before Image URL"><AInput type="url" value={d.beforeImage||''} onChange={e=>onChange({...d,beforeImage:e.target.value})} placeholder="https://..." />
          {d.beforeImage && <img src={d.beforeImage as string} alt="" style={{marginTop:8,height:64,borderRadius:8,objectFit:'cover',border:'1px solid #e2e8f0'}}/>}
        </Field>
        <Field label="After Image URL"><AInput type="url" value={d.afterImage||''} onChange={e=>onChange({...d,afterImage:e.target.value})} placeholder="https://..." />
          {d.afterImage && <img src={d.afterImage as string} alt="" style={{marginTop:8,height:64,borderRadius:8,objectFit:'cover',border:'1px solid #e2e8f0'}}/>}
        </Field>
      </SectionCard>
      <SectionCard title="Customer Testimonial">
        <Field label="Name"><AInput value={(t.name as string)||''} onChange={e=>onChange({...d,testimonial:{...t,name:e.target.value}})} placeholder="Sarah K." /></Field>
        <Field label="Review"><ATextarea rows={3} value={(t.text as string)||''} onChange={e=>onChange({...d,testimonial:{...t,text:e.target.value}})} /></Field>
        <Field label="Rating">
          <ASelect value={(t.rating as number)||5} onChange={e=>onChange({...d,testimonial:{...t,rating:Number(e.target.value)}})}>
            {[5,4,3,2,1].map(r=><option key={r} value={r}>{r} Stars</option>)}
          </ASelect>
        </Field>
      </SectionCard>
      <SaveBtn onClick={onSave} loading={saving} />
    </div>
  );
}

function FooterEditor({ data, onChange, onSave, saving }: { data: Record<string, unknown>; onChange: (d: unknown) => void; onSave: () => void; saving: boolean }) {
  const d = data as { email?: string; description?: string; social?: Record<string,string> };
  const s = d.social || {};
  return (
    <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(400px,1fr))',gap:16}}>
      <SectionCard title="Brand Info">
        <Field label="Contact Email"><AInput type="email" value={d.email||''} onChange={e=>onChange({...d,email:e.target.value})} placeholder="namaste@shiroveda.com" /></Field>
        <Field label="Description"><ATextarea rows={3} value={d.description||''} onChange={e=>onChange({...d,description:e.target.value})} /></Field>
      </SectionCard>
      <SectionCard title="Social Links">
        {[['instagram','Instagram'],['facebook','Facebook'],['pinterest','Pinterest']].map(([k,label])=>(
          <Field key={k} label={label}><AInput type="url" value={s[k]||''} onChange={e=>onChange({...d,social:{...s,[k]:e.target.value}})} placeholder="https://..." /></Field>
        ))}
      </SectionCard>
      <SaveBtn onClick={onSave} loading={saving} />
    </div>
  );
}

function Spinner() {
  return <div style={{display:'flex',justifyContent:'center',alignItems:'center',padding:'80px 0'}}><div className="w-10 h-10 border-[3px] border-amber-100 border-t-amber-500 rounded-full animate-spin"/></div>;
}
