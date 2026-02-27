import type { Metadata } from "next";
import { ModelizacionContent } from "./content";

export const metadata: Metadata = {
  title: "Modelización financiera: del Excel al gemelo digital",
  description:
    "Descubre qué es la modelización financiera, los problemas del Excel tradicional, y cómo un gemelo digital transforma tu planificación estratégica.",
  alternates: { canonical: "/modelizacion-financiera" },
  openGraph: {
    title: "Modelización financiera: del Excel al gemelo digital",
    description:
      "Descubre qué es la modelización financiera, los problemas del Excel tradicional, y cómo un gemelo digital transforma tu planificación estratégica.",
  },
};

export default function Page() {
  return <ModelizacionContent />;
}
