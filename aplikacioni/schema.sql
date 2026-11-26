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
  id BIGSERIAL,
  udhetimi_id TEXT NOT NULL REFERENCES udhetimet(id),
  udhetari_id TEXT NOT NULL REFERENCES profilet(github_id),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'cancelled')),
  perditesuar_ne TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT kerkesa_udhetimi_unique UNIQUE (udhetimi_id, udhetari_id)
);

ALTER TABLE kerkesa_udhetimi
  ADD COLUMN IF NOT EXISTS id BIGSERIAL;

CREATE UNIQUE INDEX IF NOT EXISTS kerkesa_udhetimi_id_unique
  ON kerkesa_udhetimi (id);

CREATE TABLE IF NOT EXISTS njoftimet (
  id BIGSERIAL PRIMARY KEY,
  kerkesa_id BIGINT NOT NULL,
  udhetimi_id TEXT NOT NULL,
  udhetari_id TEXT NOT NULL,
  lloji TEXT NOT NULL CHECK (lloji IN ('accepted')),
  aktori_emri TEXT NOT NULL,
  krijuar_ne TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_ne TIMESTAMPTZ,
  CONSTRAINT njoftimet_pergjigje_unique UNIQUE (kerkesa_id, lloji),
  CONSTRAINT njoftimet_kerkesa_id_fk
    FOREIGN KEY (kerkesa_id)
    REFERENCES kerkesa_udhetimi (id)
    ON DELETE CASCADE,
  CONSTRAINT njoftimet_kerkesa_fk
    FOREIGN KEY (udhetimi_id, udhetari_id)
    REFERENCES kerkesa_udhetimi (udhetimi_id, udhetari_id)
    ON DELETE CASCADE
);

ALTER TABLE njoftimet
  ADD COLUMN IF NOT EXISTS kerkesa_id BIGINT;

UPDATE njoftimet n
SET kerkesa_id = k.id
FROM kerkesa_udhetimi k
WHERE n.kerkesa_id IS NULL
  AND n.udhetimi_id = k.udhetimi_id
  AND n.udhetari_id = k.udhetari_id;

ALTER TABLE njoftimet
  ALTER COLUMN kerkesa_id SET NOT NULL;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'njoftimet_pergjigje_unique'
      AND conrelid = 'njoftimet'::regclass
      AND pg_get_constraintdef(oid) <> 'UNIQUE (kerkesa_id, lloji)'
  ) THEN
    ALTER TABLE njoftimet DROP CONSTRAINT njoftimet_pergjigje_unique;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'njoftimet_pergjigje_unique'
      AND conrelid = 'njoftimet'::regclass
  ) THEN
    ALTER TABLE njoftimet
      ADD CONSTRAINT njoftimet_pergjigje_unique UNIQUE (kerkesa_id, lloji);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'njoftimet_kerkesa_id_fk'
      AND conrelid = 'njoftimet'::regclass
  ) THEN
    ALTER TABLE njoftimet
      ADD CONSTRAINT njoftimet_kerkesa_id_fk
      FOREIGN KEY (kerkesa_id)
      REFERENCES kerkesa_udhetimi (id)
      ON DELETE CASCADE;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS njoftimet_perdoruesi_krijuar_idx
  ON njoftimet (udhetari_id, krijuar_ne DESC, id DESC);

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
