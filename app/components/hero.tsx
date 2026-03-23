"use client";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";


/* ─────────────────────────────────────────────────────────────
   FLOATING DUST PARTICLE
───────────────────────────────────────────────────────────── */
const Particle = ({ x, y, size, duration, delay }: { x: number; y: number; size: number; duration: number; delay: number }) => (
  <motion.div
    className="absolute rounded-full pointer-events-none"
    style={{
      left: `${x}%`, top: `${y}%`, width: size, height: size,
      background: `radial-gradient(circle, rgba(212,175,55,0.75) 0%, transparent 100%)`,
    }}
    animate={{ y: [0, -48, 0], x: [0, 6, -4, 0], opacity: [0, 0.85, 0] }}
    transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
  />
);

/* ─────────────────────────────────────────────────────────────
   SCROLLING HERB STRIP
───────────────────────────────────────────────────────────── */
const HerbStrip = () => (
  <div className="absolute top-0 left-0 w-full h-7 overflow-hidden pointer-events-none z-10 flex items-center"
    style={{ borderBottom: "1px solid rgba(212,175,55,0.08)" }}>
    <motion.div
      className="whitespace-nowrap text-[8.5px] tracking-[0.52em] uppercase font-medium"
      style={{ color: "rgba(212,175,55,0.18)" }}
      animate={{ x: ["0%", "-50%"] }}
      transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
    >
      {Array(9).fill("✦ Brahmi  ✦ Bhringraj  ✦ Amla  ✦ Neem  ✦ Ashwagandha  ✦ Tulsi  ✦ Hibiscus  ✦ Aloe Vera  ✦ Fenugreek  ").join("")}
    </motion.div>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   ROTATING MANDALA
───────────────────────────────────────────────────────────── */
const MandalaRing = ({ size, opacity, clockwise, petals = 12, stroke = "rgba(212,175,55,0.5)" }: { size: number; opacity: number; clockwise: boolean; petals?: number; stroke?: string }) => {
  const angles = Array.from({ length: petals }, (_, i) => (360 / petals) * i);
  return (
    <motion.svg width={size} height={size} viewBox="0 0 200 200"
      className="absolute top-1/2 left-1/2 pointer-events-none"
      style={{ marginLeft: -size/2, marginTop: -size/2, opacity }}
      animate={{ rotate: clockwise ? 360 : -360 }}
      transition={{ duration: 85, repeat: Infinity, ease: "linear" }}>
      {angles.map(a => (
        <g key={a} transform={`rotate(${a} 100 100)`}>
          <ellipse cx="100" cy="15" rx="2" ry="8" fill={stroke} />
          <circle cx="100" cy="5" r="1.6" fill={stroke} />
        </g>
      ))}
      <circle cx="100" cy="100" r="90" fill="none" stroke={stroke} strokeWidth="0.4"/>
      <circle cx="100" cy="100" r="75" fill="none" stroke={stroke} strokeWidth="0.3"/>
      <circle cx="100" cy="100" r="58" fill="none" stroke={stroke} strokeWidth="0.25"/>
    </motion.svg>
  );
};

/* ─────────────────────────────────────────────────────────────
   SACRED GEOMETRY
───────────────────────────────────────────────────────────── */
const SacredStar = ({ size, opacity, speed = 50 }) => (
  <motion.svg width={size} height={size} viewBox="0 0 200 200"
    className="absolute top-1/2 left-1/2 pointer-events-none"
    style={{ marginLeft: -size/2, marginTop: -size/2, opacity }}
    animate={{ rotate: 360 }}
    transition={{ duration: speed, repeat: Infinity, ease: "linear" }}>
    <polygon points="100,15 117,52 158,52 126,76 138,113 100,89 62,113 74,76 42,52 83,52"
      fill="none" stroke="rgba(212,175,55,0.38)" strokeWidth="0.7"/>
    <polygon points="100,185 83,148 42,148 74,124 62,87 100,111 138,87 126,124 158,148 117,148"
      fill="none" stroke="rgba(212,175,55,0.28)" strokeWidth="0.7"/>
    <circle cx="100" cy="100" r="28" fill="none" stroke="rgba(212,175,55,0.2)" strokeWidth="0.5"/>
    <circle cx="100" cy="100" r="48" fill="none" stroke="rgba(212,175,55,0.12)" strokeWidth="0.4"/>
  </motion.svg>
);

/* ─────────────────────────────────────────────────────────────
   ANIMATED LOTUS
───────────────────────────────────────────────────────────── */
const Lotus = ({ style }) => (
  <motion.svg viewBox="0 0 120 120" className="absolute pointer-events-none" style={style}
    initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 1.4, ease: [0.34, 1.56, 0.64, 1] }}>
    {[0,45,90,135,180,225,270,315].map((angle, i) => (
      <motion.ellipse key={i} cx="60" cy="34" rx="7" ry="21"
        fill="rgba(212,175,55,0.07)" stroke="rgba(212,175,55,0.35)" strokeWidth="0.6"
        style={{ transformOrigin: "60px 60px", transform: `rotate(${angle}deg)` }}
        animate={{ ry: [21, 23, 21] }}
        transition={{ duration: 3+i*0.25, repeat: Infinity, ease: "easeInOut" }}/>
    ))}
    {[0,60,120,180,240,300].map((angle, i) => (
      <motion.ellipse key={`i${i}`} cx="60" cy="42" rx="4.5" ry="13"
        fill="rgba(212,175,55,0.12)" stroke="rgba(212,175,55,0.45)" strokeWidth="0.55"
        style={{ transformOrigin: "60px 60px", transform: `rotate(${angle}deg)` }}
        animate={{ ry: [13, 15, 13] }}
        transition={{ duration: 2.5+i*0.2, repeat: Infinity, ease: "easeInOut" }}/>
    ))}
    <circle cx="60" cy="60" r="7.5" fill="rgba(212,175,55,0.2)" stroke="rgba(212,175,55,0.55)" strokeWidth="0.8"/>
    <circle cx="60" cy="60" r="2.8" fill="rgba(212,175,55,0.55)"/>
  </motion.svg>
);

