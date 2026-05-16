import { Link } from "wouter";
import { MouseGlow } from "../components/effects/MouseGlow";
import { TIER_COLORS } from "../lib/constants";

const RULES = [
  {
    icon: "📊",
    title: "REGLAS-DE-RANKING",
    items: [
      "El sistema de ranking está basado en habilidad, constancia y combates oficiales supervisados.",
    ],
  },
  {
    icon: "⚔️",
    title: "MATCHES-OFICIALES",
    items: [
      "Solo se aceptan resultados donde el staff esté involucrado o haya validación oficial.",
      "No cuentan combates sin aprobación o supervisión del sistema.",
      "Ambos jugadores deben aceptar el duelo antes de iniciar.",
    ],
  },
  {
    icon: "🎯",
    title: "PRUEBAS-OBLIGATORIAS",
    items: [
      "Es obligatorio presentar evidencia clara del combate.",
      "La evidencia debe mostrar el resultado final del duelo.",
      "Pruebas editadas, falsas o incompletas serán rechazadas.",
    ],
  },
  {
    icon: "🚫",
    title: "REGLAS-DE-COMBATE",
    items: [
      "Prohibido el uso de skins bugs o bugs abusivos.",
      "Prohibido cualquier exploit o ventaja injusta.",
      "El abuso de bugs resultará en sanción o descalificación.",
      "No se permite abandonar un combate sin razón válida.",
    ],
  },
  {
    icon: "🏆",
    title: "DECISIONES",
    items: [
      "El staff tiene la decisión final en cualquier disputa.",
      "Todas las revisiones se basan en pruebas.",
      "No se permiten discusiones públicas sobre decisiones del ranking.",
    ],
  },
  {
    icon: "📈",
    title: "IMPORTANTE",
    items: [
      "El ranking representa habilidad real en combate limpio.",
      "El respeto entre jugadores es obligatorio en todo momento.",
    ],
  },
];

export default function Rules() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: "transparent" }}>
      {/* Header */}
      <header className="border-b border-white/[0.06] bg-black/60 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1100px] mx-auto px-4 h-13 flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            <Link href="/">
              <span className="logo-glow font-display font-extrabold text-xl tracking-wider text-white select-none cursor-pointer">
                BLOX<span style={{ color: TIER_COLORS.HT1 }}>TIERS</span>
              </span>
            </Link>
            <span className="text-[10px] text-white/25 font-semibold uppercase tracking-widest border border-white/10 px-2 py-0.5 rounded hidden sm:inline-block">
              Blox Fruit
            </span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/">
              <span className="text-[11px] text-white/40 hover:text-white/80 transition-colors cursor-pointer font-semibold tracking-wide">
                🏅 Rankings
              </span>
            </Link>
            <Link href="/rules">
              <span className="text-[11px] text-[#f5c842] font-bold tracking-wide cursor-pointer">
                📋 Reglas
              </span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-[780px] mx-auto w-full px-4 py-10">
        <div className="mb-8 animate-fade-in-up">
          <h1 className="font-display font-extrabold text-3xl text-white tracking-widest uppercase mb-1">
            📋 Reglas del Sistema
          </h1>
          <p className="text-white/35 text-sm">
            Lee y respeta todas las reglas para mantener un ranking justo y competitivo.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          {RULES.map((rule, i) => (
            <div
              key={rule.title}
              className="ranking-row rounded-xl border border-white/[0.08] bg-black/40 backdrop-blur-sm px-6 py-5 hover:border-white/[0.16] hover:bg-black/55 transition-all"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {/* Title */}
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl leading-none">{rule.icon}</span>
                <div className="h-px flex-1 bg-white/[0.08]" />
                <h2 className="font-display font-extrabold text-sm tracking-[0.18em] text-white/90 uppercase">
                  {rule.title}
                </h2>
              </div>

              {/* Items */}
              <ul className="flex flex-col gap-2">
                {rule.items.map((item, j) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm text-white/55 leading-snug">
                    <span className="mt-[3px] shrink-0 w-1.5 h-1.5 rounded-full bg-[#f5c842]/50" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-4 border-t border-white/[0.04] text-center text-[10px] text-white/15">
        BLOXTIERS &copy; {new Date().getFullYear()} — Blox Fruit Competitive Rankings
      </footer>
    </div>
  );
}
