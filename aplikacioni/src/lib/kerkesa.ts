import "server-only";
import { getSql } from "./db";

export type StatusKerkese = "pending" | "accepted" | "cancelled";

export type Kerkesa = {
  udhetimiId: string;
  udhetariId: string;
  udhetariEmri: string;
  status: StatusKerkese;
};

export async function lexoKerkesen(udhetimiId: string, udhetariId: string) {
  const sql = getSql();
  const rows = await sql`
    SELECT k.udhetimi_id AS "udhetimiId",
           k.udhetari_id AS "udhetariId",
           p.emri AS "udhetariEmri",
           k.status
    FROM kerkesa_udhetimi k
    JOIN profilet p ON p.github_id = k.udhetari_id
    WHERE k.udhetimi_id = ${udhetimiId} AND k.udhetari_id = ${udhetariId}
  `;
  return (rows[0] as Kerkesa | undefined) ?? null;
}

export async function lexoKerkesat(udhetimiId: string): Promise<Kerkesa[]> {
  const sql = getSql();
  const rows = await sql`
    SELECT k.udhetimi_id AS "udhetimiId",
           k.udhetari_id AS "udhetariId",
           p.emri AS "udhetariEmri",
           k.status
    FROM kerkesa_udhetimi k
    JOIN profilet p ON p.github_id = k.udhetari_id
    WHERE k.udhetimi_id = ${udhetimiId}
      AND k.status <> 'cancelled'
    ORDER BY k.perditesuar_ne DESC
  `;
  return rows as Kerkesa[];
}
