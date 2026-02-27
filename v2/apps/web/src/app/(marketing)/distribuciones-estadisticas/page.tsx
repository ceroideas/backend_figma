import type { Metadata } from "next";
import { DistribucionesContent } from "./content";

export const metadata: Metadata = {
  title: "Distribuciones estadísticas: guía para modelar incertidumbre",
  description:
    "Guía completa de las 11 distribuciones estadísticas más usadas en modelización financiera. Aprende cuándo usar cada una y cómo aplicarlas en Ztris.",
  alternates: { canonical: "/distribuciones-estadisticas" },
  openGraph: {
    title: "Distribuciones estadísticas: guía para modelar incertidumbre",
    description:
      "Guía completa de las 11 distribuciones estadísticas más usadas en modelización financiera.",
  },
};

export default function Page() {
  return <DistribucionesContent />;
}
