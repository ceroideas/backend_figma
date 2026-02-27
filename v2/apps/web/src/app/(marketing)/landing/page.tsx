"use client";

import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import Link from "next/link";
import { Section, PillarBadge, springSnappy, springGentle } from "@/components/marketing/section";
import { TextRotate } from "@/components/ui/text-rotate";

/* ═══════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════ */

const features = [
  {
    title: "Entiende las palancas",
    desc: "Genera un modelo digital de tu negocio en base a sus palancas financieras.",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <circle cx="12" cy="4" r="2.5" />
        <circle cx="5" cy="16" r="2.5" />
        <circle cx="19" cy="16" r="2.5" />
        <path d="M12 6.5v3m0 0L5 13.5m7-4l7 4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "Simula escenarios",
    desc: "Usa simulaciones de Monte Carlo para evaluar el impacto de cada decisión.",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <rect x="2" y="13" width="4" height="8" rx="1" />
        <rect x="8" y="8" width="4" height="13" rx="1" />
        <rect x="14" y="5" width="4" height="16" rx="1" />
        <rect x="20" y="10" width="4" height="11" rx="1" />
      </svg>
    ),
  },
  {
    title: "Toma mejores decisiones",
    desc: "Gestiona tu negocio en base a los datos y prepárate para el éxito.",
    icon: (
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
];

const scenarios = [
  { name: "Pesimista", delta: "\u221215%", result: "\u20AC20.4K", color: "text-red-600 border-red-200/60 bg-red-50/50" },
  { name: "Conservador", delta: "\u22125%", result: "\u20AC22.8K", color: "text-amber-600 border-amber-200/60 bg-amber-50/50" },
  { name: "Base", delta: "0%", result: "\u20AC24.0K", color: "text-neutral-700 border-neutral-200/60 bg-white/50" },
  { name: "Optimista", delta: "+12%", result: "\u20AC26.9K", color: "text-emerald-600 border-emerald-200/60 bg-emerald-50/50" },
  { name: "Agresivo", delta: "+25%", result: "\u20AC30.0K", color: "text-teal-700 border-teal-200/60 bg-teal-50/50" },
];

const howSteps = [
  { title: "Construye tu árbol", desc: "Modela tu negocio como un value tree con nodos y dependencias. Define cada palanca y cómo se conectan." },
  { title: "Parametriza", desc: "Añade valores históricos y futuros. Asigna distribuciones de probabilidad a las variables inciertas." },
  { title: "Simula", desc: "Ejecuta simulaciones de Monte Carlo con miles de iteraciones. Cuantifica el rango de incertidumbre." },
  { title: "Decide", desc: "Analiza resultados, compara escenarios, descompón variaciones y actúa con confianza." },
];

const faqs = [
  { q: "¿Qué son los value trees?", a: "Los value trees son estructuras de modelización que desglosan los factores que contribuyen al valor de una empresa, facilitando análisis detallados y la simulación de diferentes escenarios de negocio." },
  { q: "¿Cómo puedo empezar a trabajar con Ztris?", a: "Regístrate gratis en nuestra plataforma, crea tu primer proyecto, y empieza a construir el árbol de valor de tu empresa. Si necesitas ayuda, escríbenos a hello@anlak.es y te guiaremos en el proceso." },
  { q: "¿Por qué debería simular escenarios?", a: "Simular escenarios es crucial para anticipar el impacto de diferentes situaciones en tu negocio, permitiéndote tomar decisiones informadas y gestionar riesgos de manera proactiva." },
  { q: "¿Qué son las simulaciones Monte Carlo?", a: "Las simulaciones Monte Carlo son técnicas estadísticas que utilizan muestreos aleatorios para modelar y entender el efecto de la incertidumbre en sistemas financieros y otros procesos de negocio." },
  { q: "¿Qué información necesito para simular?", a: "Necesitas datos de tu empresa como ingresos, costes, estructura de capital y variables de mercado, además de definir posibles escenarios futuros y sus distribuciones de probabilidad asociadas." },
  { q: "¿Son fiables las simulaciones?", a: "Las simulaciones son herramientas fiables para prever posibles resultados y evaluar riesgos, siempre que se basen en datos precisos y suposiciones realistas. Su fiabilidad aumenta con la calidad de la información utilizada." },
];

/* ═══════════════════════════════════════════════════════════
   HERO — ROTATING WORDS
   ═══════════════════════════════════════════════════════════ */

const heroVerbs = ["Modela", "Simula", "Analiza", "Decide"];

/* ═══════════════════════════════════════════════════════════
   MAGNETIC CTA BUTTON
   ═══════════════════════════════════════════════════════════ */

function MagneticButton({ children, href, className }: { children: React.ReactNode; href: string; className?: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 20 });
  const springY = useSpring(y, { stiffness: 300, damping: 20 });

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    x.set((e.clientX - rect.left - rect.width / 2) / 4);
    y.set((e.clientY - rect.top - rect.height / 2) / 4);
  }, [x, y]);

  const handleMouseLeave = useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  return (
    <motion.a
      ref={ref}
      href={href}
      className={className}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.97 }}
    >
      {children}
    </motion.a>
  );
}

