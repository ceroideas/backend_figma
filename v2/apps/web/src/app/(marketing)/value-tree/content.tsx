"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import Link from "next/link";
import { Section, PillarBadge, springSnappy, springGentle } from "@/components/marketing/section";

/* ─── Animated mini tree (horizontal, left-to-right with SVG curves) ─── */
function MiniTree() {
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
    "absolute flex items-center justify-center rounded-xl font-semibold text-sm border-2 shadow-md";

  return (
    <div ref={ref} className="relative w-full max-w-[480px] h-[220px] mx-auto select-none" aria-hidden="true">
      {/* SVG bezier connectors */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 480 220" fill="none">
        <motion.path d="M 130,64 C 155,64 155,40 180,40" stroke="rgba(78,205,196,0.45)" strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 2 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.45 }} />
        <motion.path d="M 130,64 C 155,64 155,160 180,160" stroke="rgba(78,205,196,0.45)" strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 2 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.45, delay: 0.12 }} />
        <motion.path d="M 300,40 C 330,40 330,18 360,18" stroke="rgba(78,205,196,0.3)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35 }} />
        <motion.path d="M 300,40 C 330,40 330,72 360,72" stroke="rgba(78,205,196,0.3)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.08 }} />
        <motion.path d="M 300,160 C 330,160 330,135 360,135" stroke="rgba(78,205,196,0.3)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.16 }} />
        <motion.path d="M 300,160 C 330,160 330,192 360,192" stroke="rgba(78,205,196,0.3)" strokeWidth="1.5"
          initial={{ pathLength: 0, opacity: 0 }} animate={step >= 3 ? { pathLength: 1, opacity: 1 } : {}} transition={{ duration: 0.35, delay: 0.24 }} />
      </svg>

      {/* Root */}
      <motion.div className={`${nodeBase} left-0 top-[40px] w-[130px] h-[48px] bg-[#4ECDC4] text-white border-[#2BA8A0]/50`}
        initial={{ scale: 0, opacity: 0 }} animate={step >= 1 ? { scale: 1, opacity: 1 } : {}} transition={springSnappy}>
        Beneficio
      </motion.div>

      {/* Mid: Ingresos */}
      <motion.div className={`${nodeBase} left-[180px] top-[18px] w-[120px] h-[44px] bg-white text-slate-800 border-[#A8E6E0]`}
        initial={{ scale: 0, opacity: 0, x: -12 }} animate={step >= 2 ? { scale: 1, opacity: 1, x: 0 } : {}} transition={{ ...springSnappy, delay: 0.05 }}>
        <span className="text-[#2BA8A0] mr-1 text-xs">&times;</span>Ingresos
      </motion.div>

      {/* Mid: Costes */}
      <motion.div className={`${nodeBase} left-[180px] top-[138px] w-[120px] h-[44px] bg-white text-slate-800 border-[#A8E6E0]`}
        initial={{ scale: 0, opacity: 0, x: -12 }} animate={step >= 2 ? { scale: 1, opacity: 1, x: 0 } : {}} transition={{ ...springSnappy, delay: 0.15 }}>
        <span className="text-rose-500 mr-1 text-xs">&minus;</span>Costes
      </motion.div>

      {/* Leaves */}
      {[
        { label: "Precio", top: 0, color: "emerald" },
        { label: "Volumen", top: 54, color: "emerald" },
        { label: "Fijos", top: 117, color: "amber" },
        { label: "Variables", top: 174, color: "amber" },
      ].map((n, i) => (
        <motion.div key={n.label}
          className={`${nodeBase} left-[360px] w-[100px] h-[36px] text-xs border-${n.color}-300 bg-${n.color}-50 text-slate-700`}
          style={{ top: n.top }}
          initial={{ scale: 0, opacity: 0, x: -10 }}
          animate={step >= 3 ? { scale: 1, opacity: 1, x: 0 } : {}}
          transition={{ ...springSnappy, delay: 0.04 * i }}>
          {n.label}
        </motion.div>
      ))}

      {/* Value badges */}
      <AnimatePresence>
        {step >= 4 && (
          <>
            <motion.span className="absolute left-[32px] top-[92px] text-[10px] font-mono font-bold text-[#2BA8A0] bg-[#4ECDC4]/15 px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}>&euro;2.4M</motion.span>
            <motion.span className="absolute left-[202px] top-[66px] text-[9px] font-mono text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>&euro;3.8M</motion.span>
            <motion.span className="absolute left-[202px] top-[186px] text-[9px] font-mono text-rose-600 bg-rose-100 px-1.5 py-0.5 rounded-full"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>&euro;1.4M</motion.span>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const anatomy = [
  {
    title: "Raíz (Root)",
    desc: "El KPI principal de tu modelo: beneficio neto, EBITDA, margen, o cualquier métrica clave.",
  },
  {
    title: "Ramas (Branches)",
    desc: "Variables intermedias calculadas mediante fórmulas: ingresos = precio x volumen.",
  },
  {
    title: "Hojas (Leaves)",
    desc: "Variables de entrada que puedes modificar directamente: precio unitario, tasa de conversión, coste fijo.",
  },
];

const structures = [
  { name: "P&L Tree", desc: "Ingresos - Costes = Beneficio. La estructura más clásica para modelos financieros." },
  { name: "Unit Economics", desc: "CAC, LTV, churn rate, ARPU... Descompón tus métricas unitarias." },
  { name: "SaaS Metrics", desc: "MRR, ARR, expansión, contracción. El árbol típico de empresas de software." },
  { name: "E-commerce", desc: "Tráfico x conversión x ticket medio. Descompón tu funnel de ventas." },
];

export function ValueTreeContent() {
  return (
    <>
      {/* Hero */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#4ECDC4]/10 border border-[#4ECDC4]/20 text-[#2BA8A0] text-sm font-medium mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, ...springGentle }}
          >
            Modelización
          </motion.div>
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, ...springGentle }}
          >
            Value Tree:{" "}
            <span className="bg-gradient-to-r from-[#4ECDC4] to-[#2BA8A0] bg-clip-text text-transparent">
              descompón tu negocio en palancas
            </span>
          </motion.h1>
          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springGentle }}
          >
            Un value tree es la herramienta que conecta cada decisión operativa
            con el resultado financiero de tu empresa.
          </motion.p>
        </div>
      </div>

      {/* What is it */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">¿Qué es un value tree?</h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              Un value tree (árbol de valor) es una representación jerárquica de tu modelo de negocio.
              Parte de un resultado clave (la raíz) y lo descompone progresivamente en las
              variables que lo determinan.
            </p>
            <p className="text-slate-500 leading-relaxed">
              Cada nivel del árbol añade detalle: el beneficio se descompone en ingresos y costes,
              los ingresos en precio y volumen, el volumen en tráfico y conversión...
              hasta llegar a las palancas que puedes accionar directamente.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-[#4ECDC4]/5 rounded-3xl blur-3xl" />
            <div className="relative bg-slate-50 border border-slate-200 rounded-3xl p-8">
              <MiniTree />
            </div>
          </div>
        </div>
      </Section>

      {/* Anatomy */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Anatomía del árbol</h2>
          <div className="space-y-6">
            {anatomy.map((a, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-5 p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, ...springSnappy }}
              >
                <PillarBadge n={i + 1} />
                <div>
                  <h3 className="text-xl font-bold mb-1">{a.title}</h3>
                  <p className="text-slate-500 leading-relaxed">{a.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Classic structures */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Estructuras clásicas</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {structures.map((s, i) => (
              <motion.div
                key={i}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, ...springSnappy }}
              >
                <h3 className="text-lg font-bold mb-2 text-[#4ECDC4]">{s.name}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            Construye tu value tree{" "}
            <span className="text-[#4ECDC4]">en Ztris</span>
          </h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Ztris te permite crear árboles de valor visualmente con drag-and-drop,
            definir fórmulas entre nodos, y ver cómo cada cambio impacta el resultado final
            en tiempo real.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 rounded-2xl bg-[#4ECDC4] text-[#0B1120] font-semibold text-lg hover:bg-[#2BA8A0] hover:text-white transition-all shadow-xl shadow-[#4ECDC4]/25"
          >
            Crear mi value tree
          </Link>
        </div>
      </Section>
    </>
  );
}
