import { Link } from "wouter";
import { useGetStats } from "@api-client";
import { Settings } from "lucide-react";

export function Navbar() {
  const { data: stats } = useGetStats();

  return (
    <header className="border-b border-white/[0.06] bg-[#0c0d1a] sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <span className="font-display font-extrabold text-xl tracking-wider text-white select-none">
              BLOX<span className="text-[#f5c842]">TIERS</span>
            </span>
          </Link>
          <span className="hidden sm:inline-block text-[10px] text-white/30 font-semibold uppercase tracking-widest border border-white/10 px-2 py-0.5 rounded">
            Blox Fruit
          </span>
        </div>
        <div className="flex items-center gap-4">
          {stats && (
            <span className="text-[11px] text-white/40 font-medium hidden sm:block">
              {stats.totalPlayers} players ranked
            </span>
          )}
          <Link
            href="/admin"
            className="text-white/30 hover:text-white/70 transition-colors p-1.5 rounded hover:bg-white/5"
            data-testid="link-admin"
          >
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
