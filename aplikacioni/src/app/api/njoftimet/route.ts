import { profiliIm } from "@/lib/lejet";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const profile = await profiliIm();
    if (!profile) return Response.json({ error: "Duhet të kyçesh." }, { status: 401 });

    const sql = getSql();
    const notificationId = new URL(request.url).searchParams.get("id");
    if (notificationId !== null) {
      if (!/^[1-9]\d*$/.test(notificationId)) {
        return Response.json({ error: "ID e njoftimit nuk është e vlefshme." }, { status: 400 });
      }
      const rows = await sql`
        SELECT n.id::text AS id, n.kerkesa_id::text AS "kerkesaId",
               n.udhetimi_id AS "udhetimiId", n.udhetari_id AS "udhetariId",
               n.lloji, n.aktori_emri AS "aktoriEmri",
               n.krijuar_ne AS "krijuarNe", n.lexuar_ne AS "lexuarNe",
               k.status AS "kerkesaStatus", p.emri AS "udhetariEmri",
               u.nisja, u.destinacioni, u.ora, u.vende
        FROM njoftimet n
        JOIN kerkesa_udhetimi k
          ON k.id = n.kerkesa_id
         AND k.udhetimi_id = n.udhetimi_id
         AND k.udhetari_id = n.udhetari_id
        JOIN udhetimet u ON u.id = n.udhetimi_id
        JOIN profilet p ON p.github_id = n.udhetari_id
        WHERE n.id = ${notificationId}
          AND n.udhetari_id = ${profile.id}
        LIMIT 1
      `;
      if (!rows[0]) return Response.json({ error: "Njoftimi nuk u gjet." }, { status: 404 });
      return Response.json({ notification: rows[0] }, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    const [notifications, unreadRows] = await Promise.all([
      sql`
        SELECT id::text AS id, kerkesa_id::text AS "kerkesaId",
               udhetimi_id AS "udhetimiId",
               udhetari_id AS "udhetariId", lloji,
               aktori_emri AS "aktoriEmri",
               krijuar_ne AS "krijuarNe", lexuar_ne AS "lexuarNe"
        FROM njoftimet
        WHERE udhetari_id = ${profile.id}
        ORDER BY krijuar_ne DESC, id DESC
        LIMIT 50
      `,
      sql`
        SELECT COUNT(*)::int AS count
        FROM njoftimet
        WHERE udhetari_id = ${profile.id} AND lexuar_ne IS NULL
      `,
    ]);

    return Response.json({
      notifications,
      unreadCount: Number(unreadRows[0]?.count ?? 0),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Leximi i njoftimeve dështoi.", error);
    return Response.json({ error: "Nuk u lexuan njoftimet." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const profile = await profiliIm();
    if (!profile) return Response.json({ error: "Duhet të kyçesh." }, { status: 401 });

    const body: unknown = await request.json();
    if (
      typeof body !== "object"
      || body === null
      || !("id" in body)
      || typeof body.id !== "string"
      || !/^[1-9]\d*$/.test(body.id)
    ) {
      return Response.json({ error: "ID e njoftimit nuk është e vlefshme." }, { status: 400 });
    }
    const notificationId = body.id;

    const sql = getSql();
    const rows = await sql`
      UPDATE njoftimet
      SET lexuar_ne = NOW()
      WHERE id = ${notificationId}
        AND udhetari_id = ${profile.id}
        AND lexuar_ne IS NULL
      RETURNING id
    `;
    if (rows.length === 0) {
      const owned = await sql`
        SELECT id FROM njoftimet
        WHERE id = ${notificationId} AND udhetari_id = ${profile.id}
      `;
      if (owned.length === 0) {
        return Response.json({ error: "Njoftimi nuk u gjet." }, { status: 404 });
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Përditësimi i njoftimit dështoi.", error);
    return Response.json({ error: "Nuk u përditësua njoftimi." }, { status: 503 });
  }
}