/* ═══════════════════════════════════════════════════════════
   ANIMATED VALUE TREE — horizontal left-to-right
   ═══════════════════════════════════════════════════════════ */

function ValueTreeHero() {
  const [step, setStep] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.3 });

  useEffect(() => {
    if (!inView) return;
    const timers = [
      setTimeout(() => setStep(1), 200),
      setTimeout(() => setStep(2), 600),
      setTimeout(() => setStep(3), 1100),
      setTimeout(() => setStep(4), 1600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [inView]);

  const nodeBase =
    "absolute flex items-center justify-center rounded-xl font-semibold text-sm border-2 shadow-sm";

  return (
    <div ref={ref} className="relative w-full max-w-[570px] h-[260px] mx-auto select-none" aria-hidden="true">
      {/* SVG connectors */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 570 260" fill="none">
        <motion.path d="M 160,76 C 185,76 185,46 210,46" stroke="rgba(20,184,166,0.4)" strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 2 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.45 }} />
        <motion.path d="M 160,76 C 185,76 185,190 210,190" stroke="rgba(20,184,166,0.4)" strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 2 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.45, delay: 0.12 }} />
        <motion.path d="M 360,46 C 395,46 395,20 430,20" stroke="rgba(20,184,166,0.25)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35 }} />
        <motion.path d="M 360,46 C 395,46 395,88 430,88" stroke="rgba(20,184,166,0.25)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.08 }} />
        <motion.path d="M 360,190 C 395,190 395,160 430,160" stroke="rgba(20,184,166,0.25)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.16 }} />
        <motion.path d="M 360,190 C 395,190 395,228 430,228" stroke="rgba(20,184,166,0.25)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.24 }} />
      </svg>

      {/* Root node */}
      <motion.div
        className={`${nodeBase} left-0 top-[52px] w-[160px] h-[48px] bg-teal-500 text-white border-teal-600/50`}
        initial={{ scale: 0, opacity: 0 }}
        animate={step >= 1 ? { scale: 1, opacity: 1 } : {}}
        transition={springSnappy}
      >
        Beneficio Neto
      </motion.div>

      {/* Mid: Ingresos */}
      <motion.div
        className={`${nodeBase} left-[210px] top-[24px] w-[150px] h-[44px] bg-white text-neutral-800 border-teal-300/60`}
        initial={{ scale: 0, opacity: 0, x: -16 }}
        animate={step >= 2 ? { scale: 1, opacity: 1, x: 0 } : {}}
        transition={{ ...springSnappy, delay: 0.05 }}
      >
        <span className="text-teal-600 mr-1.5 text-xs">&times;</span>Ingresos
      </motion.div>

      {/* Mid: Costes */}
      <motion.div
        className={`${nodeBase} left-[210px] top-[168px] w-[150px] h-[44px] bg-white text-neutral-800 border-teal-300/60`}
        initial={{ scale: 0, opacity: 0, x: -16 }}
        animate={step >= 2 ? { scale: 1, opacity: 1, x: 0 } : {}}
        transition={{ ...springSnappy, delay: 0.15 }}
      >
        <span className="text-red-500 mr-1.5 text-xs">&minus;</span>Costes
      </motion.div>

      {/* Leaves */}
      {[
        { label: "Precio", top: 0, color: "emerald" },
        { label: "Volumen", top: 68, color: "emerald" },
        { label: "Fijos", top: 140, color: "amber" },
        { label: "Variables", top: 208, color: "amber" },
      ].map((n, i) => (
        <motion.div
          key={n.label}
          className={`${nodeBase} left-[430px] w-[120px] h-[40px] text-xs border-${n.color}-300 bg-${n.color}-50 text-neutral-700`}
          style={{ top: n.top }}
          initial={{ scale: 0, opacity: 0, x: -12 }}
          animate={step >= 3 ? { scale: 1, opacity: 1, x: 0 } : {}}
          transition={{ ...springSnappy, delay: 0.04 * i }}
        >
          {n.label}
        </motion.div>
      ))}

      {/* Value badges */}
      <AnimatePresence>
        {step >= 4 && (
          <>
            <motion.span className="absolute left-[48px] top-[104px] text-[11px] font-mono font-bold text-teal-700 bg-teal-100/60 px-2 py-0.5 rounded-full"
              initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }}>&euro;2.4M</motion.span>
            <motion.span className="absolute left-[250px] top-[72px] text-[10px] font-mono text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>&euro;3.8M</motion.span>
            <motion.span className="absolute left-[250px] top-[216px] text-[10px] font-mono text-red-600 bg-red-100 px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>&euro;1.4M</motion.span>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   SVG HISTOGRAM — visx-style Monte Carlo chart
   ═══════════════════════════════════════════════════════════ */

function HistogramChart() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, margin: "-40px" });

  const { counts, maxC, N } = useMemo(() => {
    const N = 28;
    const counts: number[] = [];
    let seed = 42;
    const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < N; i++) {
      const z = ((i + 0.5) / N - 0.5) * 6.5;
      const d = Math.exp(-z * z / 2);
      counts.push(Math.round(d * 180 * (0.82 + rng() * 0.36)));
    }
    return { counts, maxC: Math.max(...counts), N };
  }, []);

  const W = 520, H = 280;
  const m = { t: 18, r: 16, b: 38, l: 50 };
  const pW = W - m.l - m.r, pH = H - m.t - m.b;
  const barW = pW / N;
  const yTicks = [0.25, 0.5, 0.75, 1];
  const xLabels = ["\u20AC\u221260K", "\u20AC\u221230K", "\u20AC0", "\u20AC30K", "\u20AC60K", "\u20AC90K"];
  const p10x = m.l + 6 * barW + barW / 2;
  const medx = m.l + 14 * barW + barW / 2;
  const p90x = m.l + 22 * barW + barW / 2;
  const mono = { fontFamily: "var(--font-mono, monospace)" };

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#0d9488" stopOpacity={0.8} />
        </linearGradient>
      </defs>

      {/* Grid */}
      {yTicks.map(f => (
        <line key={f} x1={m.l} y1={m.t + pH * (1 - f)} x2={W - m.r} y2={m.t + pH * (1 - f)} stroke="#e5e5e5" strokeWidth={1} />
      ))}

      {/* Y labels */}
      {yTicks.map(f => (
        <text key={`y${f}`} x={m.l - 8} y={m.t + pH * (1 - f) + 3.5} textAnchor="end" fill="#a3a3a3" fontSize={9} style={mono}>
          {Math.round(f * maxC)}
        </text>
      ))}

      {/* X labels */}
      {xLabels.map((l, i) => (
        <text key={`x${i}`} x={m.l + (i / (xLabels.length - 1)) * pW} y={H - 6} textAnchor="middle" fill="#a3a3a3" fontSize={9} style={mono}>
          {l}
        </text>
      ))}

      {/* Bars */}
      {counts.map((c, i) => {
        const h = (c / maxC) * pH;
        return (
          <motion.rect key={i}
            x={m.l + i * barW + 0.5} width={barW - 1} rx={1.5} fill="url(#hg)"
            initial={{ y: m.t + pH, height: 0 }}
            animate={inView ? { y: m.t + pH - h, height: h } : {}}
            transition={{ delay: i * 0.018, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        );
      })}

      {/* P10 line */}
      <motion.line x1={p10x} y1={m.t} x2={p10x} y2={m.t + pH}
        stroke="#ef4444" strokeWidth={1.2} strokeDasharray="4 3"
        initial={{ opacity: 0 }} animate={inView ? { opacity: 0.55 } : {}} transition={{ delay: 0.7 }} />
      <motion.text x={p10x} y={m.t - 5} textAnchor="middle" fill="#ef4444" fontSize={9} fontWeight={600} style={mono}
        initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.8 }}>P10</motion.text>

      {/* Median */}
      <motion.line x1={medx} y1={m.t} x2={medx} y2={m.t + pH}
        stroke="#0f766e" strokeWidth={1.8}
        initial={{ opacity: 0 }} animate={inView ? { opacity: 0.7 } : {}} transition={{ delay: 0.85 }} />
      <motion.text x={medx} y={m.t - 5} textAnchor="middle" fill="#0f766e" fontSize={9} fontWeight={600} style={mono}
        initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.95 }}>P50</motion.text>

      {/* P90 line */}
      <motion.line x1={p90x} y1={m.t} x2={p90x} y2={m.t + pH}
        stroke="#ef4444" strokeWidth={1.2} strokeDasharray="4 3"
        initial={{ opacity: 0 }} animate={inView ? { opacity: 0.55 } : {}} transition={{ delay: 0.75 }} />
      <motion.text x={p90x} y={m.t - 5} textAnchor="middle" fill="#ef4444" fontSize={9} fontWeight={600} style={mono}
        initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.85 }}>P90</motion.text>

      {/* Axes */}
      <line x1={m.l} y1={m.t} x2={m.l} y2={m.t + pH} stroke="#d4d4d4" strokeWidth={1} />
      <line x1={m.l} y1={m.t + pH} x2={W - m.r} y2={m.t + pH} stroke="#d4d4d4" strokeWidth={1} />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════
   SVG WATERFALL — visx-style decomposition chart
   ═══════════════════════════════════════════════════════════ */

