import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let udhetim;
  try {
    udhetim = await gjejUdhetimin(id);
  } catch {
    return (
      <main className="trip-details">
        <h1>RideShare</h1>
        <p role="alert">Nuk u lidhem me databazen. Provo perseri.</p>
        <Link href="/">{"<-"} Kthehu te udhetimet</Link>
      </main>
    );
  }

  if (!udhetim) {
    notFound();
  }

  return (
    <main className="trip-details">
      <h1>
        {udhetim.nisja} {"->"} {udhetim.destinacioni}
      </h1>
      <p>Ora: {udhetim.ora}</p>
      <p>Vendtakimi: {udhetim.vendtakimi}</p>
      <p>Vende: {udhetim.vende}</p>
      <p>
        <Link href={`/udhetimi/${udhetim.id}/kerkesa`}>Kerko vend</Link>
      </p>
      <p>
        <Link href="/">{"<-"} Kthehu te udhetimet</Link>
      </p>
    </main>
  );
}
