import pg from "pg";
const { Pool } = pg;

let pool;
export function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL?.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

export const TIER_ORDER = ["HT1","LT1","HT2","LT2","HT3","LT3","HT4","LT4","HT5","LT5"];
export const TIER_POINTS = { HT1:1000, LT1:800, HT2:650, LT2:500, HT3:400, LT3:300, HT4:200, LT4:150, HT5:100, LT5:50 };

export function formatPlayer(p) {
  return {
    id: p.id, username: p.username, avatarUrl: p.avatar_url ?? null,
    points: p.points, tier: p.tier, game: p.game,
    createdAt: p.created_at instanceof Date ? p.created_at.toISOString() : p.created_at,
    metaTiers: { ttk: p.tier_ttk ?? null, control: p.tier_control ?? null, skill: p.tier_skill ?? null, unskill: p.tier_unskill ?? null },
  };
}

export function calcPoints(meta) {
  return Object.values(meta).reduce((s, t) => s + (t ? (TIER_POINTS[t] ?? 0) : 0), 0);
}

export function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
