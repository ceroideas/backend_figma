import type { Metadata } from "next";
import { SimulacionMonteCarloContent } from "./content";

export const metadata: Metadata = {
  title: "Simulación de Monte Carlo: qué es y cómo usarla",
  description:
    "Aprende qué es la simulación de Monte Carlo, cómo funciona paso a paso, y cómo aplicarla a tus modelos financieros con Ztris.",
  alternates: { canonical: "/simulacion-montecarlo" },
  openGraph: {
    title: "Simulación de Monte Carlo: qué es y cómo usarla",
    description:
      "Aprende qué es la simulación de Monte Carlo, cómo funciona paso a paso, y cómo aplicarla a tus modelos financieros con Ztris.",
  },
};

export default function Page() {
  return <SimulacionMonteCarloContent />;
}
