import Link from "next/link";
import { ListaUdhetimesh } from "@/components/ListaUdhetimesh";
import { Vendndodhja } from "@/components/Vendndodhja"; // Importimi i komponentit të ri
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";
import { lexoPreferimet } from "@/lib/preferimet";

export const dynamic = "force-dynamic";

export default async function Home() {
  let udhetimet: Udhetim[];
  let preferimet: { total: number; udhetimet: string[] };
  try {
    [udhetimet, preferimet] = await Promise.all([lexoUdhetimet(), lexoPreferimet()]);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>
        <p><Link href="/panel">Hyr / Paneli im</Link></p>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <a className="action" href="/">Provo përsëri</a>
      </main>
    );
  }

  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>

      {/* SEKSIONI I VENDNDODHJES (JAVA 8) */}
      <Vendndodhja />

      <ListaUdhetimesh
        udhetimet={udhetimet}
        preferimetFillestare={preferimet.udhetimet}
        numeriFillestar={preferimet.total}
      />
    </main>
  );
}
