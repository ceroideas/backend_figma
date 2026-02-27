"use client";

import { useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { Section, springSnappy, springGentle } from "@/components/marketing/section";

/* ─── Mini SVG distribution curve ─── */
function DistCurve({ path, color }: { path: string; color: string }) {
  return (
    <svg viewBox="0 0 100 40" className="w-full h-10" preserveAspectRatio="none">
      <path d={path} fill={color} opacity="0.3" />
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

const distributions = [
  {
    name: "Normal",
    aka: "Gaussiana",
    use: "Variables simétricas con media conocida: ingresos, márgenes estables.",
    path: "M0,40 Q10,40 20,35 Q30,20 40,5 Q50,-2 60,5 Q70,20 80,35 Q90,40 100,40 Z",
    color: "#4ECDC4",
  },
  {
    name: "Triangular",
    aka: "Mín-Moda-Máx",
    use: "Cuando solo conoces tres puntos: mínimo, más probable, máximo.",
    path: "M0,40 L50,2 L100,40 Z",
    color: "#2BA8A0",
  },
  {
    name: "Uniforme",
    aka: "Rectangular",
    use: "Todos los valores igual de probables en un rango. Máxima incertidumbre.",
    path: "M10,40 L10,8 L90,8 L90,40 Z",
    color: "#A8E6E0",
  },
  {
    name: "PERT",
    aka: "Beta-PERT",
    use: "Como triangular pero con más peso en la moda. Ideal para estimaciones de expertos.",
    path: "M0,40 Q15,38 25,30 Q35,10 50,4 Q65,10 75,30 Q85,38 100,40 Z",
    color: "#4ECDC4",
  },
  {
    name: "Lognormal",
    aka: "Log-normal",
    use: "Variables estrictamente positivas con cola derecha: precios, tamaños de transacción.",
    path: "M0,40 Q5,40 10,38 Q15,15 25,3 Q35,8 50,20 Q70,32 90,38 Q95,39 100,40 Z",
    color: "#2BA8A0",
  },
  {
    name: "Exponencial",
    aka: "Memoryless",
    use: "Tiempo entre eventos: llamadas de clientes, fallos de equipo.",
    path: "M0,2 Q5,10 15,25 Q30,35 50,38 Q70,39 100,40 Z",
    color: "#A8E6E0",
  },
  {
    name: "Poisson",
    aka: "Conteo de eventos",
    use: "Número de eventos en un periodo: pedidos por hora, defectos por lote.",
    path: "M0,40 L10,40 L10,30 L20,30 L20,15 L30,15 L30,5 L40,5 L40,12 L50,12 L50,25 L60,25 L60,33 L70,33 L70,38 L80,38 L80,40 L100,40 Z",
    color: "#4ECDC4",
  },
  {
    name: "Binomial",
    aka: "Éxitos/fracasos",
    use: "Número de éxitos en n ensayos: conversiones de leads, aprobaciones.",
    path: "M0,40 L15,40 L15,35 L25,35 L25,22 L35,22 L35,8 L45,8 L45,5 L55,5 L55,10 L65,10 L65,28 L75,28 L75,37 L85,37 L85,40 L100,40 Z",
    color: "#2BA8A0",
  },
  {
    name: "Beta",
    aka: "Flexible [0,1]",
    use: "Proporciones y probabilidades: tasas de conversión, cuotas de mercado.",
    path: "M0,40 Q5,35 10,25 Q20,5 35,2 Q50,3 65,2 Q80,5 90,25 Q95,35 100,40 Z",
    color: "#A8E6E0",
  },
  {
    name: "Weibull",
    aka: "Fiabilidad",
    use: "Tiempo hasta fallo con tasa variable: vida útil de productos, garantías.",
    path: "M0,40 Q5,38 10,30 Q15,10 25,3 Q35,6 50,18 Q70,30 90,37 Q95,39 100,40 Z",
    color: "#4ECDC4",
  },
  {
    name: "Geométrica",
    aka: "Primer éxito",
    use: "Intentos hasta el primer éxito: llamadas hasta cerrar una venta.",
    path: "M0,2 Q5,8 10,18 Q20,30 30,35 Q50,38 70,39 Q90,40 100,40 Z",
    color: "#2BA8A0",
  },
];

const decisionTree = [
  { q: "¿Conoces solo mínimo, moda y máximo?", a: "Triangular o PERT" },
  { q: "¿La variable es simétrica con media conocida?", a: "Normal" },
  { q: "¿La variable es estrictamente positiva y sesgada?", a: "Lognormal" },
  { q: "¿Todos los valores igual de probables?", a: "Uniforme" },
  { q: "¿Estás modelando una proporción (0-100%)?", a: "Beta" },
  { q: "¿Cuentas eventos en un periodo?", a: "Poisson" },
];

export function DistribucionesContent() {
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
            Estadística
          </motion.div>
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, ...springGentle }}
          >
            Distribuciones estadísticas:{" "}
            <span className="bg-gradient-to-r from-[#4ECDC4] to-[#2BA8A0] bg-clip-text text-transparent">
              guía para modelar incertidumbre
            </span>
          </motion.h1>
          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springGentle }}
          >
            Las 11 distribuciones que necesitas conocer para asignar probabilidades
            a tus variables financieras.
          </motion.p>
        </div>
      </div>

      {/* Why distributions */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">¿Para qué sirven las distribuciones?</h2>
          <div className="text-slate-500 leading-relaxed space-y-4">
            <p>
              En un modelo financiero determinista, cada variable tiene un solo valor.
              Pero en la realidad, los valores fluctúan: el precio puede variar ±10%,
              la demanda puede subir o bajar, los costes pueden dispararse.
            </p>
            <p>
              Las distribuciones de probabilidad capturan esa variabilidad. En lugar de
              decir &ldquo;el precio es 50€&rdquo;, dices &ldquo;el precio sigue una distribución
              normal con media 50€ y desviación estándar 5€&rdquo;. Así, cuando ejecutas
              una simulación de Monte Carlo, generas miles de escenarios realistas.
            </p>
          </div>
        </div>
      </Section>

      {/* Distribution grid */}
      <Section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Las 11 distribuciones</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {distributions.map((d, i) => (
              <motion.div
                key={d.name}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, ...springSnappy }}
              >
                <DistCurve path={d.path} color={d.color} />
                <h3 className="text-base font-bold mt-3 mb-0.5">{d.name}</h3>
                <span className="text-[11px] text-slate-500 mb-2">{d.aka}</span>
                <p className="text-slate-500 text-sm leading-relaxed flex-1">{d.use}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Decision tree */}
      <Section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-10 text-center">¿Cuál elegir?</h2>
          <div className="space-y-4">
            {decisionTree.map((d, i) => (
              <motion.div
                key={i}
                className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, ...springSnappy }}
              >
                <span className="text-slate-500 text-sm flex-1">{d.q}</span>
                <span className="text-[#4ECDC4] font-semibold text-sm whitespace-nowrap">{d.a}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            Asigna distribuciones{" "}
            <span className="text-[#4ECDC4]">en Ztris</span>
          </h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Ztris soporta las 11 distribuciones descritas. Asígnalas a cualquier variable
            de tu modelo con un clic y ejecuta simulaciones de Monte Carlo al instante.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 rounded-2xl bg-[#4ECDC4] text-[#0B1120] font-semibold text-lg hover:bg-[#2BA8A0] hover:text-white transition-all shadow-xl shadow-[#4ECDC4]/25"
          >
            Probar distribuciones
          </Link>
        </div>
      </Section>
    </>
  );
}