/* ─────────────────────────────────────────────────────────────
   CORNER BRACKET
───────────────────────────────────────────────────────────── */
const Corner = ({ flip, flipY, style }) => (
  <svg viewBox="0 0 70 70" className="absolute pointer-events-none"
    style={{ ...style, transform: `scaleX(${flip ? -1 : 1}) scaleY(${flipY ? -1 : 1})` }}>
    <path d="M6,6 L6,28 M6,6 L28,6" stroke="rgba(212,175,55,0.55)" strokeWidth="1.4"
      fill="none" strokeLinecap="round"/>
    <path d="M6,6 Q32,6 32,32" stroke="rgba(212,175,55,0.2)" strokeWidth="0.7" fill="none"/>
    <path d="M6,6 Q46,6 46,46" stroke="rgba(212,175,55,0.1)" strokeWidth="0.6" fill="none"/>
    <circle cx="6" cy="6" r="2.2" fill="rgba(212,175,55,0.65)"/>
    <circle cx="28" cy="6" r="1.1" fill="rgba(212,175,55,0.4)"/>
    <circle cx="6" cy="28" r="1.1" fill="rgba(212,175,55,0.4)"/>
  </svg>
);

/* ─────────────────────────────────────────────────────────────
   INGREDIENT BADGE
───────────────────────────────────────────────────────────── */
const Badge = ({ emoji, name, delay, isDark }: { emoji: string; name: string; delay: number; isDark: boolean }) => (
  <motion.div
    initial={{ opacity: 0, x: 14, scale: 0.7 }}
    animate={{ opacity: 1, x: 0, scale: 1 }}
    transition={{ delay, duration: 0.6, ease: [0.34,1.56,0.64,1] }}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
    style={{
      background: isDark ? "linear-gradient(135deg, rgba(10,8,2,0.96), rgba(22,16,3,0.94))" : "#f0f0f0",
      border: isDark ? "1px solid rgba(212,175,55,0.38)" : "1px solid rgba(0,0,0,0.1)",
      color: isDark ? "rgba(225,188,82,0.95)" : "#444444",
      fontSize: "9.5px", fontWeight: 700,
      letterSpacing: "0.12em", textTransform: "uppercase",
      backdropFilter: "blur(14px)",
      boxShadow: isDark ? "0 2px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(212,175,55,0.15)" : "0 2px 8px rgba(0,0,0,0.08)",
    }}>
    <span className="text-[13px]">{emoji}</span>
    <span>{name}</span>
  </motion.div>
);

