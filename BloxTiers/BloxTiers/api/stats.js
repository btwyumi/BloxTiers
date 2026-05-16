import { getPool, formatPlayer, TIER_ORDER, cors } from "./_db.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  const { rows } = await getPool().query("SELECT * FROM players ORDER BY points DESC");
  const tierCounts = {};
  TIER_ORDER.forEach(t => { tierCounts[t] = rows.filter(p => p.tier === t).length; });
  res.json({ totalPlayers: rows.length, tierCounts, topPlayer: rows[0] ? formatPlayer(rows[0]) : null });
}
