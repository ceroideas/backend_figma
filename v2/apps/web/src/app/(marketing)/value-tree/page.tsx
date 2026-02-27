import type { Metadata } from "next";
import { ValueTreeContent } from "./content";

export const metadata: Metadata = {
  title: "Value Tree: descompón tu negocio en palancas",
  description:
    "Descubre qué es un value tree (árbol de valor), cómo estructurar tu modelo de negocio jerárquicamente y qué palancas mueven tus resultados.",
  alternates: { canonical: "/value-tree" },
  openGraph: {
    title: "Value Tree: descompón tu negocio en palancas",
    description:
      "Descubre qué es un value tree (árbol de valor), cómo estructurar tu modelo de negocio jerárquicamente y qué palancas mueven tus resultados.",
  },
};

export default function Page() {
  return <ValueTreeContent />;
}