/* ─────────────────────────────────────────────────────────────
   GOLD STAR DIVIDER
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
   IMAGE PANEL DECORATIONS
───────────────────────────────────────────────────────────── */
const ImageDecos = () => (
  <>
    {/* SVG defs + morphing bg blob */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 600 620">
      <defs>
        <radialGradient id="g1" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#d4a010" stopOpacity="0.14"/>
          <stop offset="55%"  stopColor="#8b5e08" stopOpacity="0.05"/>
          <stop offset="100%" stopColor="#000000" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="g2" cx="50%" cy="50%" r="50%">
          <stop offset="0%"  stopColor="#d4af37" stopOpacity="0.09"/>
          <stop offset="100%" stopColor="#000000" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {/* Primary morphing blob */}
      <motion.path
        d="M300,72 C435,50 530,155 528,295 C526,435 440,515 308,522 C176,529 92,450 82,322 C72,194 152,98 300,72Z"
        fill="url(#g1)"
        animate={{ d: [
          "M300,72 C435,50 530,155 528,295 C526,435 440,515 308,522 C176,529 92,450 82,322 C72,194 152,98 300,72Z",
          "M318,62 C455,44 538,168 522,308 C506,448 418,520 292,526 C166,532 86,442 78,312 C70,182 168,82 318,62Z",
          "M300,72 C435,50 530,155 528,295 C526,435 440,515 308,522 C176,529 92,450 82,322 C72,194 152,98 300,72Z",
        ]}}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}/>
      {/* Inner shimmer */}
      <motion.ellipse cx="300" cy="300" rx="148" ry="185" fill="url(#g2)"
        animate={{ ry: [185, 202, 185], rx: [148, 138, 148] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}/>
    </svg>

    {/* 5 concentric organic rings */}
    {[1,2,3,4,5].map(i => (
      <motion.svg key={i} viewBox="0 0 400 400"
        className="absolute top-1/2 left-1/2 pointer-events-none"
        style={{
          width: 75 + i*88, height: 75 + i*88,
          marginLeft: -(37.5 + i*44), marginTop: -(37.5 + i*44),
          opacity: Math.max(0.03, 0.2 - i*0.035),
        }}
        animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
        transition={{ duration: 22 + i*16, repeat: Infinity, ease: "linear" }}>
        <motion.path
          d="M200,26 C278,22 352,80 368,162 C384,244 346,332 280,366 C214,400 128,390 82,332 C36,274 38,190 78,130 C118,70 122,30 200,26Z"
          fill="none"
          stroke={i<=2 ? "rgba(212,175,55,0.6)" : "rgba(180,130,18,0.45)"}
          strokeWidth={i===1?"1.3":"0.8"}
          animate={{ d:[
            "M200,26 C278,22 352,80 368,162 C384,244 346,332 280,366 C214,400 128,390 82,332 C36,274 38,190 78,130 C118,70 122,30 200,26Z",
            "M200,20 C286,16 360,88 370,176 C380,264 340,338 272,370 C204,402 118,386 76,324 C34,262 40,178 82,120 C124,62 114,24 200,20Z",
            "M200,26 C278,22 352,80 368,162 C384,244 346,332 280,366 C214,400 128,390 82,332 C36,274 38,190 78,130 C118,70 122,30 200,26Z",
          ]}}
          transition={{ duration: 8+i, repeat: Infinity, ease: "easeInOut" }}/>
      </motion.svg>
    ))}

    {/* 3-layer bottom wave */}
    <svg className="absolute bottom-0 left-0 w-full pointer-events-none" viewBox="0 0 600 130" preserveAspectRatio="none">
      {[
        { fill:"rgba(212,175,55,0.06)", d1:"M0,85 C90,48 200,108 310,72 C420,36 520,95 600,62 L600,130 L0,130Z", d2:"M0,65 C90,98 200,55 310,92 C420,122 520,68 600,88 L600,130 L0,130Z", dur:7 },
        { fill:"rgba(180,130,12,0.05)", d1:"M0,100 C130,65 240,118 370,88 C480,62 548,102 600,82 L600,130 L0,130Z", d2:"M0,82 C130,108 240,72 370,108 C480,132 548,82 600,102 L600,130 L0,130Z", dur:9 },
        { fill:"rgba(212,175,55,0.03)", d1:"M0,115 C160,88 280,128 420,105 C525,88 565,116 600,100 L600,130 L0,130Z", d2:"M0,98 C160,118 280,92 420,118 C525,135 565,98 600,115 L600,130 L0,130Z", dur:11 },
      ].map((w,i)=>(
        <motion.path key={i} d={w.d1} fill={w.fill}
          animate={{ d:[w.d1,w.d2,w.d1] }}
          transition={{ duration:w.dur, repeat:Infinity, ease:"easeInOut", delay:i*1.4 }}/>
      ))}
    </svg>

    {/* Top wave */}
    <svg className="absolute top-0 left-0 w-full pointer-events-none" viewBox="0 0 600 90" preserveAspectRatio="none">
      <motion.path d="M0,45 C110,72 220,18 340,52 C460,85 540,32 600,52 L600,0 L0,0Z"
        fill="rgba(212,175,55,0.05)"
        animate={{ d:[
          "M0,45 C110,72 220,18 340,52 C460,85 540,32 600,52 L600,0 L0,0Z",
          "M0,58 C110,28 220,68 340,36 C460,10 540,55 600,38 L600,0 L0,0Z",
          "M0,45 C110,72 220,18 340,52 C460,85 540,32 600,52 L600,0 L0,0Z",
        ]}}
        transition={{ duration:11, repeat:Infinity, ease:"easeInOut" }}/>
    </svg>

    {/* Sweep arc lines */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 500 610" preserveAspectRatio="xMidYMid slice">
      {[0,1,2,3].map(i=>(
        <motion.path key={i}
          d={`M${-90+i*55},${355+i*22} Q250,${85-i*16} ${590-i*45},${315+i*30}`}
          fill="none" stroke="rgba(212,175,55,0.065)" strokeWidth={i===0?"1.4":"0.9"}
          animate={{ d:[
            `M${-90+i*55},${355+i*22} Q250,${85-i*16} ${590-i*45},${315+i*30}`,
            `M${-90+i*55},${380+i*22} Q250,${60-i*16} ${590-i*45},${340+i*30}`,
            `M${-90+i*55},${355+i*22} Q250,${85-i*16} ${590-i*45},${315+i*30}`,
          ]}}
          transition={{ duration:9+i*2, repeat:Infinity, ease:"easeInOut" }}/>
      ))}
    </svg>

    {/* Subtle dot grid */}
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 500 600" style={{ opacity:0.09 }}>
      {Array.from({length:9},(_,row)=>Array.from({length:7},(_,col)=>(
        <circle key={`${row}-${col}`} cx={42+col*66} cy={44+row*68} r="1.3" fill="rgba(212,175,55,0.9)"/>
      )))}
    </svg>

    {/* Pulsing center glow */}
    <motion.div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
      style={{ width:210, height:210, background:"radial-gradient(circle, rgba(212,150,10,0.18) 0%, transparent 70%)" }}
      animate={{ scale:[1,1.18,1], opacity:[0.65,1,0.65] }}
      transition={{ duration:4.5, repeat:Infinity, ease:"easeInOut" }}/>

    {/* 4-corner lotuses */}
    <Lotus style={{ width:68, top:"1.5%", left:"2%",   opacity:0.6 }}/>
    <Lotus style={{ width:54, top:"1.5%", right:"2%",  opacity:0.5, transform:"scaleX(-1)" }}/>
    <Lotus style={{ width:58, bottom:"2.5%", left:"2%",  opacity:0.42, transform:"scaleY(-1)" }}/>
    <Lotus style={{ width:48, bottom:"2.5%", right:"2%", opacity:0.36, transform:"scale(-1,-1)" }}/>
  </>
);

/* ─────────────────────────────────────────────────────────────
   STATIC DATA
───────────────────────────────────────────────────────────── */
const PARTICLES = [
  {x:7,  y:18, size:4, duration:7,   delay:0  },
  {x:81, y:12, size:3, duration:9,   delay:1.5},
  {x:66, y:70, size:5, duration:8,   delay:0.8},
  {x:16, y:79, size:3, duration:10,  delay:2.2},
  {x:47, y:6,  size:4, duration:6,   delay:1  },
  {x:87, y:50, size:3, duration:11,  delay:3  },
  {x:3,  y:46, size:5, duration:7.5, delay:0.3},
  {x:56, y:87, size:3, duration:8.5, delay:1.8},
  {x:28, y:34, size:2, duration:6.5, delay:2.5},
  {x:73, y:26, size:3, duration:9.5, delay:0.6},
];
const DEFAULT_HEADLINE = "Awaken Your Hair's Vitality";

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
import { useSiteContent } from '@/lib/useSiteContent';
import { useTheme } from '@/context/ThemeContext';

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { isDark } = useTheme();
  const d = useSiteContent('hero');
  const headlineStr = (d.headline as string) || DEFAULT_HEADLINE;
  const WORDS = headlineStr.split(' ');
  const stat1 = (d.stat1 as { value?: string; label?: string }) || {};
  const stat2 = (d.stat2 as { value?: string; label?: string }) || {};
  const stat3 = (d.stat3 as { value?: string; label?: string }) || {};
  const stats: [string, string][] = [
    [stat1.value || '94%',  stat1.label || 'saw reduced hair fall'],
    [stat2.value || '4.9★', stat2.label || 'avg. customer rating'],
    [stat3.value || '50K+', stat3.label || 'bottles sold'],
  ];

  const heroText    = isDark ? "rgba(220,195,140,0.72)" : "#444444";
  const heroTextDim = isDark ? "rgba(190,165,110,0.45)" : "#888888";

  return (
    <section
      className="relative w-full overflow-hidden flex items-center"
      style={{ minHeight:"calc(100svh - 74px)", background: isDark ? "#000000" : "#ffffff" }}
    >
      {/* ── Grain overlay ── */}
      <div className="absolute inset-0 pointer-events-none z-0"
        style={{
          opacity:0.028,
          backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize:"180px 180px",
        }}/>

      {/* ── Deep radial glows on pure black ── */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-[38%] -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full"
          style={{ background:"radial-gradient(ellipse, rgba(160,108,5,0.12) 0%, transparent 65%)" }}/>
        <div className="absolute top-[18%] right-[12%] w-[360px] h-[360px] rounded-full"
          style={{ background:"radial-gradient(ellipse, rgba(120,80,4,0.08) 0%, transparent 70%)" }}/>
        <div className="absolute bottom-[8%] left-[8%] w-[260px] h-[260px] rounded-full"
          style={{ background:"radial-gradient(ellipse, rgba(90,58,3,0.06) 0%, transparent 70%)" }}/>
      </div>

      <HerbStrip/>

      {/* Particles */}
      {mounted && PARTICLES.map((p,i)=><Particle key={i} {...p}/>)}

      {/* Top rule */}
      <div className="absolute top-7 left-1/2 -translate-x-1/2 w-4/5 pointer-events-none z-10 flex items-center gap-3">
        <div className="h-px flex-1" style={{ background:"linear-gradient(90deg,transparent,rgba(212,175,55,0.3))" }}/>
        <svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="2" fill="rgba(212,175,55,0.5)"/></svg>
        <div className="h-px flex-1" style={{ background:"linear-gradient(90deg,rgba(212,175,55,0.3),transparent)" }}/>
      </div>

      {/* ══ MAIN GRID ══════════════════════════════════════════════ */}
      <div className="relative z-10 container mx-auto px-5 sm:px-8 xl:px-14 py-10
                      flex flex-col md:flex-row items-center gap-8 md:gap-0 w-full">

        {/* ── IMAGE COLUMN ───────────────────────────────────── */}
        <motion.div className="w-full md:w-[48%] flex items-center justify-center relative"
          initial={{ opacity:0, x:-80 }} animate={{ opacity:1, x:0 }}
          transition={{ duration:1.4, ease:[0.16,1,0.3,1] }}>

          <div className="relative w-full max-w-[450px] aspect-[4/5] flex items-center justify-center">

            <ImageDecos/>

            {/* Sacred geometry star */}
            <SacredStar size={330} opacity={0.11} speed={58}/>

            {/* Mandala layers */}
            <div className="absolute inset-0 flex items-center justify-center">
              <MandalaRing size={410} opacity={0.17} clockwise={true}  petals={12}/>
              <MandalaRing size={292} opacity={0.12} clockwise={false} petals={8} stroke="rgba(180,130,18,0.42)"/>
              <MandalaRing size={185} opacity={0.09} clockwise={true}  petals={6}/>
            </div>

            {/* Aura rings */}
            {[1,2,3,4].map(i=>(
              <motion.div key={i} className="absolute rounded-full"
                style={{ width:155+i*58, height:155+i*58,
                  border:`1px solid rgba(212,175,55,${0.16-i*0.03})` }}
                animate={{ scale:[1,1.07,1], opacity:[0.55,0.1,0.55] }}
                transition={{ duration:3.2+i*0.85, delay:i*0.65, repeat:Infinity, ease:"easeInOut" }}/>
            ))}

            {/* Bottle */}
            <motion.div className="relative z-10 w-full h-full"
              animate={{ y:[0,-9,0] }}
              transition={{ duration:5.5, repeat:Infinity, ease:"easeInOut" }}
              whileHover={{ scale:1.05, y:-14 }}
              style={{ filter:"drop-shadow(0 20px 65px rgba(212,155,8,0.45))" }}>
              
              {/* --- IMAGE UPDATED HERE: Added 'scale-[1.15]' to the className --- */}
              <Image src="/images/ChatGPT Image Mar 9, 2026, 03_29_35 PM.png" alt="ShiroVeda Hair Growth Serum"
                fill priority className="object-contain scale-[1.15]"
                sizes="(max-width:768px) 90vw, 44vw"/>
              {/* ------------------------------------------------------------------- */}

            </motion.div>

            {/* Badges right */}
            <div className="absolute -right-1 sm:right-0 top-[15%] flex flex-col gap-2 z-20">
              <Badge emoji="🌿" name="Brahmi"    delay={1.3} isDark={isDark}/>
              <Badge emoji="🌾" name="Bhringraj" delay={1.6} isDark={isDark}/>
            </div>
            {/* Badges left */}
            <div className="absolute -left-1 sm:left-0 bottom-[18%] flex flex-col gap-2 z-20">
              <Badge emoji="🫒" name="Amla" delay={1.9} isDark={isDark}/>
              <Badge emoji="🍃" name="Neem" delay={2.2} isDark={isDark}/>
            </div>

            {/* Panel corner brackets */}
            <Corner style={{ width:52, top:8, left:8    }}/>
            <Corner style={{ width:52, top:8, right:8   }} flip/>
            <Corner style={{ width:52, bottom:8, left:8 }} flipY/>
            <Corner style={{ width:52, bottom:8, right:8}} flip flipY/>
          </div>
        </motion.div>

        {/* ── TEXT COLUMN ────────────────────────────────────── */}
        <motion.div
          className="w-full md:w-[52%] md:pl-10 xl:pl-16 text-center md:text-left flex flex-col items-center md:items-start"
          initial={{ opacity:0, x:80 }} animate={{ opacity:1, x:0 }}
          transition={{ duration:1.4, ease:[0.16,1,0.3,1], delay:0.18 }}>

          {/* Eyebrow */}
          <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:0.6, duration:0.7 }}
            className="inline-flex items-center gap-2.5 mb-5">
            <div className="h-px w-9"
              style={{ background:"linear-gradient(90deg,transparent,rgba(212,175,55,0.8))" }}/>
            <span className="text-[9px] tracking-[0.44em] uppercase font-semibold"
              style={{ color:"rgba(212,175,55,0.65)" }}>
              {(d.badge as string) || 'Ancient Wisdom · Modern Science'}
            </span>
            <div className="h-px w-9"
              style={{ background:"linear-gradient(90deg,rgba(212,175,55,0.8),transparent)" }}/>
          </motion.div>

          {/* Headline */}
          <h1 className="font-bold leading-[1.05] tracking-tight mb-4"
            style={{ fontSize:"clamp(2.2rem, 4.5vw, 4rem)" }}>
            {WORDS.map((word,i)=>(
              <motion.span key={i}
                initial={{ opacity:0, y:42, skewY:5 }}
                animate={{ opacity:1, y:0, skewY:0 }}
                transition={{ delay:0.72+i*0.12, duration:0.78, ease:[0.16,1,0.3,1] }}
                className="inline-block mr-3 last:mr-0"
                style={{
                  background: i%2===0
                    ? "linear-gradient(135deg,#f6eaac 0%,#d4af37 44%,#9e7415 100%)"
                    : "linear-gradient(135deg,#c9aa42 0%,#eed06a 60%,#ae7c14 100%)",
                  WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
                }}>{word}</motion.span>
            ))}
          </h1>

          <StarDivider className="w-full max-w-[280px] mb-5 mx-auto md:mx-0"/>

          {/* Body */}
          <motion.p initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:1.22, duration:0.8 }}
            className="text-sm sm:text-[0.97rem] leading-[1.9] mb-7 max-w-[355px]"
            style={{ color: heroText }}>
            {(d.subtitle as string) || "Rooted in 5,000-year-old Ayurvedic traditions, ShiroVeda unites sacred botanicals — Brahmi, Bhringraj & Amla — to awaken dormant follicles and restore your hair's natural brilliance."}
          </motion.p>

          {/* Stats */}
          <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:1.38, duration:0.7 }}
            className="flex gap-7 sm:gap-10 mb-8 justify-center md:justify-start">
            {stats.map(([v,l],i)=>(
              <div key={i} className="relative text-center md:text-left">
                {i>0 && (
                  <div className="absolute -left-3.5 sm:-left-5 top-1/2 -translate-y-1/2 h-9 w-px"
                    style={{ background:"linear-gradient(180deg,transparent,rgba(212,175,55,0.28),transparent)" }}/>
                )}
                <div className="text-xl sm:text-2xl font-extrabold" style={{
                  background:"linear-gradient(135deg,#f2e278,#c08808)",
                  WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", backgroundClip:"text",
                }}>{v}</div>
                <div className="text-[8.5px] tracking-widest uppercase mt-0.5"
                  style={{ color: heroTextDim }}>{l}</div>
              </div>
            ))}
          </motion.div>

          {/* CTAs */}
          <motion.div initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:1.56, duration:0.7 }}
            className="flex flex-col sm:flex-row gap-3.5 justify-center md:justify-start mb-8">

            {/* Primary */}
            <motion.button
              whileHover={{ scale:1.05, boxShadow:"0 8px 40px rgba(212,160,8,0.55)" }}
              whileTap={{ scale:0.97 }}
              className="relative px-9 py-3.5 font-bold rounded-full text-[12px] tracking-[0.12em] uppercase overflow-hidden"
              style={{
                background:"linear-gradient(135deg,#b57208 0%,#dfa818 48%,#b06808 100%)",
                color:"#050300",
                boxShadow:"0 4px 28px rgba(200,140,8,0.4), inset 0 1px 0 rgba(255,245,155,0.35)",
              }}>
              <motion.span className="absolute inset-0 rounded-full pointer-events-none"
                style={{ background:"linear-gradient(135deg,rgba(255,248,195,0.35),transparent 58%)" }}
                animate={{ opacity:[0.4,0.9,0.4] }} transition={{ duration:2.6, repeat:Infinity }}/>
              <span className="relative z-10">{(d.ctaText as string) || 'Shop the Collection'}</span>
            </motion.button>

            {/* Secondary */}
            <motion.button
              whileHover={{ scale:1.04, background:"rgba(212,175,55,0.1)" }}
              whileTap={{ scale:0.97 }}
              className="px-9 py-3.5 font-semibold rounded-full text-[12px] tracking-[0.12em] uppercase transition-all duration-300"
              style={{
                border:"1px solid rgba(212,175,55,0.42)",
                color: isDark ? "rgba(212,175,55,0.88)" : "#7a5010",
                background:"transparent",
              }}>
              Discover Ingredients
            </motion.button>
          </motion.div>

          {/* Trust bar */}
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }}
            transition={{ delay:1.9, duration:0.8 }}
            className="flex items-center gap-3 justify-center md:justify-start">
            <div className="flex -space-x-2">
              {["🧕","👩","👱‍♀️","🙍‍♀️"].map((e,i)=>(
                <div key={i} className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-[11px]"
                  style={{ background: isDark ? "rgba(10,7,1,0.95)" : "#f0f0f0", borderColor:"rgba(212,175,55,0.4)" }}>{e}</div>
              ))}
            </div>
            <div>
              <div className="text-[11px] tracking-wider" style={{ color:"rgba(212,175,55,0.85)" }}>★★★★★</div>
              <div className="text-[8.5px] tracking-wide mt-0.5" style={{ color: heroTextDim }}>
                Trusted by 30,000+ across India
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll nudge */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10 pointer-events-none">
        <div className="h-px w-10"
          style={{ background:"linear-gradient(90deg,transparent,rgba(212,175,55,0.3))" }}/>
        <motion.div animate={{ y:[0,5,0] }} transition={{ duration:2.1, repeat:Infinity, ease:"easeInOut" }}
          className="flex flex-col items-center gap-1">
          <span className="text-[7.5px] tracking-[0.38em] uppercase"
            style={{ color:"rgba(180,140,48,0.32)" }}>Scroll</span>
          <svg width="11" height="15" viewBox="0 0 11 15" fill="none">
            <path d="M5.5,1 L5.5,11.5 M2,8.5 L5.5,12.5 L9,8.5"
              stroke="rgba(212,175,55,0.32)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
        <div className="h-px w-10"
          style={{ background:"linear-gradient(90deg,rgba(212,175,55,0.3),transparent)" }}/>
      </div>

      {/* Bottom rule */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-4/5 h-px pointer-events-none z-10"
        style={{ background:"linear-gradient(90deg,transparent,rgba(212,175,55,0.2),transparent)" }}/>
    </section>
  );
}