# BloxTiers — Vercel Deployment

## Setup

1. `npm install`
2. Set env var `DATABASE_URL` in Vercel dashboard (PostgreSQL connection string)
3. Run this SQL once on your database:

```sql
CREATE TABLE IF NOT EXISTS players (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL,
  avatar_url TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  tier TEXT NOT NULL,
  game TEXT NOT NULL DEFAULT 'Blox Fruit',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  tier_ttk TEXT,
  tier_control TEXT,
  tier_skill TEXT,
  tier_unskill TEXT
);
```

4. Deploy: `vercel --prod`

## Pages
- `/` — Rankings con filtros por tier y meta
- `/rules` — Reglas del sistema
- `/admin` — Panel admin (contraseña: 14250879)

## Tier Points
HT1=1000 · LT1=800 · HT2=650 · LT2=500 · HT3=400 · LT3=300 · HT4=200 · LT4=150 · HT5=100 · LT5=50
