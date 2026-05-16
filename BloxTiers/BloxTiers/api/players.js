import { getPool, formatPlayer, calcPoints, cors } from "./_db.js";

const VALID_TIERS = ["HT1","LT1","HT2","LT2","HT3","LT3","HT4","LT4","HT5","LT5"];

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  const pool = getPool();

  if (req.method === "GET") {
    const { tier } = req.query;
    const rows = tier && VALID_TIERS.includes(tier)
      ? (await pool.query("SELECT * FROM players WHERE tier=$1 ORDER BY points DESC", [tier])).rows
      : (await pool.query("SELECT * FROM players ORDER BY points DESC")).rows;
    return res.json(rows.map(formatPlayer));
  }

  if (req.method === "POST") {
    const { username, avatarUrl, tier, game = "Blox Fruit", metaTiers } = req.body;
    if (!username || !tier) return res.status(400).json({ error: "username and tier required" });
    const mt = metaTiers ?? {};
    const points = calcPoints(mt);
    const { rows } = await pool.query(
      `INSERT INTO players (username, avatar_url, points, tier, game, tier_ttk, tier_control, tier_skill, tier_unskill)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [username, avatarUrl||null, points, tier, game, mt.ttk||null, mt.control||null, mt.skill||null, mt.unskill||null]
    );
    return res.status(201).json(formatPlayer(rows[0]));
  }

  res.status(405).json({ error: "Method not allowed" });
}
