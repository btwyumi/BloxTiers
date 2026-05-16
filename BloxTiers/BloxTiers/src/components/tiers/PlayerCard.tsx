import { Player } from "@api-client";
import { TIER_COLORS } from "../../lib/constants";

interface PlayerCardProps {
  player: Player;
}

export function PlayerCard({ player }: PlayerCardProps) {
  const color = TIER_COLORS[player.tier];
  const initials = player.username.substring(0, 2).toUpperCase();

  return (
    <div
      className="flex flex-col items-center gap-1.5 w-[72px] shrink-0 group cursor-default"
      data-testid={`player-card-${player.id}`}
    >
      {player.avatarUrl ? (
        <img
          src={player.avatarUrl}
          alt={player.username}
          className="w-[52px] h-[52px] rounded-full object-cover border-2 transition-transform duration-200 group-hover:scale-110"
          style={{ borderColor: color }}
        />
      ) : (
        <div
          className="w-[52px] h-[52px] rounded-full border-2 flex items-center justify-center font-bold text-xs text-white transition-transform duration-200 group-hover:scale-110"
          style={{ borderColor: color, backgroundColor: `${color}28` }}
        >
          {initials}
        </div>
      )}
      <span className="text-[10px] font-semibold text-center text-white/75 group-hover:text-white transition-colors leading-tight w-full truncate text-center">
        {player.username}
      </span>
    </div>
  );
}
