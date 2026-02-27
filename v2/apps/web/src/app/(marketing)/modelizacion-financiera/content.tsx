"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { Section, PillarBadge, springSnappy, springGentle } from "@/components/marketing/section";

/* ─── Spreadsheet → Tree transition ─── */
function SpreadsheetToTree() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className="flex items-center justify-center gap-6">
      {/* Spreadsheet */}
      <motion.div
        className="p-4 rounded-xl bg-white border border-slate-200"
        initial={{ opacity: 0, x: -20 }}
        animate={inView ? { opacity: 0.5, x: 0 } : {}}
        transition={{ ...springSnappy }}
      >
        <div className="space-y-1.5">
          {[1, 2, 3, 4].map(r => (
            <div key={r} className="flex gap-1">
              {[1, 2, 3].map(c => (
                <div key={c} className="w-14 h-5 rounded bg-slate-100 text-[8px] font-mono text-slate-400 flex items-center justify-center">
                  {r === 1 ? ["A", "B", "C"][c - 1] : "..."}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="text-[9px] text-slate-600 mt-2 text-center">Excel</p>
      </motion.div>

      {/* Arrow */}
      <motion.div
        className="text-[#4ECDC4]"
        initial={{ opacity: 0, scale: 0 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ delay: 0.3, ...springSnappy }}
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </motion.div>

      {/* Tree */}
      <motion.div
        className="p-4 rounded-xl bg-[#4ECDC4]/10 border border-[#4ECDC4]/20"
        initial={{ opacity: 0, x: 20 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{ delay: 0.4, ...springSnappy }}
      >
        <div className="flex flex-col items-center gap-2">
          <div className="w-16 h-5 rounded bg-[#4ECDC4]/20 text-[8px] text-[#2BA8A0] flex items-center justify-center font-semibold">EBITDA</div>
          <div className="flex gap-2">
            <div className="w-12 h-4 rounded bg-emerald-50 text-[7px] text-emerald-600 flex items-center justify-center">Rev</div>
            <div className="w-12 h-4 rounded bg-rose-50 text-[7px] text-rose-600 flex items-center justify-center">Cost</div>
          </div>
          <div className="flex gap-1">
            {["P", "V", "F", "Var"].map(l => (
              <div key={l} className="w-8 h-3.5 rounded bg-slate-100 text-[6px] text-slate-400 flex items-center justify-center">{l}</div>
            ))}
          </div>
        </div>
        <p className="text-[9px] text-[#2BA8A0] mt-2 text-center">Gemelo digital</p>
      </motion.div>
    </div>
  );
}

const excelProblems = [
  {
    title: "Opacidad de fórmulas",
    desc: "Las referencias circulares, las fórmulas anidadas y las hojas interconectadas hacen que nadie más pueda auditar tu modelo.",
  },
  {
    title: "Un solo escenario",
    desc: "Cada hoja de cálculo representa una única foto del mundo. Comparar escenarios requiere duplicar archivos.",
  },
  {
    title: "Sin incertidumbre",
    desc: "Excel calcula un resultado determinista. No hay forma nativa de cuantificar el rango de incertidumbre.",
  },
  {
    title: "Errores silenciosos",
    desc: "Un error en una celda se propaga sin alarmas. Estudios muestran que el 88% de hojas de cálculo contienen errores.",
  },
];

const patterns = [
  { name: "Three-Statement Model", desc: "P&L + Balance + Cash Flow conectados para una visión financiera completa." },
  { name: "DCF (Flujo de caja descontado)", desc: "Proyecta flujos futuros y descuéntalos a valor presente para valorar activos." },
  { name: "LBO Model", desc: "Modela apalancamiento, deuda y retorno para operaciones de compra apalancada." },
  { name: "Budget vs Actual", desc: "Compara tu presupuesto planificado con los resultados reales período a período." },
];

export function ModelizacionContent() {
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
            Modelización financiera:{" "}
            <span className="bg-gradient-to-r from-[#4ECDC4] to-[#2BA8A0] bg-clip-text text-transparent">
              del Excel al gemelo digital
            </span>
          </motion.h1>
          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springGentle }}
          >
            La modelización financiera evoluciona: de hojas de cálculo estáticas
            a gemelos digitales interactivos que simulan tu negocio.
          </motion.p>
        </div>
      </div>

      {/* What is it */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">¿Qué es la modelización financiera?</h2>
          <div className="text-slate-500 leading-relaxed space-y-4">
            <p>
              La modelización financiera es el proceso de crear una representación matemática
              de la actividad financiera de una empresa. Un buen modelo financiero captura
              las relaciones entre variables, proyecta resultados futuros, y permite
              analizar el impacto de diferentes decisiones.
            </p>
            <p>
              Tradicionalmente se hace en Excel, pero las limitaciones de las hojas de cálculo
              impulsan la adopción de herramientas especializadas que añaden simulación,
              colaboración y trazabilidad.
            </p>
          </div>
        </div>
      </Section>

      {/* Excel problems */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Problemas del Excel</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {excelProblems.map((p, i) => (
              <motion.div
                key={i}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, ...springSnappy }}
              >
                <h3 className="text-lg font-bold mb-2 text-rose-500">{p.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Digital twin approach */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">El enfoque gemelo digital</h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              Un gemelo digital financiero es un modelo interactivo que replica la estructura
              de tu negocio. En lugar de celdas y fórmulas opacas, ves un árbol de valor
              donde cada nodo es una variable con significado de negocio.
            </p>
            <p className="text-slate-500 leading-relaxed">
              Puedes generar múltiples escenarios, asignar distribuciones de probabilidad,
              ejecutar simulaciones de Monte Carlo, y descomponer variaciones en sus causas
              &mdash; todo sin salir de la misma herramienta.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-[#4ECDC4]/5 rounded-3xl blur-3xl" />
            <div className="relative bg-slate-50 border border-slate-200 rounded-3xl p-8">
              <SpreadsheetToTree />
            </div>
          </div>
        </div>
      </Section>

      {/* Common patterns */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Patrones comunes de modelización</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {patterns.map((p, i) => (
              <motion.div
                key={i}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, ...springSnappy }}
              >
                <h3 className="text-lg font-bold mb-2 text-[#4ECDC4]">{p.name}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            Tu gemelo digital{" "}
            <span className="text-[#4ECDC4]">en Ztris</span>
          </h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Abandona la hoja de cálculo. Con Ztris creas modelos financieros visuales,
            simulables y explicables en minutos.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 rounded-2xl bg-[#4ECDC4] text-[#0B1120] font-semibold text-lg hover:bg-[#2BA8A0] hover:text-white transition-all shadow-xl shadow-[#4ECDC4]/25"
          >
            Crear mi modelo
          </Link>
        </div>
      </Section>
    </>
  );
}
