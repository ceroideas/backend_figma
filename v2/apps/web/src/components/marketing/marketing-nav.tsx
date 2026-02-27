"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { springSnappy } from "./section";

const contentLinks = [
  { href: "/value-tree", label: "Value Tree" },
  { href: "/simulacion-montecarlo", label: "Monte Carlo" },
  { href: "/escenarios", label: "Escenarios" },
  { href: "/modelizacion-financiera", label: "Modelización" },
  { href: "/distribuciones-estadisticas", label: "Distribuciones" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ delay: 0.2, ...springSnappy }}
    >
      <div
        className={`mx-auto max-w-6xl flex items-center justify-between px-6 py-4 transition-all duration-300 ${
          scrolled
            ? "mt-3 mx-6 rounded-2xl bg-white/70 backdrop-blur-xl border border-neutral-200/60 shadow-lg"
            : ""
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo-ztris.png"
            alt="Ztris"
            width={100}
            height={34}
            className="h-8 w-auto object-contain"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6 text-sm text-neutral-500">
          {contentLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-neutral-900 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm text-neutral-600 hover:text-neutral-900 transition-colors hidden sm:block"
          >
            Entrar
          </Link>
          <Link
            href="/register"
            className="text-sm font-semibold px-5 py-2.5 rounded-xl bg-neutral-900 text-white hover:bg-neutral-800 transition-colors shadow-lg shadow-neutral-900/10"
          >
            Empezar gratis
          </Link>

          {/* Mobile hamburger */}
          <button
            className="lg:hidden ml-2 p-2 text-neutral-500 hover:text-neutral-900"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <motion.div
          className="lg:hidden mx-6 mt-2 rounded-2xl bg-white/80 backdrop-blur-xl border border-neutral-200/60 p-4 shadow-lg"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {contentLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="block py-2 px-3 text-sm text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </motion.div>
      )}
    </motion.header>
  );
}
