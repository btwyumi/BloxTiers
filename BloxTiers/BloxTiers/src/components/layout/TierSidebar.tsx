import { TierEnum } from "@api-client";
import { TIER_COLORS, TIER_ORDER, META_KEYS, META_LABELS, META_ICON_IMGS, type MetaKey } from "../../lib/constants";

interface TierSidebarProps {
  selectedTier: TierEnum | null;
  onSelectTier: (tier: TierEnum | null) => void;
  tierCounts?: Record<string, number>;
  activeMeta: MetaKey | null;
  onSelectMeta: (meta: MetaKey | null) => void;
}

export function TierSidebar({ selectedTier, onSelectTier, tierCounts, activeMeta, onSelectMeta }: TierSidebarProps) {
  return (
    <aside className="w-[155px] shrink-0 flex flex-col gap-6" data-testid="tier-sidebar">
      {/* Categories */}
      <div>
        <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-2 px-1">Categoría</p>
        <div className="flex flex-col gap-0.5">
          {/* Overall */}
          <button
            onClick={() => onSelectMeta(null)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded text-left text-sm font-semibold transition-colors w-full ${
              activeMeta === null ? "bg-white/10 text-white" : "text-white/50 hover:text-white/70 hover:bg-white/5"
            }`}
          >
            <span className="text-base leading-none">👑</span>
            <span className="truncate">Overall</span>
          </button>

          {META_KEYS.map((mk) => (
            <button key={mk}
              onClick={() => onSelectMeta(mk)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded text-left text-sm font-semibold transition-colors w-full ${
                activeMeta === mk ? "bg-white/10 text-white" : "text-white/50 hover:text-white/70 hover:bg-white/5"
              }`}
              data-testid={`category-${mk}`}
            >
              <img
                src={META_ICON_IMGS[mk]}
                alt={META_LABELS[mk]}
                className="w-6 h-6 object-contain shrink-0"
              />
              <span className="truncate">{META_LABELS[mk]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tier filter */}
      <div>
        <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest mb-2 px-1">Filtrar por Tier</p>
        <div className="flex flex-col gap-0.5">
          <button onClick={() => onSelectTier(null)}
            className={`flex items-center justify-between px-3 py-1.5 rounded text-xs font-semibold transition-colors w-full ${
              selectedTier === null ? "bg-white/10 text-white" : "text-white/40 hover:text-white/60 hover:bg-white/5"
            }`}>
            <span>Todos</span>
          </button>
          {TIER_ORDER.map((tier) => {
            const color = TIER_COLORS[tier];
            const count = tierCounts?.[tier] ?? 0;
            const isSelected = selectedTier === tier;
            return (
              <button key={tier}
                onClick={() => onSelectTier(tier === selectedTier ? null : tier)}
                className={`flex items-center justify-between px-3 py-1.5 rounded text-xs font-bold transition-colors w-full ${isSelected ? "bg-white/10" : "hover:bg-white/5"}`}
                style={{ color: isSelected ? color : `${color}99` }}>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  {tier}
                </div>
                <span className="text-white/30 font-normal">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
