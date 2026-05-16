import { getPool, formatPlayer, calcPoints, cors } from "../_db.js";

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(200).end();
  const pool = getPool();
  const id = parseInt(req.query.id);
  if (isNaN(id)) return res.status(404).json({ error: "Not found" });

  if (req.method === "GET") {
    const { rows } = await pool.query("SELECT * FROM players WHERE id=$1", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    return res.json(formatPlayer(rows[0]));
  }

  if (req.method === "PATCH") {
    const { rows: existing } = await pool.query("SELECT * FROM players WHERE id=$1", [id]);
    if (!existing[0]) return res.status(404).json({ error: "Not found" });
    const e = existing[0];
    const { username, avatarUrl, tier, metaTiers } = req.body;
    const mt = {
      ttk:     metaTiers?.ttk     !== undefined ? metaTiers.ttk     : e.tier_ttk,
      control: metaTiers?.control !== undefined ? metaTiers.control : e.tier_control,
      skill:   metaTiers?.skill   !== undefined ? metaTiers.skill   : e.tier_skill,
      unskill: metaTiers?.unskill !== undefined ? metaTiers.unskill : e.tier_unskill,
    };
    const points = calcPoints(mt);
    const { rows } = await pool.query(
      `UPDATE players SET
        username=COALESCE($1,username), avatar_url=COALESCE($2,avatar_url),
        tier=COALESCE($3,tier), points=$4,
        tier_ttk=$5, tier_control=$6, tier_skill=$7, tier_unskill=$8
       WHERE id=$9 RETURNING *`,
      [username||null, avatarUrl!==undefined?avatarUrl:undefined, tier||null, points,
       mt.ttk||null, mt.control||null, mt.skill||null, mt.unskill||null, id]
    );
    return res.json(formatPlayer(rows[0]));
  }

  if (req.method === "DELETE") {
    const { rows } = await pool.query("DELETE FROM players WHERE id=$1 RETURNING id", [id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    return res.status(204).end();
  }

  res.status(405).json({ error: "Method not allowed" });
}
