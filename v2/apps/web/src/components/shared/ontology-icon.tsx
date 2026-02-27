"use client";

import { useState, useRef, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Factory,
  Users,
  Wallet,
  BarChart3,
  PieChart,
  Target,
  Briefcase,
  Building2,
  Zap,
  Shield,
  Globe,
  Cpu,
  Leaf,
  type LucideIcon,
} from "lucide-react";

/* ── Icon catalog ─────────────────────────────────────────────── */

export interface OntologyIconDef {
  id: string;
  icon: LucideIcon;
  label: string;
}

export const ONTOLOGY_ICON_CATALOG: OntologyIconDef[] = [
  { id: "dollar", icon: DollarSign, label: "Revenue" },
  { id: "trending", icon: TrendingUp, label: "Growth" },
  { id: "cart", icon: ShoppingCart, label: "Sales" },
  { id: "factory", icon: Factory, label: "Operations" },
  { id: "users", icon: Users, label: "People" },
  { id: "wallet", icon: Wallet, label: "Costs" },
  { id: "chart", icon: BarChart3, label: "Analytics" },
  { id: "pie", icon: PieChart, label: "Distribution" },
  { id: "target", icon: Target, label: "Goals" },
  { id: "briefcase", icon: Briefcase, label: "Business" },
  { id: "building", icon: Building2, label: "Assets" },
  { id: "zap", icon: Zap, label: "Energy" },
  { id: "shield", icon: Shield, label: "Risk" },
  { id: "globe", icon: Globe, label: "Market" },
  { id: "cpu", icon: Cpu, label: "Tech" },
  { id: "leaf", icon: Leaf, label: "ESG" },
];

const ICON_MAP = new Map(ONTOLOGY_ICON_CATALOG.map((i) => [i.id, i]));

/* ── Auto-guess icon from name ────────────────────────────────── */

export function guessIconId(name: string): string {
  const n = name.toLowerCase();
  if (n.includes("revenue") || n.includes("income") || n.includes("earn")) return "dollar";
  if (n.includes("growth") || n.includes("trend")) return "trending";
  if (n.includes("sales") || n.includes("customer") || n.includes("acquisition")) return "cart";
  if (n.includes("operat") || n.includes("production") || n.includes("manufactur")) return "factory";
  if (n.includes("people") || n.includes("hr") || n.includes("team") || n.includes("staff") || n.includes("labor")) return "users";
  if (n.includes("cost") || n.includes("expense") || n.includes("capex") || n.includes("opex")) return "wallet";
  if (n.includes("profit") || n.includes("margin") || n.includes("ebitda") || n.includes("bottom")) return "chart";
  if (n.includes("market") || n.includes("share") || n.includes("segment")) return "pie";
  if (n.includes("target") || n.includes("goal") || n.includes("kpi")) return "target";
  if (n.includes("invest") || n.includes("capital") || n.includes("fund")) return "briefcase";
  if (n.includes("asset") || n.includes("property") || n.includes("real estate") || n.includes("infra")) return "building";
  if (n.includes("energy") || n.includes("power") || n.includes("electric")) return "zap";
  if (n.includes("risk") || n.includes("compliance") || n.includes("insurance")) return "shield";
  if (n.includes("global") || n.includes("international") || n.includes("export")) return "globe";
  if (n.includes("tech") || n.includes("software") || n.includes("digital") || n.includes("it")) return "cpu";
  if (n.includes("sustain") || n.includes("esg") || n.includes("green") || n.includes("environ")) return "leaf";
  return "chart";
}

export function resolveIconId(storedIcon: string | null | undefined, name: string): string {
  if (storedIcon && ICON_MAP.has(storedIcon)) return storedIcon;
  return guessIconId(name);
}

/* ── Reusable display component ───────────────────────────────── */

interface OntologyIconProps {
  /** Stored icon ID (from behavior field). Falls back to name-based guess. */
  iconId?: string | null;
  /** Ontology name (used for auto-guess fallback) */
  name: string;
  /** Ontology color */
  color: string;
  /** Icon size in px (default 12) */
  size?: number;
  /** Active/selected state — adds glow */
  active?: boolean;
}

