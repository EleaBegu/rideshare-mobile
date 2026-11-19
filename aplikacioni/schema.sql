-- Skedari: schema.sql (brenda aplikacionit, pranë package.json)
-- Të dhëna fiktive për laboratorin; ekzekutohet në Neon SQL Editor.
CREATE TABLE IF NOT EXISTS profilet (
  github_id TEXT PRIMARY KEY,
  emri TEXT NOT NULL,
  roli TEXT NOT NULL DEFAULT 'udhetar' CHECK (roli IN ('udhetar', 'shofer'))
);

CREATE TABLE IF NOT EXISTS udhetimet (
  id TEXT PRIMARY KEY,
  nisja TEXT NOT NULL,
  destinacioni TEXT NOT NULL,
  ora TEXT NOT NULL CHECK (ora ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  vendtakimi TEXT NOT NULL,
  vende INTEGER NOT NULL CHECK (vende >= 0),
  shofer_id TEXT REFERENCES profilet(github_id)
);

ALTER TABLE udhetimet
  ADD COLUMN IF NOT EXISTS shofer_id TEXT REFERENCES profilet(github_id);

CREATE TABLE IF NOT EXISTS preferimet (
  user_id TEXT NOT NULL REFERENCES profilet(github_id),
  udhetimi_id TEXT NOT NULL REFERENCES udhetimet(id),
  CONSTRAINT preferimet_user_udhetim_unique UNIQUE (user_id, udhetimi_id)
);

CREATE TABLE IF NOT EXISTS kerkesa_udhetimi (
  udhetimi_id TEXT NOT NULL REFERENCES udhetimet(id),
  udhetari_id TEXT NOT NULL REFERENCES profilet(github_id),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'cancelled')),
  perditesuar_ne TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT kerkesa_udhetimi_unique UNIQUE (udhetimi_id, udhetari_id)
);

INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende)
VALUES
  ('1', 'Prishtinë', 'AAB', '08:00', 'Stacioni i autobusëve', 2),
  ('2', 'Fushë Kosovë', 'AAB', '08:15', 'Te stacioni kryesor', 2),
  ('3', 'Lipjan', 'AAB', '07:45', 'Qendra e qytetit', 0)
ON CONFLICT (id) DO UPDATE SET
  nisja = EXCLUDED.nisja,
  destinacioni = EXCLUDED.destinacioni,
  ora = EXCLUDED.ora,
  vendtakimi = EXCLUDED.vendtakimi,
  vende = EXCLUDED.vende;

SELECT * FROM udhetimet ORDER BY id;
