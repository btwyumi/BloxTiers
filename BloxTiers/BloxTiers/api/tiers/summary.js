import { getPool, formatPlayer, TIER_ORDER, cors } from "../_db.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  const { rows } = await getPool().query("SELECT * FROM players ORDER BY points DESC");
  const grouped = TIER_ORDER.map(tier => ({
    tier, players: rows.filter(p => p.tier === tier).map(formatPlayer)
  }));
  res.json(grouped);
}