function WaterfallChart() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, margin: "-40px" });

  const data = [
    { label: "Base", value: 24000, type: "total" as const },
    { label: "Precio", value: 8200, type: "pos" as const },
    { label: "Volumen", value: -4100, type: "neg" as const },
    { label: "Costes", value: -2300, type: "neg" as const },
    { label: "Marketing", value: 3400, type: "pos" as const },
    { label: "Resultado", value: 29200, type: "total" as const },
  ];

  let running = 0;
  const bars = data.map(d => {
    if (d.type === "total") { const b = { ...d, s: 0, e: d.value }; running = d.value; return b; }
    const s = running;
    running += d.value;
    return { ...d, s, e: running };
  });

  const W = 520, H = 300;
  const m = { t: 28, r: 16, b: 48, l: 50 };
  const pW = W - m.l - m.r, pH = H - m.t - m.b;
  const maxV = 35000;
  const bW = pW / bars.length;
  const iW = bW * 0.55;
  const y = (v: number) => m.t + pH - (v / maxV) * pH;
  const grads: Record<string, string> = { total: "wt", pos: "wg", neg: "wr" };
  const mono = { fontFamily: "var(--font-mono, monospace)" };

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="w-full">
      <defs>
        <linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#14b8a6" /><stop offset="100%" stopColor="#0d9488" /></linearGradient>
        <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" /><stop offset="100%" stopColor="#10b981" /></linearGradient>
        <linearGradient id="wr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fca5a5" /><stop offset="100%" stopColor="#ef4444" /></linearGradient>
      </defs>

      {/* Grid */}
      {[0, 10000, 20000, 30000].map(v => (
        <g key={v}>
          <line x1={m.l} y1={y(v)} x2={W - m.r} y2={y(v)} stroke="#e5e5e5" strokeWidth={1} />
          <text x={m.l - 8} y={y(v) + 3.5} textAnchor="end" fill="#a3a3a3" fontSize={9} style={mono}>
            {v === 0 ? "0" : `${v / 1000}K`}
          </text>
        </g>
      ))}

      {/* Bars + connectors + labels */}
      {bars.map((b, i) => {
        const top = y(Math.max(b.s, b.e));
        const bot = y(Math.min(b.s, b.e));
        const bH = bot - top;
        const cx = m.l + i * bW + bW / 2;
        const vl = b.type === "total" ? `\u20AC${(b.value / 1000).toFixed(1)}K` : `${b.value > 0 ? "+" : ""}${(b.value / 1000).toFixed(1)}K`;
        const fc = b.type === "neg" ? "#ef4444" : b.type === "pos" ? "#10b981" : "#0d9488";

        return (
          <g key={i}>
            {i > 0 && i < bars.length - 1 && (
              <motion.line
                x1={m.l + (i - 1) * bW + bW / 2 + iW / 2 + 2} y1={y(b.s)}
                x2={cx - iW / 2 - 2} y2={y(b.s)}
                stroke="#a3a3a3" strokeWidth={0.8} strokeDasharray="3 2"
                initial={{ opacity: 0 }} animate={inView ? { opacity: 0.4 } : {}}
                transition={{ delay: 0.3 + i * 0.08 }}
              />
            )}
            <motion.rect
              x={cx - iW / 2} width={iW} rx={3} fill={`url(#${grads[b.type]})`}
              initial={{ y: m.t + pH, height: 0 }}
              animate={inView ? { y: top, height: Math.max(bH, 2) } : {}}
              transition={{ delay: 0.15 + i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.text x={cx} y={top - 8} textAnchor="middle" fill={fc} fontSize={9} fontWeight={600} style={mono}
              initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.5 + i * 0.1 }}>
              {vl}
            </motion.text>
            <text x={cx} y={H - m.b + 16} textAnchor="middle" fill="#737373" fontSize={9.5} style={mono}>{b.label}</text>
          </g>
        );
      })}

      {/* Axes */}
      <line x1={m.l} y1={m.t} x2={m.l} y2={m.t + pH} stroke="#d4d4d4" strokeWidth={1} />
      <line x1={m.l} y1={m.t + pH} x2={W - m.r} y2={m.t + pH} stroke="#d4d4d4" strokeWidth={1} />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════
   FAQ ACCORDION
   ═══════════════════════════════════════════════════════════ */

