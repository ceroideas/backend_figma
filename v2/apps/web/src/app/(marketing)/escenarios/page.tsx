import type { Metadata } from "next";
import { EscenariosContent } from "./content";

export const metadata: Metadata = {
  title: "Análisis de escenarios: prepárate para cualquier futuro",
  description:
    "Aprende qué es el análisis de escenarios, los tipos que existen, y por qué no basta un solo plan. Genera variaciones de tu modelo financiero con Ztris.",
  alternates: { canonical: "/escenarios" },
  openGraph: {
    title: "Análisis de escenarios: prepárate para cualquier futuro",
    description:
      "Aprende qué es el análisis de escenarios, los tipos que existen, y por qué no basta un solo plan.",
  },
};

export default function Page() {
  return <EscenariosContent />;
}
