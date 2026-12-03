import { profiliIm } from "@/lib/lejet";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { getSql } from "@/lib/db";
import { lexoKerkesen, lexoKerkesat } from "@/lib/kerkesa";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[123]$/.test(id)) {
    return Response.json({ error: "ID-ja e udhëtimit është e pavlefshme." }, { status: 400 });
  }
  try {
    const [profile, udhetim] = await Promise.all([profiliIm(), gjejUdhetimin(id)]);
    if (!profile) return Response.json({ error: "Duhet të kyçesh." }, { status: 401 });
    if (!udhetim) return Response.json({ error: "Nuk u gjet." }, { status: 404 });
    if (profile.roli === "shofer" && udhetim.shoferId !== profile.id) {
      return Response.json({ error: "Nuk je pronari i këtij udhëtimi." }, { status: 403 });
    }
    const [kerkesa, kerkesaLista] = await Promise.all([
      lexoKerkesen(id, profile.id),
      lexoKerkesat(id),
    ]);
    return Response.json({
      profile,
      udhetim,
      kerkesa,
      kerkesaLista,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Dështoi leximi nga serveri." }, { status: 503 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[123]$/.test(id)) {
    return Response.json({ error: "ID-ja e udhëtimit është e pavlefshme." }, { status: 400 });
  }
  const sql = getSql();
  try {
    const profile = await profiliIm();
    if (!profile) return Response.json({ error: "hyr" }, { status: 401 });
    const udhetim = await gjejUdhetimin(id);
    if (!udhetim) return Response.json({ error: "Nuk u gjet udhëtimi." }, { status: 404 });
    let body: {
      veprimi?: "kerkjo" | "prano" | "anulo";
      udhetariId?: string;
    } | null;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Të dhënat e veprimit janë të pavlefshme." }, { status: 400 });
    }
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Të dhënat e veprimit janë të pavlefshme." }, { status: 400 });
    }

    if (body.veprimi === "kerkjo") {
      if (profile.roli !== "udhetar") return Response.json({ error: "Vetëm udhëtari mund të kërkojë vend." }, { status: 403 });
      if (udhetim.vende <= 0) return Response.json({ error: "Nuk ka vende të lira." }, { status: 409 });
      const rows = await sql`
        INSERT INTO kerkesa_udhetimi (udhetimi_id, udhetari_id, status)
        SELECT ${id}, ${profile.id}, 'pending'
        WHERE EXISTS (SELECT 1 FROM udhetimet WHERE id = ${id} AND vende > 0)
        ON CONFLICT (udhetimi_id, udhetari_id)
        DO UPDATE SET status = 'pending', perditesuar_ne = NOW()
        WHERE kerkesa_udhetimi.status = 'cancelled'
        RETURNING udhetimi_id
      `;
      if (rows.length === 0) {
        const current = await lexoKerkesen(id, profile.id);
        if (current?.status === "pending" || current?.status === "accepted") {
          return Response.json({ ok: true });
        }
        return Response.json({ error: "Nuk ka vende të lira." }, { status: 409 });
      }
      return Response.json({ ok: true });
    }

    if (body.veprimi === "prano") {
      if (profile.roli !== "shofer") return Response.json({ error: "Vetëm shoferi mund të pranojë." }, { status: 403 });
      if (!body.udhetariId || !/^\d+$/.test(body.udhetariId)) {
        return Response.json({ error: "ID-ja e kërkesës është e pavlefshme." }, { status: 400 });
      }
      const owner = await sql`
        SELECT shofer_id FROM udhetimet WHERE id = ${id}
      `;
      if (!owner[0] || owner[0].shofer_id !== profile.id) {
        return Response.json({ error: "Nuk je pronari i këtij udhëtimi." }, { status: 403 });
      }
      const currentRequest = await lexoKerkesen(id, body.udhetariId);
      if (currentRequest?.status === "accepted") {
        return Response.json(
          { error: "Kërkesa është pranuar më parë.", idempotent: true },
          { status: 409 },
        );
      }
      if (udhetim.vende <= 0) {
        return Response.json(
          { error: "Nuk ka vende të lira." },
          { status: 409 },
        );
      }
      const [rows] = await sql.transaction([
        sql`
          WITH pending_request AS MATERIALIZED (
            SELECT udhetimi_id, udhetari_id
            FROM kerkesa_udhetimi
            WHERE udhetimi_id = ${id}
              AND udhetari_id = ${body.udhetariId}
              AND status = 'pending'
              AND EXISTS (
                SELECT 1
                FROM udhetimet
                WHERE id = ${id} AND shofer_id = ${profile.id}
              )
            FOR UPDATE
          ),
          trip_update AS (
            UPDATE udhetimet
            SET vende = vende - 1
            WHERE id = ${id}
              AND vende > 0
              AND EXISTS (SELECT 1 FROM pending_request)
            RETURNING id
          ),
          accepted_request AS (
            UPDATE kerkesa_udhetimi k
            SET status = 'accepted', perditesuar_ne = NOW()
            FROM pending_request p
            WHERE k.udhetimi_id = p.udhetimi_id
              AND k.udhetari_id = p.udhetari_id
              AND EXISTS (SELECT 1 FROM trip_update)
            RETURNING k.udhetimi_id
          )
          SELECT udhetimi_id FROM accepted_request
        `,
        sql`
          INSERT INTO njoftimet (
            kerkesa_id, udhetimi_id, udhetari_id, lloji, aktori_emri
          )
          SELECT k.id, k.udhetimi_id, k.udhetari_id, 'accepted', ${profile.emri}
          FROM kerkesa_udhetimi k
          WHERE k.udhetimi_id = ${id}
            AND k.udhetari_id = ${body.udhetariId}
            AND k.status = 'accepted'
          ON CONFLICT (kerkesa_id, lloji) DO NOTHING
        `,
      ]);
      if (rows.length === 0) return Response.json({ error: "Nuk kishte kërkesë ose nuk ka vende." }, { status: 409 });
      return Response.json({ ok: true });
    }

    if (body.veprimi === "anulo") {
      const targetUserId = profile.roli === "udhetar" ? profile.id : body.udhetariId;
      if (!targetUserId || !/^\d+$/.test(targetUserId)) {
        return Response.json({ error: "ID-ja e kërkesës është e pavlefshme." }, { status: 400 });
      }
      const current = await lexoKerkesen(id, targetUserId);
      if (!current) {
        return Response.json({ error: "Nuk ka kërkesë për të anuluar." }, { status: 404 });
      }
      if (profile.roli !== "udhetar" && profile.roli !== "shofer") {
        return Response.json({ error: "Nuk ke leje." }, { status: 403 });
      }
      if (profile.roli === "udhetar" && current.udhetariId !== profile.id) {
        return Response.json({ error: "Mund të anulosh vetëm kërkesën tënde." }, { status: 403 });
      }
      if (profile.roli === "shofer") {
        const owner = await sql`SELECT shofer_id FROM udhetimet WHERE id = ${id}`;
        if (!owner[0] || owner[0].shofer_id !== profile.id) {
          return Response.json({ error: "Nuk je pronari i këtij udhëtimi." }, { status: 403 });
        }
      }
      const updated = await sql`
        WITH old_request AS (
          SELECT udhetimi_id, udhetari_id, status
          FROM kerkesa_udhetimi
          WHERE udhetimi_id = ${id}
            AND udhetari_id = ${targetUserId}
            AND status IN ('pending', 'accepted')
          FOR UPDATE
        ),
        cancelled_request AS (
          UPDATE kerkesa_udhetimi
          SET status = 'cancelled', perditesuar_ne = NOW()
          FROM old_request o
          WHERE kerkesa_udhetimi.udhetimi_id = o.udhetimi_id
            AND kerkesa_udhetimi.udhetari_id = o.udhetari_id
          RETURNING kerkesa_udhetimi.udhetimi_id, o.status AS old_status
        ),
        restored_seat AS (
          UPDATE udhetimet u
          SET vende = u.vende + 1
          FROM cancelled_request c
          WHERE u.id = c.udhetimi_id
            AND c.old_status = 'accepted'
          RETURNING u.id
        )
        SELECT udhetimi_id FROM cancelled_request
      `;
      if (updated.length === 0) return Response.json({ error: "Kërkesa nuk mund të anulohet." }, { status: 409 });
      return Response.json({ ok: true });
    }

    return Response.json({ error: "Veprim i panjohur." }, { status: 400 });
  } catch (error) {
    console.error("Operacioni i kërkesës dështoi.", error);
    return Response.json({ error: "Dështoi ruajtja." }, { status: 503 });
  }
}
