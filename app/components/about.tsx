"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';

export default function About() {
  const { isDark } = useTheme();
  const raw = useSiteContent('about');
  const dbPillars = raw.pillars as { icon?: string; title: string; description: string }[] | undefined;

  const fadeUpVariant = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  const staticPillars = [
    { title: "Ancient Wisdom",    description: "Rooted in 5,000-year-old Ayurvedic texts, we source only the most potent, historically proven botanicals for scalp health.",         icon: "📜" },
    { title: "Modern Extraction", description: "We utilize advanced cold-pressing technology to ensure that the delicate molecular structure of our herbs remains 100% intact.",        icon: "🌿" },
    { title: "Absolute Purity",   description: "Zero parabens, zero sulfates, and zero synthetic fragrances. Just raw, unadulterated nature working in harmony with your biology.", icon: "✨" },
  ];
  const pillars = (dbPillars && dbPillars.length > 0 ? dbPillars : staticPillars);
  const aboutDescription = (raw.description as string) || '"We believe that true luxury is transparency. What is on the label is exactly what is in the bottle. Nothing more, nothing less."';
  const aboutTitle = (raw.title as string) || 'Our Promise';

  return (
    <section className="relative w-full py-24 px-6 md:px-12 overflow-hidden flex flex-col justify-center min-h-screen" style={{ background: isDark ? "#000000" : "#ffffff" }}>
      
      {/* ── Background Glow Effects ── */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[600px] bg-[radial-gradient(ellipse_at_center,#d4af37_0%,transparent_50%)] opacity-[0.07] pointer-events-none blur-3xl" />
      
      <div className="max-w-7xl mx-auto relative z-10 w-full">
        
        {/* ── Story Header (Center Aligned) ── */}
        <div className="max-w-3xl mx-auto text-center mb-20">
          <motion.h2 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-sm tracking-[0.3em] uppercase font-bold mb-4"
            style={{ color: isDark ? "#d4af37" : "#7a5010" }}
          >
            Our Philosophy
          </motion.h2>
          
          <motion.h3 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-4xl md:text-5xl lg:text-6xl font-serif font-extrabold tracking-wide mb-8 leading-tight"
            style={{ color: isDark ? "#ffffff" : "#111111" }}
          >
            Where Ancient Secrets <br className="hidden md:block" />
            <span style={{
              background: "linear-gradient(135deg, #f6eaac 0%, #d4af37 50%, #9e7415 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              Meet Clinical Science.
            </span>
          </motion.h3>

          <motion.p 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-base md:text-lg leading-relaxed mb-6"
            style={{ color: isDark ? "rgba(210,210,210,0.9)" : "#444444" }}
          >
            ShiroVeda was born out of a simple, undeniable truth: nature has always held the blueprint for perfect hair. For centuries, Ayurvedic masters understood the exact botanical ratios required to awaken dormant follicles and restore scalp vitality.
          </motion.p>
          
          <motion.p 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
            className="text-sm md:text-base leading-relaxed"
            style={{ color: isDark ? "#9ca3af" : "#666666" }}
          >
            We didn't invent these formulas; we perfected their delivery. By combining hyper-pure, ethically sourced Indian herbs with modern cold-extraction technology, we created a serum that honors tradition while delivering measurable, clinical results.
          </motion.p>
        </div>

        {/* ── The 3 Pillars Grid ── */}
        <motion.div 
          variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
        >
          {pillars.map((pillar, index) => (
            <motion.div 
              key={index} 
              variants={fadeUpVariant}
              className="group relative p-8 rounded-2xl transition-all duration-500 overflow-hidden"
              style={{
                background: isDark ? "#0a0a0a" : "#ffffff",
                border: isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.08)",
                boxShadow: isDark ? "none" : "0 2px 16px rgba(0,0,0,0.05)"
              }}
            >
              {/* Subtle hover glow inside the card */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#d4af37]/10 rounded-full blur-[50px] group-hover:bg-[#d4af37]/20 transition-colors duration-700 pointer-events-none -translate-y-1/2 translate-x-1/2" />
              
              <div className="w-14 h-14 rounded-full flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500 text-2xl"
                style={{ background: isDark ? "#111111" : "#f0f0f0", border: "1px solid rgba(212,175,55,0.2)" }}>
                {typeof pillar.icon === 'string' ? pillar.icon : '✦'}
              </div>
              
              <h4 className="text-xl font-serif font-bold mb-3 transition-colors duration-300"
                style={{ color: isDark ? "#ffffff" : "#111111" }}>
                {pillar.title}
              </h4>
              <p className="text-sm leading-relaxed" style={{ color: isDark ? "#9ca3af" : "#666666" }}>
                {pillar.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Bottom Signature/Promise ── */}
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUpVariant}
          className="mt-20 pt-10 border-t text-center flex flex-col items-center"
          style={{ borderColor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)" }}
        >
          <p className="text-xs uppercase tracking-[0.2em] font-bold mb-2" style={{ color: isDark ? "#d4af37" : "#7a5010" }}>{aboutTitle}</p>
          <p className="font-serif italic text-lg md:text-xl max-w-xl" style={{ color: isDark ? "rgba(210,210,210,0.9)" : "#333333" }}>
            {aboutDescription}
          </p>
        </motion.div>

      </div>
    </section>
  );
}