"use client";
import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';

export default function Results() {
  const { isDark } = useTheme();
  const raw = useSiteContent('results');
  const testimonial = (raw.testimonial as { name?: string; text?: string; rating?: number }) || {};
  const stat = (raw.statHighlight as string) || '94';
  const statText = (raw.statText as string) || 'of users reported significant reduction in hair fall and a visibly denser hairline.';
  const beforeImg = (raw.beforeImage as string) || 'https://images.unsplash.com/photo-1631214500115-598fc2cb8d2d?q=80&w=800&auto=format&fit=crop';
  const afterImg  = (raw.afterImage  as string) || 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?q=80&w=800&auto=format&fit=crop';
  const labels = (raw.beforeAfterLabel as { before?: string; after?: string }) || {};

  const bentoVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" as const, staggerChildren: 0.15 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: "easeOut" as const } }
  };

  return (
    <section className="relative w-full py-24 px-6 md:px-12 min-h-screen flex flex-col justify-center overflow-hidden" style={{ background: isDark ? "#030303" : "#ffffff" }}>
      
      {/* ── Background Ambient Lighting ── */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_at_top,#d4af37_0%,transparent_60%)] opacity-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full relative z-10">
        
        {/* ── Header ── */}
        <div className="text-center mb-16 md:mb-20">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-sm tracking-[0.3em] uppercase font-bold mb-4"
            style={{ color: isDark ? "#d4af37" : "#7a5010" }}
          >
            The Evidence
          </motion.h2>
          <motion.h3 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-serif font-extrabold tracking-wide mb-6"
            style={{ color: isDark ? "#ffffff" : "#111111" }}
          >
            Real Growth. <br className="md:hidden" />
            <span style={{
              background: "linear-gradient(135deg, #f6eaac 0%, #d4af37 50%, #9e7415 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              Real Results.
            </span>
          </motion.h3>
        </div>

        {/* ── Bento Box Grid ── */}
        <motion.div 
          variants={bentoVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 auto-rows-[auto] md:auto-rows-[300px] gap-6"
        >
          
          {/* 1. Visual Before & After Slider (Spans 2 columns) */}
          <motion.div variants={cardVariants} className="md:col-span-2 relative rounded-[2rem] overflow-hidden group h-[300px] md:h-full shadow-2xl" style={{ background: isDark ? "#0c0c0c" : "#f5f5f5", border: isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.08)" }}>
            <div className="absolute inset-0 flex">
              
              {/* Left Side (Before) */}
              <div className="relative w-1/2 h-full border-r border-[#d4af37]/30">
                {/* Replace src with your actual before image path */}
                <Image
                  src={beforeImg}
                  alt="Before hair growth"
                  fill
                  className="object-cover object-top grayscale-[30%] opacity-80"
                />
                {/* Overlay shadow to make text pop */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold tracking-widest text-gray-300 border border-white/10 uppercase shadow-lg">
                  {labels.before || 'Day 1'} - Before
                </div>
              </div>
              
              {/* Right Side (After) */}
              <div className="relative w-1/2 h-full">
                {/* Replace src with your actual after image path */}
                <Image
                  src={afterImg}
                  alt="After hair growth"
                  fill
                  className="object-cover object-top"
                />
                {/* Overlay shadow to make text pop */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 right-6 bg-gradient-to-r from-[#d4af37] to-[#9e7415] px-4 py-1.5 rounded-full text-xs font-bold tracking-widest text-black shadow-[0_0_20px_rgba(212,175,55,0.4)] uppercase">
                  {labels.after || 'Day 90'} - After
                </div>
              </div>

            </div>
            
            {/* Center Drag Line UI (Visual indicator) */}
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-gradient-to-b from-transparent via-[#d4af37] to-transparent flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 rounded-full bg-black border border-[#d4af37] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.5)]">
                <svg className="w-4 h-4 text-[#d4af37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" transform="rotate(90 12 12)" />
                </svg>
              </div>
            </div>
          </motion.div>

          {/* 2. Big Stat Card (Tall, spans 2 rows) */}
          <motion.div variants={cardVariants} className="md:col-span-1 md:row-span-2 relative rounded-[2rem] p-8 flex flex-col justify-between group overflow-hidden" style={{ background: isDark ? "linear-gradient(to bottom, #111111, #050505)" : "#f8f8f8", border: isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.08)" }}>
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4af37]/5 rounded-full blur-[80px] group-hover:bg-[#d4af37]/15 transition-colors duration-700 pointer-events-none" />
            
            <div>
              <p className="text-xs uppercase tracking-[0.2em] font-bold mb-4" style={{ color: isDark ? "#d4af37" : "#7a5010" }}>Clinical Efficacy</p>
              <h4 className="text-3xl font-serif leading-tight" style={{ color: isDark ? "#ffffff" : "#111111" }}>
                Noticeably thicker, fuller hair in 90 days.
              </h4>
            </div>
            
            <div className="relative z-10 mt-8 md:mt-0">
              <div className="text-[100px] lg:text-[120px] font-serif font-extrabold leading-none tracking-tighter drop-shadow-2xl"
                style={{
                  background: isDark
                    ? "linear-gradient(180deg, #ffffff 0%, #d4af37 80%, #9e7415 100%)"
                    : "linear-gradient(180deg, #111111 0%, #b48745 80%, #7a5010 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}>
                {stat.replace('%','')}<span className="text-5xl lg:text-6xl">%</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed" style={{ color: isDark ? "#9ca3af" : "#666666" }}>{statText}</p>
            </div>
          </motion.div>

          {/* 3. Customer Review Card (Premium verified style) */}
          <motion.div variants={cardVariants} className="md:col-span-1 relative rounded-[2rem] p-8 flex flex-col justify-between transition-colors duration-500 min-h-[250px] md:min-h-[auto]" style={{ background: isDark ? "linear-gradient(135deg, rgba(26,21,5,0.4), #0c0c0c)" : "#ffffff", border: isDark ? "1px solid rgba(212,175,55,0.2)" : "1px solid rgba(0,0,0,0.08)", boxShadow: isDark ? "none" : "0 2px 16px rgba(0,0,0,0.06)" }}>
            
            {/* User Info & Rating */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {/* Profile Pic Placeholder */}
                <div className="w-12 h-12 rounded-full overflow-hidden relative border border-[#d4af37]/30">
                  <Image 
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop" 
                    alt="Customer Sarah K." 
                    fill 
                    className="object-cover"
                  />
                </div>
                <div>
                  <h5 className="font-bold text-sm" style={{ color: isDark ? "#ffffff" : "#111111" }}>{testimonial.name || 'Sarah K.'}</h5>
                  <div className="flex gap-0.5 text-[#d4af37] mt-0.5">
                    {/* 5 Stars */}
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Verified Badge */}
              <div className="flex items-center gap-1 bg-[#d4af37]/10 border border-[#d4af37]/30 px-2 py-1 rounded-md">
                <svg className="w-3 h-3 text-[#d4af37]" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span className="text-[#d4af37] text-[10px] font-bold uppercase tracking-wider">Verified</span>
              </div>
            </div>

            {/* Review Text */}
            <p className="italic text-sm md:text-base leading-relaxed" style={{ color: isDark ? "rgba(220,220,220,0.9)" : "#333333" }}>
              &ldquo;{testimonial.text || "Amazing Results! I was skeptical, but my hair is so much thicker and healthier. After just 3 months, thinning spots are filling in. Recommended to everyone!"}&rdquo;
            </p>
          </motion.div>

          {/* 4. Action/Mechanism Card */}
          <motion.div variants={cardVariants} className="md:col-span-1 relative rounded-[2rem] p-8 flex flex-col justify-center min-h-[250px] md:min-h-[auto] transition-colors duration-300" style={{ background: isDark ? "#0c0c0c" : "#f8f8f8", border: isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.08)" }}>
             <div className="w-12 h-12 rounded-full flex items-center justify-center mb-6 shadow-lg" style={{ background: isDark ? "#1a1a1a" : "#eeeeee", border: "1px solid rgba(212,175,55,0.3)" }}>
                <svg className="w-6 h-6 text-[#d4af37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
             </div>
             <h4 className="text-xl font-serif mb-2" style={{ color: isDark ? "#ffffff" : "#111111" }}>Deep Root Penetration</h4>
             <p className="text-sm leading-relaxed" style={{ color: isDark ? "#9ca3af" : "#666666" }}>
               Our cold-pressed molecular structure allows active Ayurvedic herbs to penetrate the scalp deeply, directly targeting dormant follicles.
             </p>
          </motion.div>

        </motion.div>

      </div>
    </section>
  );
}