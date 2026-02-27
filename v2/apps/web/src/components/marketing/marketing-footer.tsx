import Link from "next/link";
import Image from "next/image";

const contentPages = [
  { href: "/value-tree", label: "Value Tree" },
  { href: "/simulacion-montecarlo", label: "Simulación de Monte Carlo" },
  { href: "/escenarios", label: "Análisis de escenarios" },
  { href: "/modelizacion-financiera", label: "Modelización financiera" },
  { href: "/distribuciones-estadisticas", label: "Distribuciones estadísticas" },
];

export function MarketingFooter() {
  return (
    <footer className="border-t border-neutral-300/50 py-16 px-6 bg-[#dcdee2]">
      <div className="max-w-6xl mx-auto">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Image
                src="/logo-ztris.png"
                alt="Ztris"
                width={80}
                height={27}
                className="h-6 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-neutral-500 leading-relaxed">
              Plataforma de modelización financiera con simulación de Monte Carlo.
            </p>
          </div>

          {/* Contenido */}
          <div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-4">Aprende</h4>
            <ul className="space-y-2">
              {contentPages.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Producto */}
          <div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-4">Producto</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/login" className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors">
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors">
                  Crear cuenta
                </Link>
              </li>
            </ul>
          </div>

          {/* Contacto */}
          <div>
            <h4 className="text-sm font-semibold text-neutral-900 mb-4">Contacto</h4>
            <ul className="space-y-2">
              <li>
                <a
                  href="https://www.anlak.es"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
                >
                  anlak.es
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@anlak.es"
                  className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
                >
                  hello@anlak.es
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/34691671368"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-neutral-300/50 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-neutral-400">
            &copy; {new Date().getFullYear()}, Anlak
          </span>
          <a href="https://www.anlak.es" target="_blank" rel="noopener noreferrer" className="text-xs text-neutral-400 hover:text-neutral-600 transition-colors">
            anlak.es
          </a>
        </div>
      </div>
    </footer>
  );
}
