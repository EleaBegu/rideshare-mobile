import { lexoUdhetimet } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

// Vetëm të dhënat publike të udhëtimit. Asnjë profil, email ose sesion.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const nisja = searchParams.get("nisja")?.trim().toLowerCase() ?? "";
    const destinacioni = searchParams.get("destinacioni")?.trim().toLowerCase() ?? "";

    const rows = await lexoUdhetimet();
    const filtered =
      nisja || destinacioni
        ? rows.filter(
            (row) =>
              (!nisja || row.nisja.toLowerCase().includes(nisja)) &&
              (!destinacioni || row.destinacioni.toLowerCase().includes(destinacioni)),
          )
        : rows;

    const trips = filtered.map(({ id, nisja: n, destinacioni: d, ora, vendtakimi, vende }) => ({
      id,
      nisja: n,
      destinacioni: d,
      ora,
      vendtakimi,
      vende,
    }));

    return Response.json({ trips }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Lista nuk mund të lexohet tani." }, { status: 503 });
  }
}