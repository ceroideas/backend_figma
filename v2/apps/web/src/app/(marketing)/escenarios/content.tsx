"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { Section, springSnappy, springGentle } from "@/components/marketing/section";

/* ─── Branching paths diagram ─── */
function BranchingPaths() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.4 });

  const paths = [
    { label: "Pesimista", value: "-15%", color: "text-rose-600 border-rose-300 bg-rose-50" },
    { label: "Conservador", value: "-5%", color: "text-amber-600 border-amber-300 bg-amber-50" },
    { label: "Base", value: "0%", color: "text-slate-700 border-slate-300 bg-slate-50" },
    { label: "Optimista", value: "+12%", color: "text-emerald-600 border-emerald-300 bg-emerald-50" },
    { label: "Agresivo", value: "+25%", color: "text-[#2BA8A0] border-[#A8E6E0] bg-[#4ECDC4]/5" },
  ];

  return (
    <div ref={ref} className="flex flex-col items-center gap-4">
      <motion.div
        className="w-1 bg-gradient-to-b from-[#4ECDC4]/60 to-transparent rounded-full"
        initial={{ height: 0 }}
        animate={inView ? { height: 48 } : {}}
        transition={{ duration: 0.4 }}
      />
      <div className="grid grid-cols-5 gap-2 w-full max-w-[520px]">
        {paths.map((p, i) => (
          <motion.div
            key={p.label}
            className={`px-2 py-3 rounded-xl border ${p.color} text-center`}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={inView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.2 + i * 0.08, ...springSnappy }}
          >
            <div className="text-[10px] font-semibold">{p.label}</div>
            <div className="text-base font-mono font-bold mt-1">{p.value}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

const scenarioTypes = [
  {
    title: "Escenarios deterministas",
    desc: "Cambias manualmente una o varias variables y observas el resultado. Ideal para responder preguntas tipo '¿qué pasa si...?'.",
  },
  {
    title: "Análisis de sensibilidad",
    desc: "Varías una variable dentro de un rango mientras mantienes las demás fijas. Descubres qué palancas tienen más impacto.",
  },
  {
    title: "Escenarios estocásticos",
    desc: "Asignas distribuciones de probabilidad y ejecutas simulaciones de Monte Carlo. Cuantificas la incertidumbre del modelo completo.",
  },
];

const reasons = [
  "Tu modelo depende de variables que no controlas: precios de mercado, tipos de cambio, demanda.",
  "Los escenarios revelan asimetrías: a veces el riesgo bajista es mucho mayor que la oportunidad alcista.",
  "Comunicar un rango de resultados genera más confianza que un único número.",
  "Te obliga a pensar en planes de contingencia antes de que los necesites.",
];

export function EscenariosContent() {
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
            Escenarios
          </motion.div>
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, ...springGentle }}
          >
            Análisis de escenarios:{" "}
            <span className="bg-gradient-to-r from-[#4ECDC4] to-[#2BA8A0] bg-clip-text text-transparent">
              prepárate para cualquier futuro
            </span>
          </motion.h1>
          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springGentle }}
          >
            Un solo plan no es un plan. Aprende a generar variaciones de tu modelo
            para tomar decisiones con más información y menos incertidumbre.
          </motion.p>
        </div>
      </div>

      {/* What is it */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">¿Qué es el análisis de escenarios?</h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              El análisis de escenarios es una técnica de planificación estratégica que consiste
              en generar múltiples versiones de tu modelo, cada una con supuestos diferentes,
              para entender cómo cambiarían los resultados.
            </p>
            <p className="text-slate-500 leading-relaxed">
              No se trata de predecir el futuro, sino de prepararte para varios futuros posibles
              y tener un plan para cada uno.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-[#4ECDC4]/5 rounded-3xl blur-3xl" />
            <div className="relative bg-slate-50 border border-slate-200 rounded-3xl p-8">
              <BranchingPaths />
            </div>
          </div>
        </div>
      </Section>

      {/* Types */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Tipos de escenarios</h2>
          <div className="space-y-6">
            {scenarioTypes.map((t, i) => (
              <motion.div
                key={i}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, ...springSnappy }}
              >
                <h3 className="text-xl font-bold mb-2">{t.title}</h3>
                <p className="text-slate-500 leading-relaxed">{t.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Why not just one plan */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">¿Por qué no basta un solo plan?</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {reasons.map((r, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-3 p-5 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, ...springSnappy }}
              >
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#4ECDC4] shrink-0" />
                <p className="text-slate-500 text-sm leading-relaxed">{r}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            Genera escenarios{" "}
            <span className="text-[#4ECDC4]">en Ztris</span>
          </h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Crea escenarios ilimitados, compara resultados año a año, y combina el análisis
            determinista con simulaciones de Monte Carlo para cubrir todos los ángulos.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 rounded-2xl bg-[#4ECDC4] text-[#0B1120] font-semibold text-lg hover:bg-[#2BA8A0] hover:text-white transition-all shadow-xl shadow-[#4ECDC4]/25"
          >
            Explorar escenarios
          </Link>
        </div>
      </Section>
    </>
  );
}
