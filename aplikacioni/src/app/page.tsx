import Link from "next/link";
import { ListaUdhetimesh } from "@/components/ListaUdhetimesh";
import { Vendndodhja } from "@/components/Vendndodhja";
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
        <p role="alert">Nuk u lidh\u00ebm me databaz\u00ebn. Provo p\u00ebrs\u00ebri.</p>
        <a className="action" href="/">Provo p\u00ebrs\u00ebri</a>
      </main>
    );
  }

  return (
    <main>
      <h1>RideShare \u00b7 Udh\u00ebtimet p\u00ebr AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon \u00b7 t\u00eb dh\u00ebna fiktive p\u00ebr ushtrime</p>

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
