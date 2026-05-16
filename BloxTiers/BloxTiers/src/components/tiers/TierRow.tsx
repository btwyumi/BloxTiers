import { Player, TierEnum } from "@api-client";
import { PlayerCard } from "./PlayerCard";
import { TIER_COLORS, TIER_BG_COLORS } from "../../lib/constants";

interface TierRowProps {
  tier: TierEnum;
  players: Player[];
}

export function TierRow({ tier, players }: TierRowProps) {
  const color = TIER_COLORS[tier];
  const bgColor = TIER_BG_COLORS[tier];

  return (
    <div
      className="flex w-full border-b border-white/[0.06] last:border-b-0"
      data-testid={`tier-row-${tier}`}
    >
      <div
        className="w-[90px] sm:w-[110px] shrink-0 flex items-center justify-center py-4"
        style={{ backgroundColor: bgColor }}
      >
        <span
          className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight select-none"
          style={{ color }}
        >
          {tier}
        </span>
      </div>

      <div className="flex-1 flex flex-wrap gap-x-3 gap-y-3 px-4 py-4 bg-[#0c0d18] items-center min-h-[88px]">
        {players.length > 0 ? (
          players.map((player) => (
            <PlayerCard key={player.id} player={player} />
          ))
        ) : (
          <span className="text-[11px] text-white/20 italic font-medium pl-1">
            No players ranked
          </span>
        )}
      </div>
    </div>
  );
}
