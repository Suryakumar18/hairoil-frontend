"use client";
import React from "react";
import { motion } from "framer-motion";
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';

/* ─────────────────────────────────────────────────────────────
   GOLD STAR DIVIDER (Reused for consistency)
───────────────────────────────────────────────────────────── */
const StarDivider = ({ className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.65))" }}/>
    <svg width="16" height="16" viewBox="0 0 14 14">
      <path d="M7,0.5 L8.4,5.6 L13.5,7 L8.4,8.4 L7,13.5 L5.6,8.4 L0.5,7 L5.6,5.6Z"
        fill="rgba(212,175,55,0.85)"/>
    </svg>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212,175,55,0.65), transparent)" }}/>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   SOCIAL ICONS (Simple SVGs)
───────────────────────────────────────────────────────────── */
const SocialIcon = ({ children, href, textColor }: { children: React.ReactNode; href: string; textColor: string }) => (
  <motion.a
    href={href}
    whileHover={{ scale: 1.1, y: -2 }}
    whileTap={{ scale: 0.95 }}
    className="w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors duration-300"
    style={{ borderColor: "rgba(212,175,55,0.4)", color: textColor, background: "rgba(212,175,55,0.05)" }}
  >
    {children}
  </motion.a>
);

const InstagramIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const FacebookIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const PinterestIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="12" x2="12" y2="22"></line>
    <path d="M12 12c-2.5 0-4.5-2-4.5-4.5S9.5 3 12 3s4.5 2 4.5 4.5c0 1.5-.8 2.5-2 2.5s-2-1-2-1.5"></path>
    <path d="M12 12s-1.5 1-3 1"></path>
  </svg>
);

/* ─────────────────────────────────────────────────────────────
   MAIN FOOTER COMPONENT
───────────────────────────────────────────────────────────── */