export function OntologyIcon({ iconId, name, color, size = 12, active = false }: OntologyIconProps) {
  const resolved = resolveIconId(iconId, name);
  const match = ICON_MAP.get(resolved) ?? ONTOLOGY_ICON_CATALOG[6];
  const IconComponent = match.icon;

  return (
    <div
      className="flex items-center justify-center rounded-lg"
      style={{
        width: size + 10,
        height: size + 10,
        background: active
          ? `linear-gradient(135deg, ${color}18, ${color}08)`
          : `${color}0a`,
        border: `1px solid ${active ? `${color}30` : `${color}15`}`,
        transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <IconComponent
        style={{
          width: size,
          height: size,
          color,
          opacity: active ? 1 : 0.7,
          filter: active ? `drop-shadow(0 0 3px ${color}40)` : "none",
          transition: "all 0.2s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </div>
  );
}

/* ── Mini icon (for collapsed previews, badges, etc.) ─────────── */

interface OntologyIconMiniProps {
  iconId?: string | null;
  name: string;
  color: string;
  size?: number;
}

export function OntologyIconMini({ iconId, name, color, size = 8 }: OntologyIconMiniProps) {
  const resolved = resolveIconId(iconId, name);
  const match = ICON_MAP.get(resolved) ?? ONTOLOGY_ICON_CATALOG[6];
  const Ic = match.icon;

  return (
    <div
      className="flex items-center justify-center rounded-md border border-white"
      style={{
        width: size + 8,
        height: size + 8,
        backgroundColor: `${color}18`,
      }}
    >
      <Ic style={{ width: size, height: size, color }} />
    </div>
  );
}

/* ── Icon picker popover ──────────────────────────────────────── */

interface OntologyIconPickerProps {
  /** Currently selected icon ID */
  value: string;
  /** Ontology color (used for rendering) */
  color: string;
  /** Called when user picks a new icon */
  onChange: (iconId: string) => void;
  /** Size of the trigger icon (default 14) */
  size?: number;
}

export function OntologyIconPicker({ value, color, onChange, size = 14 }: OntologyIconPickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const currentDef = ICON_MAP.get(value) ?? ONTOLOGY_ICON_CATALOG[6];
  const CurrentIcon = currentDef.icon;

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center justify-center rounded-lg transition-all duration-200"
        style={{
          width: size + 12,
          height: size + 12,
          background: `${color}0c`,
          border: `1.5px solid ${color}25`,
        }}
        title="Choose icon"
      >
        <CurrentIcon style={{ width: size, height: size, color }} />
      </button>

      {/* Popover grid */}
      {open && (
        <div
          className="absolute z-50 mt-1.5"
          style={{
            left: "50%",
            transform: "translateX(-50%)",
            width: 200,
            padding: 8,
            background: "rgba(255,255,255,0.97)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(229,229,229,0.5)",
            borderRadius: 14,
            boxShadow: "0 8px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          {/* Label */}
          <div
            style={{
              fontSize: 9,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase" as const,
              color: "#a3a3a3",
              padding: "2px 6px 6px",
            }}
          >
            Select icon
          </div>

          {/* Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 4,
            }}
          >
            {ONTOLOGY_ICON_CATALOG.map((def) => {
              const isSelected = def.id === value;
              const Ic = def.icon;
              return (
                <button
                  key={def.id}
                  type="button"
                  onClick={() => {
                    onChange(def.id);
                    setOpen(false);
                  }}
                  title={def.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    padding: "6px 2px",
                    borderRadius: 10,
                    border: isSelected ? `1.5px solid ${color}40` : "1.5px solid transparent",
                    background: isSelected ? `${color}0c` : "transparent",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "#f5f5f5";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  <Ic
                    style={{
                      width: 16,
                      height: 16,
                      color: isSelected ? color : "#737373",
                      transition: "color 0.15s ease",
                    }}
                  />
                  <span
                    style={{
                      fontSize: 8,
                      fontWeight: 600,
                      color: isSelected ? color : "#a3a3a3",
                      lineHeight: 1,
                    }}
                  >
                    {def.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
