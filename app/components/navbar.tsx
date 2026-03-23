"use client";
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useCart } from '@/context/CartContext';

export default function Navbar() {
  const { user, logout, isAdmin, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { totalItems, openCart } = useCart();
  const router = useRouter();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Ingredients', path: '/ingredients' },
    { name: 'Results', path: '/results' },
    { name: 'About', path: '/about' },
    { name: 'FAQ', path: '/faq' },
  ];

  // Close user menu on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push('/');
  };

  const isDark = theme === 'dark';

  return (
    <nav className="sticky top-0 w-full h-[74px] flex items-center justify-between px-6 md:px-12 z-50 transition-colors duration-300"
      style={{ background: isDark ? '#000000' : 'var(--nav-bg)', boxShadow: isDark ? 'none' : '0 1px 24px rgba(180,135,69,0.08)' }}>

      {/* ── Grain Overlay ── */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          opacity: isDark ? 0.028 : 0.012,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "180px 180px",
        }}
      />

      {/* ── Bottom Gold Gradient Rule ── */}
      <div className="absolute bottom-0 left-0 w-full h-px pointer-events-none"
        style={{ background: "linear-gradient(90deg, rgba(212,175,55,0.05), rgba(212,175,55,0.35), rgba(212,175,55,0.05))" }}
      />

      {/* ── Left Section: Logo ── */}
      <Link href="/" className="relative z-10 flex items-center gap-2">
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="text-2xl md:text-3xl font-serif font-extrabold tracking-wide"
          style={{
            background: "linear-gradient(135deg, #f6eaac 0%, #d4af37 44%, #9e7415 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          ShiroVeda
        </motion.div>
      </Link>

      {/* ── Middle Section: Navigation Links ── */}
      <div className="hidden lg:flex items-center space-x-5 xl:space-x-8 relative z-10">
        {navLinks.map((link, index) => (
          <React.Fragment key={link.name}>
            <Link href={link.path} className="group relative flex flex-col items-center">
              <span className="text-[10px] xl:text-[11px] tracking-[0.18em] uppercase font-bold transition-colors duration-300"
                style={{ color: isDark ? "#d4af37" : "#444444" }}>
                {link.name}
              </span>
              <motion.div
                className="absolute -bottom-2 w-0 h-[2px] rounded-full opacity-0 group-hover:w-full group-hover:opacity-100 transition-all duration-300"
                style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.8), transparent)", boxShadow: "0 0 8px rgba(212,175,55,0.5)" }}
              />
            </Link>
            {index < navLinks.length - 1 && (
              <svg width="4" height="4" viewBox="0 0 4 4" className="opacity-40">
                <rect width="4" height="4" fill="rgba(212,175,55,0.5)" transform="rotate(45 2 2)" />
              </svg>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* ── Right Section: Icons ── */}
      <div className="flex items-center space-x-4 xl:space-x-5 relative z-10">

        {/* Theme Toggle */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          onClick={toggleTheme}
          className="theme-toggle"
          aria-label="Toggle theme"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            /* Sun icon */
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
            </svg>
          ) : (
            /* Moon icon */
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
            </svg>
          )}
        </motion.button>

        {/* Search Icon */}
        <motion.button whileHover={{ scale: 1.1, filter: "drop-shadow(0 0 8px rgba(212,175,55,0.5))" }} aria-label="Search">
          <svg className="w-[18px] h-[18px]" fill="none" stroke={isDark ? "rgba(212,175,55,0.85)" : "#555555"} strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
        </motion.button>

        {/* User Account / Auth */}
        <div className="relative" ref={userMenuRef}>
          <motion.button
            whileHover={{ scale: 1.1, filter: "drop-shadow(0 0 8px rgba(212,175,55,0.5))" }}
            aria-label="Account"
            onClick={() => {
              if (isAuthenticated) setUserMenuOpen(!userMenuOpen);
              else router.push('/login');
            }}
          >
            {isAuthenticated ? (
              /* Filled user icon when logged in */
              <div className="flex items-center gap-1.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: 'linear-gradient(135deg, #dfa818 0%, #b06808 100%)', color: '#050300' }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              </div>
            ) : (
              <svg className="w-[19px] h-[19px]" fill="none" stroke={isDark ? "rgba(212,175,55,0.85)" : "#555555"} strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
              </svg>
            )}
          </motion.button>

          {/* User Dropdown Menu */}
          <AnimatePresence>
            {userMenuOpen && isAuthenticated && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-3 w-52 rounded-xl overflow-hidden shadow-2xl"
                style={{ background: isDark ? '#120d08' : '#ffffff', border: isDark ? '1px solid rgba(212,175,55,0.2)' : '1px solid rgba(0,0,0,0.08)', boxShadow: isDark ? 'none' : '0 8px 32px rgba(0,0,0,0.1)' }}
              >
                {/* User Info */}
                <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(212,175,55,0.1)' }}>
                  <div className="text-sm font-medium" style={{ color: '#d4af37' }}>{user?.name}</div>
                  <div className="text-xs truncate" style={{ color: isDark ? "rgba(255,255,255,0.5)" : "#888888" }}>{user?.email}</div>
                  {isAdmin && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded mt-1 inline-block"
                      style={{ background: 'rgba(212,175,55,0.12)', color: '#d4af37' }}>Admin</span>
                  )}
                </div>

                {/* Menu Items */}
                <div className="py-1">
                  {isAdmin && (
                    <Link href="/admin" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-[rgba(0,0,0,0.04)]"
                      style={{ color: isDark ? '#d4af37' : '#7a5010' }}>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
                      </svg>
                      Admin Dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-[rgba(239,68,68,0.06)] text-left"
                    style={{ color: '#f87171' }}>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cart Icon */}
        <motion.button whileHover={{ scale: 1.1 }} onClick={openCart} aria-label="Cart" className="relative group">
          <svg className="w-[19px] h-[19px] transition-all duration-300" fill="none" stroke={isDark ? "rgba(212,175,55,0.85)" : "#555555"} strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
          <span className="absolute -top-[7px] -right-[8px] text-[9px] font-extrabold flex items-center justify-center w-[16px] h-[16px] rounded-full shadow-[0_2px_8px_rgba(212,175,55,0.4)]"
            style={{ background: "linear-gradient(135deg, #dfa818 0%, #b06808 100%)", color: "#050300" }}>
            {totalItems > 9 ? '9+' : totalItems}
          </span>
        </motion.button>

        {/* Login/Register links (when not authenticated) */}
        {!isAuthenticated && (
          <div className="hidden md:flex items-center gap-2">
            <Link href="/login"
              className="text-[10px] tracking-[0.15em] uppercase font-bold px-3 py-1.5 rounded transition-all"
              style={{ color: isDark ? '#d4af37' : '#444444', border: isDark ? '1px solid rgba(212,175,55,0.3)' : '1px solid rgba(0,0,0,0.2)' }}>
              Login
            </Link>
          </div>
        )}
      </div>

    </nav>
  );
}
