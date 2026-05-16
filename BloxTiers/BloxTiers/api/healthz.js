import { cors } from "./_db.js";
export default function handler(req, res) {
  cors(res);
  res.json({ status: "ok" });
}
