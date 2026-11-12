import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

const SIMULO_GABIM = false;

export async function lexoPreferimet(): Promise<{ total: number; udhetimet: string[] }> {
  const profili = await profiliIm();
  if (!profili) return { total: 0, udhetimet: [] };

  const sql = getSql();
  const rows = await sql`
    SELECT COUNT(*)::int AS total,
      COALESCE(array_agg(udhetimi_id), ARRAY[]::text[]) AS udhetimet
    FROM preferimet
    WHERE user_id = ${profili.id}
  `;
  const result = rows[0] as { total: number; udhetimet: string[] };
  return { total: result.total, udhetimet: result.udhetimet };
}

export async function shtoPreferim(udhetimiId: string): Promise<boolean | "hyr" | null> {
  const profili = await profiliIm();
  if (!profili) return "hyr";
  if (!udhetimiId || udhetimiId.length > 200) return null;
  if (SIMULO_GABIM) throw new Error("Gabim i simuluar gjatë ruajtjes së preferimit.");

  const sql = getSql();
  const rows = await sql`
    INSERT INTO preferimet (user_id, udhetimi_id)
    VALUES (${profili.id}, ${udhetimiId})
    ON CONFLICT (user_id, udhetimi_id) DO NOTHING
    RETURNING udhetimi_id
  `;
  return rows.length === 1;
}