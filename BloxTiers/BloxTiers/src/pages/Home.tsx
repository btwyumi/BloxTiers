import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useListPlayers, useGetStats, TierEnum } from "@api-client";
import { TierSidebar } from "../components/layout/TierSidebar";
import { RankingTable } from "../components/rankings/RankingTable";
import { PlayerFormDialog } from "../components/admin/PlayerFormDialog";
import { TIER_COLORS, META_KEYS, META_LABELS, META_ICON_IMGS, TIER_POINTS, TIER_ORDER, type MetaKey } from "../lib/constants";
import { Settings, Plus, LogOut } from "lucide-react";
import { toast } from "sonner";

const ALL_TABS: Array<{ key: MetaKey | null; label: string; imgSrc?: string; emoji?: string }> = [
  { key: null, label: "Overall", emoji: "👑" },
  ...META_KEYS.map((mk) => ({ key: mk, label: META_LABELS[mk], imgSrc: META_ICON_IMGS[mk] })),
];

export default function Home() {
  const [selectedTier, setSelectedTier] = useState<TierEnum | null>(null);
  const [activeMeta, setActiveMeta] = useState<MetaKey | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [addFormOpen, setAddFormOpen] = useState(false);

  useEffect(() => {
    setIsAdmin(localStorage.getItem("admin_auth") === "true");
  }, []);

  const { data: players, isLoading } = useListPlayers(
    selectedTier ? { tier: selectedTier } : undefined
  );
  const { data: stats } = useGetStats();

  // Sort by meta tier if a meta is active, else by points
  const sortedPlayers = [...(players ?? [])].sort((a, b) => {
    if (activeMeta) {
      const mt = (tier: TierEnum | null | undefined) => tier ? TIER_ORDER.indexOf(tier) : 999;
      const aMeta = ((a.metaTiers ?? {}) as Record<string, TierEnum | null>)[activeMeta];
      const bMeta = ((b.metaTiers ?? {}) as Record<string, TierEnum | null>)[activeMeta];
      const diff = mt(aMeta) - mt(bMeta);
      if (diff !== 0) return diff;
    }
    return b.points - a.points;
  });

  const handleAdminToggle = () => {
    if (isAdmin) {
      localStorage.removeItem("admin_auth");
      setIsAdmin(false);
      toast.success("Saliste del modo admin");
    } else {
      const pw = window.prompt("Contraseña admin:");
      if (pw === "14250879") {
        localStorage.setItem("admin_auth", "true");
        setIsAdmin(true);
        toast.success("Modo admin activado");
      } else if (pw !== null) {
        toast.error("Contraseña incorrecta");
      }
    }
  };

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
          <div className="flex items-center gap-3">
            <Link href="/rules">
              <span className="text-[11px] text-white/40 hover:text-[#f5c842] transition-colors cursor-pointer font-semibold tracking-wide hidden sm:inline">
                📋 Reglas
              </span>
            </Link>
            {stats && (
              <span className="text-[11px] text-white/30 hidden sm:block">{stats.totalPlayers} jugadores</span>
            )}
            {isAdmin && (
              <button onClick={() => setAddFormOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold bg-white/10 text-white hover:bg-white/15 transition-colors"
                data-testid="button-add-player">
                <Plus className="w-3.5 h-3.5" /> Añadir
              </button>
            )}
            <button onClick={handleAdminToggle}
              className="p-1.5 rounded text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
              title={isAdmin ? "Salir del modo admin" : "Iniciar sesión como admin"}
              data-testid="button-admin-toggle">
              {isAdmin ? <LogOut className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="border-t border-white/[0.04] bg-[#0a0b15] overflow-x-auto">
          <div className="max-w-[1100px] mx-auto px-4 flex gap-0 min-w-max">
            {ALL_TABS.map((tab) => {
              const isActive = activeMeta === tab.key;
              return (
                <button key={tab.label}
                  onClick={() => setActiveMeta(tab.key)}
                  className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive ? "border-[#f5c842] text-white" : "border-transparent text-white/35 hover:text-white/60"
                  }`}>
                  {tab.imgSrc ? (
                    <img src={tab.imgSrc} alt={tab.label} className="w-6 h-6 object-contain" />
                  ) : (
                    <span className="text-base leading-none">{tab.emoji}</span>
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Admin banner */}
      {isAdmin && (
        <div className="bg-[#f5c842]/10 border-b border-[#f5c842]/20 px-4 py-2 text-center">
          <span className="text-[11px] text-[#f5c842] font-bold tracking-wide">
            Modo admin activo — pasa el cursor sobre un jugador para editar o eliminar
          </span>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 max-w-[1100px] mx-auto w-full px-4 py-6 flex gap-6">
        <TierSidebar
          selectedTier={selectedTier}
          onSelectTier={setSelectedTier}
          tierCounts={stats?.tierCounts}
          activeMeta={activeMeta}
          onSelectMeta={setActiveMeta}
        />

        <div className="flex-1 min-w-0">
          {/* Points legend */}
          <div className="mb-3 flex items-center gap-2 flex-wrap">
            <span className="text-[10px] text-white/25 font-bold uppercase tracking-widest mr-1">Puntos:</span>
            {TIER_ORDER.map((t) => (
              <span key={t} className="flex items-center gap-1 text-[10px] font-bold"
                style={{ color: TIER_COLORS[t] }}>
                {t}<span className="text-white/25 font-normal">={TIER_POINTS[t]}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-base text-white tracking-wide uppercase">
              {activeMeta ? META_LABELS[activeMeta] : "Overall"} Rankings
            </h2>
            <div className="flex items-center gap-3">
              {selectedTier && (
                <p className="text-[11px] text-white/40">
                  Tier: <span style={{ color: TIER_COLORS[selectedTier] }} className="font-bold">{selectedTier}</span>
                  {" — "}<button onClick={() => setSelectedTier(null)} className="underline text-white/30 hover:text-white/60">limpiar</button>
                </p>
              )}
              <div className="text-[11px] text-white/25 font-medium">
                {sortedPlayers.length} / {stats?.totalPlayers ?? 0}
              </div>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-white/[0.07] bg-[#0c0d1a]">
            <RankingTable
              players={sortedPlayers}
              isLoading={isLoading}
              isAdmin={isAdmin}
              activeMeta={activeMeta}
            />
          </div>
        </div>
      </div>

      <footer className="py-4 border-t border-white/[0.04] text-center text-[10px] text-white/15">
        BLOXTIERS &copy; {new Date().getFullYear()} — Blox Fruit Competitive Rankings
      </footer>

      <PlayerFormDialog open={addFormOpen} onOpenChange={setAddFormOpen} player={undefined} />
    </div>
  );
}