export default function Footer() {
  const { isDark } = useTheme();
  const C = {
    bg:      isDark ? "#000000"                    : "#ffffff",
    bgDeep:  isDark ? "#050402"                    : "#f5f5f5",
    gold:    isDark ? "rgba(212,175,55,1)"          : "#7a5010",
    goldMid: isDark ? "rgba(212,175,55,0.75)"       : "#8a5e1a",
    goldDim: isDark ? "rgba(212,175,55,0.25)"       : "rgba(0,0,0,0.15)",
    text:    isDark ? "rgba(235,215,165,0.95)"      : "#111111",
    textDim: isDark ? "rgba(220,195,140,0.75)"      : "#555555",
  };
  const raw = useSiteContent('footer');
  const footerEmail = (raw.email as string) || 'namaste@shiroveda.com';
  const footerDesc  = (raw.description as string) || 'Rooted in 5,000-year-old Ayurvedic wisdom. We craft pure, potent botanical serums to awaken your hair\'s natural vitality and strength.';
  const social = (raw.social as { instagram?: string; facebook?: string; pinterest?: string }) || {};
  const linksData = (raw.links as { explore?: string[]; support?: string[] }) || {};
  const exploreLinks = linksData.explore || ['Shop Serum', 'Our Ingredients', 'The Ayurvedic Process', 'Customer Reviews', 'Our Story'];
  const supportLinks = linksData.support || ['Contact Us', 'Track Order', 'Shipping & Returns', 'FAQs', 'Wholesale Inquiries'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number,number,number,number] } }
  };

  return (
    <footer className="relative w-full overflow-hidden pt-24 pb-10 border-t-2" style={{ background: C.bgDeep, borderColor: isDark ? "rgba(212,175,55,0.2)" : "rgba(0,0,0,0.08)" }}>
      
      {/* ── Background Elements ── */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-30"
          style={{ background: "radial-gradient(ellipse, rgba(160,108,5,0.12) 0%, transparent 70%)" }}/>
        
        {/* Subtle Grain Overlay */}
        <div className="absolute inset-0 pointer-events-none z-0"
          style={{
            opacity: 0.03,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "180px 180px",
          }}/>
      </div>

      <div className="relative z-10 container mx-auto px-5 sm:px-8 xl:px-14">
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-12 gap-12 lg:gap-8 mb-20"
        >
          {/* Column 1: Brand & Newsletter */}
          <motion.div variants={itemVariants} className="md:col-span-5 lg:col-span-4 flex flex-col items-center md:items-start text-center md:text-left">
            <h3 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-5" style={{ color: C.gold }}>
              ShiroVeda
            </h3>
            <p className="text-base md:text-lg font-medium leading-relaxed mb-8 max-w-[340px]" style={{ color: C.text }}>
              {footerDesc}
            </p>
            
            {/* Newsletter Form */}
            <div className="w-full max-w-[340px]">
              <span className="block text-xs md:text-sm tracking-[0.2em] uppercase mb-4 font-bold" style={{ color: C.gold }}>
                Join our Sacred Circle
              </span>
              <form className="relative flex items-center" onSubmit={(e) => e.preventDefault()}>
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  className="w-full bg-transparent border-2 rounded-full py-4 pl-6 pr-14 text-base font-medium outline-none transition-colors duration-300"
                  style={{ 
                    borderColor: isDark ? "rgba(212,175,55,0.4)" : "rgba(0,0,0,0.15)",
                    color: C.text,
                  }}
                  onFocus={(e) => e.target.style.borderColor = C.gold}
                  onBlur={(e) => e.target.style.borderColor = "rgba(212,175,55,0.4)"}
                />
                <button 
                  type="submit" 
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-105"
                  style={{ background: "linear-gradient(135deg,#d4af37 0%,#9e7415 100%)", color: "#000" }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>
              </form>
            </div>
          </motion.div>

          {/* Spacer for Desktop Grid */}
          <div className="hidden lg:block lg:col-span-2"></div>

          {/* Column 2: Quick Links */}
          <motion.div variants={itemVariants} className="md:col-span-3 lg:col-span-2 flex flex-col items-center md:items-start text-center md:text-left">
            <h4 className="text-sm md:text-base tracking-[0.15em] uppercase font-bold mb-8" style={{ color: C.gold }}>
              Explore
            </h4>
            <ul className="space-y-5 flex flex-col items-center md:items-start">
              {exploreLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="text-base md:text-lg font-semibold transition-colors duration-300 hover:text-[#d4af37]" style={{ color: C.textDim }}>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 3: Support */}
          <motion.div variants={itemVariants} className="md:col-span-4 lg:col-span-2 flex flex-col items-center md:items-start text-center md:text-left">
            <h4 className="text-sm md:text-base tracking-[0.15em] uppercase font-bold mb-8" style={{ color: C.gold }}>
              Support
            </h4>
            <ul className="space-y-5 flex flex-col items-center md:items-start">
              {supportLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="text-base md:text-lg font-semibold transition-colors duration-300 hover:text-[#d4af37]" style={{ color: C.textDim }}>
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Column 4: Contact/Socials */}
          <motion.div variants={itemVariants} className="md:col-span-12 lg:col-span-2 flex flex-col items-center md:items-start text-center md:text-left mt-8 lg:mt-0">
            <h4 className="text-sm md:text-base tracking-[0.15em] uppercase font-bold mb-8" style={{ color: C.gold }}>
              Connect
            </h4>
            <div className="flex gap-5 mb-8">
              <SocialIcon href={social.instagram || '#'} textColor={C.text}><InstagramIcon /></SocialIcon>
              <SocialIcon href={social.facebook  || '#'} textColor={C.text}><FacebookIcon /></SocialIcon>
              <SocialIcon href={social.pinterest || '#'} textColor={C.text}><PinterestIcon /></SocialIcon>
            </div>
            <a href={`mailto:${footerEmail}`} className="text-lg font-bold transition-colors duration-300 hover:text-[#d4af37]" style={{ color: C.text }}>
              {footerEmail}
            </a>
          </motion.div>
        </motion.div>

        <StarDivider className="w-full mb-10" />

        {/* Bottom Bar: Copyright & Legal */}
        <motion.div 
          initial={{ opacity: 0 }} 
          whileInView={{ opacity: 1 }} 
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="flex flex-col md:flex-row justify-between items-center gap-6 text-sm md:text-base font-medium"
          style={{ color: C.textDim }}
        >
          <p>© {new Date().getFullYear()} ShiroVeda Botanicals. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-[#d4af37] transition-colors duration-300">Privacy Policy</a>
            <a href="#" className="hover:text-[#d4af37] transition-colors duration-300">Terms of Service</a>
          </div>
        </motion.div>

      </div>
    </footer>
  );
}