import { TierEnum } from "@api-client";

export const TIER_ORDER: TierEnum[] = [
  "HT1", "LT1", "HT2", "LT2", "HT3", "LT3", "HT4", "LT4", "HT5", "LT5",
];

export const TIER_COLORS: Record<TierEnum, string> = {
  HT1: "#f5c842",
  LT1: "#00d4aa",
  HT2: "#c0c8d8",
  LT2: "#4d9fff",
  HT3: "#a855f7",
  LT3: "#ec4899",
  HT4: "#ef4444",
  LT4: "#f97316",
  HT5: "#22c55e",
  LT5: "#6b7280",
};

export const TIER_BG_COLORS: Record<TierEnum, string> = {
  HT1: "#2a2200",
  LT1: "#002a24",
  HT2: "#1e2230",
  LT2: "#001d38",
  HT3: "#1e0838",
  LT3: "#2e0520",
  HT4: "#2e0808",
  LT4: "#2e1000",
  HT5: "#052212",
  LT5: "#111318",
};

// Points assigned per tier level
export const TIER_POINTS: Record<TierEnum, number> = {
  HT1: 1000,
  LT1: 800,
  HT2: 650,
  LT2: 500,
  HT3: 400,
  LT3: 300,
  HT4: 200,
  LT4: 150,
  HT5: 100,
  LT5: 50,
};

export const META_KEYS = ["ttk", "control", "skill", "unskill"] as const;
export type MetaKey = typeof META_KEYS[number];

export const META_LABELS: Record<MetaKey, string> = {
  ttk: "Meta TTK",
  control: "Meta Control",
  skill: "Skill",
  unskill: "Unskill",
};

// null = use emoji fallback, string = public image path
export const META_ICON_IMGS: Record<MetaKey, string> = {
  ttk: "/icon-ttk.png",
  control: "/icon-control.png",
  skill: "/icon-skill.png",
  unskill: "/icon-unskill.png",
};

// Kept for any fallback uses
export const META_ICONS: Record<MetaKey, string> = {
  ttk: "⚔️",
  control: "🌩️",
  skill: "⭐",
  unskill: "💀",
};

export function calcPoints(metaTiers: Partial<Record<MetaKey, TierEnum | null>>): number {
  return META_KEYS.reduce((sum, mk) => {
    const t = metaTiers[mk];
    return t ? sum + TIER_POINTS[t] : sum;
  }, 0);
}
