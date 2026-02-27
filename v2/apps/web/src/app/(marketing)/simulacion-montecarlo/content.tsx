"use client";

import { useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { Section, PillarBadge, springSnappy, springGentle } from "@/components/marketing/section";

/* ─── Animated histogram ─── */
function HistogramViz() {
  const ref = useRef<HTMLCanvasElement>(null);
  const inView = useInView(ref as React.RefObject<Element>, { once: true, amount: 0.4 });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 480, H = 240;
    canvas.width = W * 2;
    canvas.height = H * 2;
    ctx.scale(2, 2);

    const samples: number[] = [];
    for (let i = 0; i < 3000; i++) {
      const u1 = Math.random(), u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      samples.push(z * 55 + W / 2);
    }

    const bins = 60;
    const binW = W / bins;
    const counts = new Array(bins).fill(0);
    for (const s of samples) {
      const b = Math.floor(s / binW);
      if (b >= 0 && b < bins) counts[b]++;
    }
    const maxCount = Math.max(...counts);

    let frame = 0;
    const maxFrames = 50;

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      const progress = Math.min(frame / maxFrames, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      for (let i = 0; i < bins; i++) {
        const h = (counts[i] / maxCount) * (H - 30) * eased;
        const x = i * binW;
        const intensity = counts[i] / maxCount;
        ctx.fillStyle = `rgba(78, 205, 196, ${0.2 + intensity * 0.6})`;
        ctx.beginPath();
        ctx.roundRect(x + 0.5, H - h, binW - 1, h, [2, 2, 0, 0]);
        ctx.fill();
      }

      if (progress > 0.6) {
        const a = (progress - 0.6) * 2.5;
        ctx.strokeStyle = `rgba(248,113,113,${a * 0.6})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        [W * 0.33, W * 0.67].forEach(x => {
          ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, H); ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(52,211,153,${a * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H); ctx.stroke();
      }

      frame++;
      if (frame <= maxFrames + 15) requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }, [inView]);

  return <canvas ref={ref} className="w-full max-w-[480px] h-[240px] rounded-2xl" />;
}

const steps = [
  {
    title: "Define tus variables",
    desc: "Identifica las variables de tu modelo que tienen incertidumbre: precio, volumen, costes, etc.",
  },
  {
    title: "Asigna distribuciones",
    desc: "Cada variable recibe una distribución de probabilidad (normal, triangular, uniforme...) que refleja su rango de valores posibles.",
  },
  {
    title: "Ejecuta miles de iteraciones",
    desc: "El motor genera valores aleatorios según cada distribución y calcula el resultado del modelo en cada iteración.",
  },
  {
    title: "Analiza los resultados",
    desc: "Obtén el histograma de resultados, percentiles (P10, P50, P90), y entiende el rango de incertidumbre de tu modelo.",
  },
];

export function SimulacionMonteCarloContent() {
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
            Simulación
          </motion.div>
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, ...springGentle }}
          >
            Simulación de Monte Carlo:{" "}
            <span className="bg-gradient-to-r from-[#4ECDC4] to-[#2BA8A0] bg-clip-text text-transparent">
              qué es y cómo usarla
            </span>
          </motion.h1>
          <motion.p
            className="text-lg text-slate-500 max-w-2xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, ...springGentle }}
          >
            La técnica estadística que permite cuantificar la incertidumbre de tus modelos financieros
            ejecutando miles de escenarios posibles.
          </motion.p>
        </div>
      </div>

      {/* What is it */}
      <Section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">¿Qué es la simulación de Monte Carlo?</h2>
          <div className="prose prose-lg max-w-none text-slate-500 space-y-4">
            <p>
              La simulación de Monte Carlo es un método computacional que utiliza muestreo aleatorio
              repetido para obtener resultados numéricos. En lugar de calcular un solo resultado
              determinista, genera miles de escenarios posibles basados en las distribuciones de
              probabilidad de tus variables de entrada.
            </p>
            <p>
              Inventada durante el Proyecto Manhattan en los años 40, hoy se usa en finanzas,
              ingeniería, ciencia y cualquier campo donde la incertidumbre sea un factor clave
              en la toma de decisiones.
            </p>
          </div>
        </div>
      </Section>

      {/* How it works — 4 steps */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Cómo funciona: 4 pasos</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            {steps.map((s, i) => (
              <motion.div
                key={i}
                className="relative p-6 rounded-2xl bg-slate-50 border border-slate-200"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, ...springSnappy }}
              >
                <PillarBadge n={i + 1} />
                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Example visual */}
      <Section className="py-20 px-6">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold mb-6">Ejemplo práctico</h2>
            <p className="text-slate-500 leading-relaxed mb-4">
              Imagina que tu empresa tiene un modelo con 5 variables inciertas. En lugar de
              usar un solo escenario &ldquo;base&rdquo;, la simulación de Monte Carlo genera 10,000
              combinaciones diferentes de esas variables.
            </p>
            <p className="text-slate-500 leading-relaxed">
              El resultado es un histograma que te muestra no solo el valor más probable,
              sino la probabilidad de cada rango de resultados. Sabrás que hay un 80% de
              probabilidad de que tu beneficio esté entre €1.8M y €3.2M.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-[#4ECDC4]/5 rounded-3xl blur-3xl" />
            <div className="relative bg-slate-50 border border-slate-200 rounded-3xl p-8 flex items-center justify-center">
              <HistogramViz />
            </div>
          </div>
        </div>
      </Section>

      {/* In Ztris CTA */}
      <Section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">
            Simulación de Monte Carlo{" "}
            <span className="text-[#4ECDC4]">en Ztris</span>
          </h2>
          <p className="text-lg text-slate-500 mb-10 leading-relaxed">
            Ztris integra la simulación de Monte Carlo directamente en tu modelo financiero.
            Asigna distribuciones con un clic, ejecuta miles de iteraciones en segundos,
            y visualiza resultados con histogramas interactivos y tablas de percentiles.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 rounded-2xl bg-[#4ECDC4] text-[#0B1120] font-semibold text-lg hover:bg-[#2BA8A0] hover:text-white transition-all shadow-xl shadow-[#4ECDC4]/25"
          >
            Probar simulación gratis
          </Link>
        </div>
      </Section>
    </>
  );
}
