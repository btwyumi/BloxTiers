import { useState } from "react";
import { Player, TierEnum, useDeletePlayer, getListPlayersQueryKey, getGetStatsQueryKey, getGetTierSummaryQueryKey } from "@api-client";
import { useQueryClient } from "@tanstack/react-query";
import { TIER_COLORS, META_KEYS, META_LABELS, type MetaKey } from "../../lib/constants";
import { PlayerFormDialog } from "../../components/admin/PlayerFormDialog";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "../../components/ui/alert-dialog";

interface RankingTableProps {
  players: Player[];
  isLoading: boolean;
  isAdmin: boolean;
  activeMeta: MetaKey | null;
}

const RANK_STYLES: Record<number, { bg: string; text: string; border: string }> = {
  1: { bg: "#3d2c00", text: "#f5c842", border: "#f5c84255" },
  2: { bg: "#1e2230", text: "#c0c8d8", border: "#c0c8d855" },
  3: { bg: "#2a1200", text: "#cd7c2f", border: "#cd7c2f55" },
};

function RankBadge({ rank }: { rank: number }) {
  const style = RANK_STYLES[rank];
  if (style) {
    return (
      <div className="w-9 h-9 rounded flex items-center justify-center font-display font-extrabold text-lg shrink-0 border"
        style={{ backgroundColor: style.bg, color: style.text, borderColor: style.border }}>
        {rank}
      </div>
    );
  }
  return <div className="w-9 h-9 flex items-center justify-center font-display font-bold text-base text-white/40 shrink-0">{rank}</div>;
}

function TierBadge({ tier, dim }: { tier: TierEnum; dim?: boolean }) {
  const color = TIER_COLORS[tier];
  const isHT1 = tier === "HT1" && !dim;
  return (
    <span className={`tier-badge-shimmer inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-display font-bold border whitespace-nowrap transition-all${isHT1 ? " tier-ht1-glow" : ""}`}
      style={{ color: dim ? `${color}77` : color, borderColor: `${color}${dim ? "28" : "50"}`, backgroundColor: `${color}${dim ? "0a" : "18"}` }}>
      {tier}
    </span>
  );
}

export function RankingTable({ players, isLoading, isAdmin, activeMeta }: RankingTableProps) {
  const queryClient = useQueryClient();
  const [editingPlayer, setEditingPlayer] = useState<Player | undefined>();
  const [formOpen, setFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const deleteMutation = useDeletePlayer();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: getListPlayersQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetTierSummaryQueryKey() });
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate({ id }, {
      onSuccess: () => { toast.success("Jugador eliminado"); invalidateAll(); setDeletingId(null); },
      onError: () => toast.error("Error al eliminar"),
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-white/30">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        <span className="text-sm">Cargando rankings...</span>
      </div>
    );
  }

  if (players.length === 0) {
    return (
      <div className="flex items-center justify-center py-24 text-white/20">
        <span className="text-sm italic">No hay jugadores para este filtro.</span>
      </div>
    );
  }

  return (
    <>
      <div className="w-full">
        {/* Header */}
        <div className="flex items-center gap-x-3 px-4 py-2 border-b border-white/[0.06]">
          <div className="w-9 text-[10px] text-white/30 font-bold uppercase tracking-widest shrink-0">#</div>
          <div className="flex-1 text-[10px] text-white/30 font-bold uppercase tracking-widest">Jugador</div>

          {activeMeta === null ? (
            /* Show all 4 meta columns */
            <div className="hidden md:flex items-center gap-2">
              {META_KEYS.map((mk) => (
                <div key={mk} className="text-[9px] text-white/20 font-bold uppercase tracking-wide w-[58px] text-center">
                  {META_LABELS[mk]}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest w-[70px] text-center">
              {META_LABELS[activeMeta]}
            </div>
          )}

          <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest w-[58px] text-center">Overall</div>
          <div className="text-[10px] text-white/30 font-bold uppercase tracking-widest w-[54px] text-right">Puntos</div>
          {isAdmin && <div className="w-[56px]" />}
        </div>

        {/* Rows */}
        {players.map((player, index) => {
          const rank = index + 1;
          const color = TIER_COLORS[player.tier];
          const initials = player.username.substring(0, 2).toUpperCase();
          const mt = (player.metaTiers ?? {}) as Record<string, TierEnum | null>;

          return (
            <div key={player.id}
              className="ranking-row flex items-center gap-x-3 px-4 py-3 border-b border-white/[0.04] hover:bg-white/[0.05] transition-all group"
              style={{ animationDelay: `${index * 45}ms` }}
              data-testid={`ranking-row-${player.id}`}
            >
              {/* Rank */}
              <div className="shrink-0"><RankBadge rank={rank} /></div>

              {/* Player info */}
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="shrink-0">
                  {player.avatarUrl ? (
                    <img src={player.avatarUrl} alt={player.username}
                      className="w-10 h-10 rounded object-cover border"
                      style={{ borderColor: `${color}40` }} />
                  ) : (
                    <div className="w-10 h-10 rounded flex items-center justify-center font-bold text-xs text-white border"
                      style={{ backgroundColor: `${color}20`, borderColor: `${color}40` }}>
                      {initials}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-white text-sm leading-tight truncate">{player.username}</p>
                  <p className="text-[11px] text-white/35 leading-tight mt-0.5">{player.game}</p>
                </div>
              </div>

              {/* Meta tier badges */}
              {activeMeta === null ? (
                <div className="hidden md:flex items-center gap-2">
                  {META_KEYS.map((mk) => {
                    const t = mt[mk] as TierEnum | null;
                    return (
                      <div key={mk} className="w-[58px] flex justify-center">
                        {t ? <TierBadge tier={t} /> : <span className="text-[11px] text-white/15">—</span>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="w-[70px] flex justify-center">
                  {mt[activeMeta] ? (
                    <TierBadge tier={mt[activeMeta] as TierEnum} />
                  ) : (
                    <span className="text-[11px] text-white/20">—</span>
                  )}
                </div>
              )}

              {/* Overall tier */}
              <div className="w-[58px] flex justify-center">
                <TierBadge tier={player.tier} dim={activeMeta !== null} />
              </div>

              {/* Points */}
              <div className="w-[54px] text-right">
                <span className="font-display font-bold text-sm text-white/70">{player.points.toLocaleString()}</span>
              </div>

              {/* Admin controls */}
              {isAdmin && (
                <div className="flex items-center gap-1 w-[56px] justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => { setEditingPlayer(player); setFormOpen(true); }}
                    className="p-1.5 rounded text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                    data-testid={`edit-player-${player.id}`}>
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => setDeletingId(player.id)}
                    className="p-1.5 rounded text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    data-testid={`delete-player-${player.id}`}>
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <PlayerFormDialog open={formOpen} onOpenChange={setFormOpen} player={editingPlayer} />

      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent className="bg-[#13141f] border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-bold text-xl">Eliminar Jugador</AlertDialogTitle>
            <AlertDialogDescription className="text-white/50">Esta acción es permanente y no se puede deshacer.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-white/10 text-white hover:bg-white/5 hover:text-white">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => deletingId && handleDelete(deletingId)} className="bg-red-600 hover:bg-red-700 text-white border-0">
              {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
