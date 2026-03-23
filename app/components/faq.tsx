"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';

const STATIC_FAQS = [
  { question: "How long does it take to see noticeable results?",     answer: "Most customers see a reduction in hair fall within 3–4 weeks. Visible new growth typically shows after 8–12 weeks of consistent use." },
  { question: "How often should I apply the ShiroVeda serum?",        answer: "Apply 3–4 times weekly. Massage into scalp for 5 minutes, leave overnight, wash off next morning." },
  { question: "Is this serum suitable for all hair types?",           answer: "Yes — all hair types, straight, wavy, curly, or coily, and all scalp types (dry, oily, or combination)." },
  { question: "Are there any side effects or harsh chemicals?",        answer: "None. ShiroVeda is 100% natural, free from minoxidil, parabens, sulfates, and synthetic fragrances." },
  { question: "Can I use it alongside other hair oils or treatments?", answer: "Yes. Apply on a clean, dry scalp for maximum absorption. Other products can be applied to hair lengths." },
];

/* ─────────────────────────────────────────────────────────────
   GOLD STAR DIVIDER (Reused from Hero for consistency)
───────────────────────────────────────────────────────────── */
const StarDivider = ({ className = "" }) => (
  <div className={`flex items-center gap-3 ${className}`}>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.45))" }}/>
    <svg width="14" height="14" viewBox="0 0 14 14">
      <path d="M7,0.5 L8.4,5.6 L13.5,7 L8.4,8.4 L7,13.5 L5.6,8.4 L0.5,7 L5.6,5.6Z"
        fill="rgba(212,175,55,0.65)"/>
    </svg>
    <div className="h-px flex-1" style={{ background: "linear-gradient(90deg, rgba(212,175,55,0.45), transparent)" }}/>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   INDIVIDUAL ACCORDION ITEM
───────────────────────────────────────────────────────────── */
const FAQItem = ({ faq, index, isOpen, toggleOpen, isDark }: { faq: { question: string; answer: string }; index: number; isOpen: boolean; toggleOpen: () => void; isDark: boolean }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="border-b"
      style={{ borderColor: isDark ? "rgba(212,175,55,0.15)" : "rgba(0,0,0,0.1)" }}
    >
      <button
        onClick={toggleOpen}
        className="w-full py-6 flex items-center justify-between text-left focus:outline-none group"
      >
        <span
          className="text-[1.05rem] md:text-lg font-semibold pr-6 transition-colors duration-300"
          style={{ color: isOpen ? (isDark ? "#d4af37" : "#7a5010") : (isDark ? "rgba(220,195,140,0.85)" : "#111111") }}
        >
          {faq.question}
        </span>

        {/* Plus / Minus Icon */}
        <div
          className="relative flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors duration-300"
          style={{
            borderColor: isOpen ? "rgba(212,175,55,0.6)" : (isDark ? "rgba(212,175,55,0.2)" : "rgba(0,0,0,0.2)"),
            background: isOpen ? "rgba(212,175,55,0.08)" : "transparent"
          }}
        >
          <motion.div className="absolute w-2.5 h-[1.5px]" style={{ background: "#b48745" }} />
          <motion.div
            className="absolute w-2.5 h-[1.5px]"
            style={{ background: "#b48745" }}
            animate={{ rotate: isOpen ? 0 : 90 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          />
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p
              className="pb-6 pr-10 text-sm md:text-base leading-relaxed"
              style={{ color: isDark ? "rgba(190,165,110,0.65)" : "#555555" }}
            >
              {faq.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────────────────────
   MAIN FAQ COMPONENT
───────────────────────────────────────────────────────────── */

export default function FAQ() {
  const { isDark } = useTheme();
  const raw = useSiteContent('faq');
  const dbItems = raw.items as { question: string; answer: string }[] | undefined;
  const FAQS = (dbItems && dbItems.length > 0) ? dbItems : STATIC_FAQS;
  const faqTitle = (raw.title as string) || 'Frequently Asked Questions';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative w-full py-24 overflow-hidden" style={{ background: isDark ? "#000000" : "#ffffff" }}>
      
      {/* ── Deep radial glows for background depth ── */}
      <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center">
        <div className="w-[800px] h-[800px] rounded-full opacity-40"
          style={{ background: "radial-gradient(circle, rgba(160,108,5,0.06) 0%, transparent 70%)" }}/>
      </div>

      <div className="relative z-10 container mx-auto px-5 sm:px-8 max-w-3xl">
        
        {/* Header Area */}
        <div className="text-center mb-14">
          <motion.div 
            initial={{ opacity: 0, y: 15 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true }}
            className="inline-flex items-center gap-2.5 mb-4"
          >
            <span className="text-[9px] tracking-[0.44em] uppercase font-semibold"
              style={{ color: isDark ? "rgba(212,175,55,0.65)" : "#7a5010" }}>
              Seek Clarity
            </span>
          </motion.div>

          <motion.h2 
            initial={{ opacity: 0, y: 20 }} 
            whileInView={{ opacity: 1, y: 0 }} 
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-5xl font-bold mb-6"
            style={{
              background: "linear-gradient(135deg,#f6eaac 0%,#d4af37 44%,#9e7415 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {faqTitle}
          </motion.h2>

          <StarDivider className="w-full max-w-[200px] mx-auto" />
        </div>

        {/* Accordion List */}
        <div className="w-full border-t" style={{ borderColor: isDark ? "rgba(212,175,55,0.15)" : "rgba(0,0,0,0.1)" }}>
          {FAQS.map((faq, index) => (
            <FAQItem
              key={index}
              faq={faq}
              index={index}
              isOpen={openIndex === index}
              toggleOpen={() => setOpenIndex(openIndex === index ? null : index)}
              isDark={isDark}
            />
          ))}
        </div>

      </div>
    </section>
  );
}