function FAQItem({ q, a, i }: { q: string; a: string; i: number }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      className="border border-neutral-200/60 rounded-2xl overflow-hidden bg-white/70 backdrop-blur-sm"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: i * 0.05, ...springSnappy }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full px-6 py-5 text-left group"
      >
        <span className="font-semibold text-neutral-800 pr-8 group-hover:text-teal-700 transition-colors">{q}</span>
        <motion.div
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.2 }}
          className="w-7 h-7 rounded-full bg-teal-500/10 flex items-center justify-center shrink-0"
        >
          <span className="text-teal-600 font-medium leading-none">+</span>
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5">
              <p className="text-neutral-500 leading-relaxed">{a}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════ */

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.7], [0, 60]);

  return (
    <>
      {/* ═══════════ HERO ═══════════ */}
      <div ref={heroRef} className="relative overflow-hidden min-h-[100svh] flex items-center justify-center p-4 sm:p-6 lg:p-10">
        {/* === Subtle backdrop === */}
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute top-[-25%] left-[-15%] w-[70%] h-[70%] rounded-full bg-teal-400/[0.04] blur-[140px]"
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute bottom-[-15%] right-[-20%] w-[55%] h-[55%] rounded-full bg-teal-300/[0.03] blur-[120px]"
            animate={{ x: [0, -25, 0], y: [0, 15, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Dot grid */}
          <div className="absolute inset-0 opacity-[0.025]" style={{ backgroundImage: "radial-gradient(circle, #000 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        </div>

        {/* === Hero card — frosted glass matching dashboard === */}
        <motion.div
          className="relative z-10 w-full max-w-5xl"
          style={{ opacity: heroOpacity, y: heroY }}
        >
          <div className="relative overflow-hidden rounded-3xl border border-neutral-200/60 bg-white/70 backdrop-blur-sm shadow-sm">
            {/* Top section: headline + CTAs */}
            <div className="relative px-8 sm:px-12 lg:px-16 pt-12 sm:pt-16 pb-10 text-center">
              {/* Pill badge */}
              <motion.div
                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/80 border border-neutral-200/60 text-sm font-medium mb-10 mx-auto shadow-sm"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1, ...springGentle }}
              >
                <motion.span
                  className="w-2 h-2 rounded-full bg-teal-500"
                  animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-neutral-600">Gemelo digital financiero</span>
                <span className="text-neutral-300">|</span>
                <span className="text-teal-700 font-semibold">Monte Carlo</span>
              </motion.div>

              {/* Headline */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, ...springGentle }}
              >
                <h1 className="mb-8">
                  <span className="block text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-extrabold tracking-tight leading-[0.92] text-neutral-900">
                    Tu negocio.
                  </span>

                  <span className="mt-3 sm:mt-4 flex items-center justify-center">
                    <span className="relative inline-flex items-center gap-3 sm:gap-4 px-6 sm:px-8 py-3 sm:py-4 rounded-2xl bg-neutral-900 overflow-hidden">
                      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />

                      <span className="relative h-[1.15em] overflow-hidden inline-flex items-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white">
                        <TextRotate
                          texts={heroVerbs}
                          splitBy="character"
                          staggerFrom="first"
                          staggerDuration={0.025}
                          rotationInterval={2800}
                          mainClassName="drop-shadow-sm"
                          elementLevelClassName="inline-block"
                          transition={{ type: "spring", damping: 30, stiffness: 280 }}
                          initial={{ y: "110%", opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: "-110%", opacity: 0 }}
                        />
                      </span>

                      <svg className="relative w-7 h-7 sm:w-9 sm:h-9 text-white/50 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2v8.5m0 3V22m5.66-16.66l-4.24 4.24m-2.84 2.84L6.34 16.66m14.14 0l-4.24-4.24m-2.84-2.84L6.34 4.34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                      </svg>
                    </span>
                  </span>
                </h1>
              </motion.div>

              {/* Subtitle */}
              <motion.p
                className="text-lg sm:text-xl md:text-2xl text-neutral-500 max-w-3xl mx-auto mb-10 leading-relaxed font-light"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, ...springGentle }}
              >
                Construye un <strong className="text-neutral-700 font-semibold">gemelo digital</strong> de tu P&L.{" "}
                Lanza <strong className="text-neutral-700 font-semibold">simulaciones Monte Carlo</strong>.{" "}
                Descubre qué palancas mueven tus resultados.
              </motion.p>

              {/* CTAs */}
              <motion.div
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, ...springGentle }}
              >
                <MagneticButton
                  href="/register"
                  className="group relative px-10 py-4 rounded-2xl bg-neutral-900 text-white font-semibold text-lg overflow-hidden shadow-xl shadow-neutral-900/15 hover:shadow-neutral-900/25 transition-shadow"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    Empezar gratis
                    <motion.span
                      className="inline-block"
                      animate={{ x: [0, 4, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    >
                      &rarr;
                    </motion.span>
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700 ease-out" />
                </MagneticButton>
                <a href="#features" className="px-10 py-4 rounded-2xl border border-neutral-200/60 bg-white/50 text-neutral-600 font-medium text-lg hover:bg-white hover:border-neutral-300 hover:shadow-md transition-all duration-300">
                  Cómo funciona
                </a>
              </motion.div>
            </div>

            {/* Divider */}
            <div className="mx-8 sm:mx-12 lg:mx-16 border-t border-neutral-200/40" />

            {/* Bottom section: value tree + stats */}
            <div className="px-8 sm:px-12 lg:px-16 pt-8 pb-10">
              <motion.div
                className="max-w-[600px] mx-auto"
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, ...springGentle }}
              >
                <ValueTreeHero />
              </motion.div>

              {/* Social proof numbers */}
              <motion.div
                className="flex items-center justify-center gap-8 sm:gap-14 mt-10 pt-8 border-t border-neutral-200/40"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}
              >
                {[
                  { value: "11", label: "distribuciones" },
                  { value: "\u221E", label: "escenarios" },
                  { value: "10K+", label: "iteraciones/sim" },
                ].map((s, i) => (
                  <div key={i} className="text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-neutral-800" style={{ fontFamily: "var(--font-mono)" }}>{s.value}</div>
                    <div className="text-[11px] sm:text-xs text-neutral-400 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Scroll indicator */}
          <motion.div
            className="mt-8 flex flex-col items-center gap-2 text-neutral-400 text-xs"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5 }}
          >
            <span className="tracking-widest uppercase text-[10px]">scroll</span>
            <motion.div
              className="w-5 h-8 rounded-full border-2 border-neutral-400 flex justify-center pt-1.5"
              animate={{ y: [0, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-1 h-1.5 rounded-full bg-neutral-400" />
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* ═══════════ FEATURES OVERVIEW ═══════════ */}
      <Section id="features" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 text-neutral-900">Toma el pulso de tu negocio</h2>
            <p className="text-lg text-neutral-500 max-w-2xl mx-auto">
              Tres pasos para transformar la incertidumbre en decisiones informadas.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                className="text-center p-8 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-200/60 hover:border-teal-300/50 hover:shadow-lg hover:shadow-teal-500/5 transition-all duration-300"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, ...springSnappy }}
              >
                <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center mx-auto mb-5">
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 text-neutral-900">{f.title}</h3>
                <p className="text-neutral-500 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ PILLAR 1: VALUE TREE ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <PillarBadge n={1} />
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 leading-tight text-neutral-900">
              Entiende las
              <span className="block text-teal-700">palancas</span>
            </h2>
            <p className="text-lg text-neutral-500 leading-relaxed mb-8">
              Construye un árbol de valor que conecta cada variable con el resultado final.
              Desde el beneficio neto hasta el precio unitario — todo visible, todo conectado.
            </p>
            <ul className="space-y-3">
              {["Descompón tu P&L en palancas accionables", "Define fórmulas entre variables con operadores", "Visualiza la estructura completa de tu modelo"].map((t, i) => (
                <motion.li key={i} className="flex items-start gap-3 text-neutral-600"
                  initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, ...springSnappy }}>
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                  <span>{t}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-teal-500/5 rounded-3xl blur-3xl" />
            <div className="relative bg-white/70 backdrop-blur-sm border border-neutral-200/60 rounded-2xl p-8">
              <ValueTreeHero />
            </div>
          </div>
        </div>
      </Section>

      {/* ═══════════ PILLAR 2: MONTE CARLO ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="absolute inset-0 bg-emerald-100/20 rounded-3xl blur-3xl" />
            <div className="relative bg-white/70 backdrop-blur-sm border border-neutral-200/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-teal-500" />
                <span className="text-xs text-neutral-400" style={{ fontFamily: "var(--font-mono)" }}>Simulación Montecarlo — 10,000 iteraciones</span>
              </div>
              <HistogramChart />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <PillarBadge n={2} />
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 leading-tight text-neutral-900">
              Simula
              <span className="block text-teal-700">escenarios</span>
            </h2>
            <p className="text-lg text-neutral-500 leading-relaxed mb-8">
              Asigna distribuciones de probabilidad a tus variables y ejecuta
              simulaciones de Monte Carlo. Miles de iteraciones que cuantifican
              la incertidumbre de tu modelo.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[{ label: "Iteraciones", value: "10,000" }, { label: "Percentil 10", value: "\u20AC\u221224K" }, { label: "Percentil 90", value: "\u20AC70K" }].map((s, i) => (
                <motion.div key={i} className="text-center p-3 rounded-xl bg-white/70 backdrop-blur-sm border border-neutral-200/60"
                  initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.08, ...springSnappy }}>
                  <div className="text-lg font-bold text-neutral-900" style={{ fontFamily: "var(--font-mono)" }}>{s.value}</div>
                  <div className="text-[11px] text-neutral-400 mt-1">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ═══════════ PILLAR 3: SCENARIOS ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <PillarBadge n={3} />
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 leading-tight text-neutral-900">
              Genera
              <span className="block text-teal-700">variaciones</span>
            </h2>
            <p className="text-lg text-neutral-500 leading-relaxed mb-8">
              ¿Qué pasa si subes el precio un 12%? ¿Y si el volumen cae un 5%?
              Crea escenarios alternativos cambiando cualquier palanca y compara resultados al instante.
            </p>
            <ul className="space-y-3">
              {["Escenarios ilimitados por proyecto", "Comparación año a año entre variaciones", "Cálculo en tiempo real al cambiar valores"].map((t, i) => (
                <motion.li key={i} className="flex items-start gap-3 text-neutral-600"
                  initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, ...springSnappy }}>
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                  <span>{t}</span>
                </motion.li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-teal-200/10 rounded-3xl blur-3xl" />
            <div className="relative space-y-2.5 p-2">
              {scenarios.map((s, i) => (
                <motion.div key={s.name}
                  className={`flex items-center justify-between px-5 py-4 rounded-xl border backdrop-blur-sm ${s.color} transition-all hover:shadow-md`}
                  initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.07, ...springSnappy }}>
                  <span className="font-semibold text-sm">{s.name}</span>
                  <div className="flex items-center gap-5">
                    <span className="text-xl font-bold" style={{ fontFamily: "var(--font-mono)" }}>{s.delta}</span>
                    <span className="text-xs text-neutral-400 w-16 text-right" style={{ fontFamily: "var(--font-mono)" }}>{s.result}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ═══════════ PILLAR 4: WATERFALL ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="absolute inset-0 bg-red-100/15 rounded-3xl blur-3xl" />
            <div className="relative bg-white/70 backdrop-blur-sm border border-neutral-200/60 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full bg-teal-500" />
                <span className="text-xs text-neutral-400" style={{ fontFamily: "var(--font-mono)" }}>Descomposición de variaciones — Base vs Optimista</span>
              </div>
              <WaterfallChart />
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <PillarBadge n={4} />
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 leading-tight text-neutral-900">
              Toma mejores
              <span className="block text-red-500">decisiones</span>
            </h2>
            <p className="text-lg text-neutral-500 leading-relaxed mb-8">
              No basta con saber que el resultado cambió. Ztris descompone cada variación
              en sus causas: qué palanca aportó cuánto, cómo interactúan entre sí,
              y dónde está el mayor impacto.
            </p>
            <ul className="space-y-3">
              {["Análisis de impacto variable por variable", "Gráficos waterfall de descomposición", "IA que narra los cambios en lenguaje natural"].map((t, i) => (
                <motion.li key={i} className="flex items-start gap-3 text-neutral-600"
                  initial={{ opacity: 0, x: 16 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.08, ...springSnappy }}>
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                  <span>{t}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* ═══════════ HOW IT WORKS ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 text-neutral-900">¿Cómo funciona?</h2>
            <p className="text-lg text-neutral-500">Cuatro pasos para pasar de la incertidumbre a la acción.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howSteps.map((s, i) => (
              <motion.div key={i} className="relative p-6 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-200/60"
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1, ...springSnappy }}>
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-teal-500/10 text-teal-700 text-sm font-bold mb-4" style={{ fontFamily: "var(--font-mono)" }}>
                  {i + 1}
                </span>
                <h3 className="text-lg font-bold mb-2 text-neutral-900">{s.title}</h3>
                <p className="text-sm text-neutral-500 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ═══════════ DISTRIBUTIONS LINK ═══════════ */}
      <Section className="py-12 px-6">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/distribuciones-estadisticas"
            className="flex items-center justify-between p-5 rounded-2xl bg-white/70 backdrop-blur-sm border border-neutral-200/60 hover:border-teal-300/50 hover:shadow-lg hover:shadow-teal-500/5 transition-all duration-300 group"
          >
            <span className="font-semibold text-neutral-700 group-hover:text-teal-700 transition-colors">
              Una introducción a las distribuciones estadísticas que utilizamos
            </span>
            <svg className="w-4 h-4 text-neutral-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all shrink-0 ml-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M5 2l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </Section>

      {/* ═══════════ FAQ ═══════════ */}
      <Section className="py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <span className="inline-block px-3 py-1 rounded-full bg-teal-500/10 text-teal-700 text-xs font-semibold mb-4">FAQ</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 text-neutral-900">Algunas preguntas</h2>
            <p className="text-neutral-500">...y respuestas</p>
          </div>
          <div className="space-y-3">
            {faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} i={i} />)}
          </div>
        </div>
      </Section>

      {/* ═══════════ ANLAK CTA ═══════════ */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto bg-neutral-900 rounded-3xl p-12 sm:p-16 text-center">
          <motion.h2
            className="text-3xl sm:text-4xl font-extrabold text-white mb-4"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={springGentle}
          >
            Conoce Anlak, una forma diferente de hacer consultoría
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ delay: 0.15, ...springGentle }}
          >
            <a
              href="https://www.anlak.es"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-white text-neutral-900 font-semibold text-lg hover:bg-neutral-100 transition-all shadow-xl hover:-translate-y-0.5"
            >
              Visita nuestra web
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M5 2l6 6-6 6" />
              </svg>
            </a>
          </motion.div>
        </div>
      </Section>

      {/* ═══════════ FINAL CTA ═══════════ */}
      <Section className="py-28 px-6">
        <div className="relative max-w-3xl mx-auto text-center">
          <div className="absolute inset-0 bg-teal-500/5 rounded-[40px] blur-[60px] pointer-events-none" />
          <div className="relative">
            <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-6 text-neutral-900">
              Toma el pulso de
              <span className="block bg-gradient-to-r from-teal-600 to-teal-500 bg-clip-text text-transparent"> tu negocio</span>
            </h2>
            <p className="text-lg text-neutral-500 mb-10 leading-relaxed">
              Deja de tomar decisiones con hojas de cálculo estáticas.
              Entra en una nueva era de análisis estratégico en tiempo real.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="px-10 py-4 rounded-2xl bg-neutral-900 text-white font-semibold text-lg hover:bg-neutral-800 transition-all shadow-xl shadow-neutral-900/15 hover:-translate-y-0.5">
                Empezar gratis
              </Link>
              <a href="mailto:hello@anlak.es" className="px-10 py-4 rounded-2xl border border-neutral-200/60 text-neutral-600 font-medium text-lg hover:bg-white/70 transition-all hover:border-neutral-300">
                Contactar
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
