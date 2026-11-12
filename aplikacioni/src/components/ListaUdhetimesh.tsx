"use client";

import { useState } from "react";
import { ruajPreferimin } from "@/app/actions";
import type { Udhetim } from "@/lib/udhetimet";
import { KartaUdhetimi } from "./KartaUdhetimi";

interface Props {
  udhetimet: Udhetim[];
  preferimetFillestare: string[];
  numeriFillestar: number;
}

export function ListaUdhetimesh({ udhetimet, preferimetFillestare, numeriFillestar }: Props) {
  const [preferimet, setPreferimet] = useState(() => new Set(preferimetFillestare));
  const [numeri, setNumeri] = useState(numeriFillestar);

  async function ruaj(id: string): Promise<{ ok: boolean; loginRequired?: boolean }> {
    setPreferimet((current) => new Set(current).add(id));
    setNumeri((current) => current + 1);

    let result: Awaited<ReturnType<typeof ruajPreferimin>>;
    try {
      result = await ruajPreferimin(id);
    } catch {
      result = { ok: false, reason: "server" };
    }

    if (!result.ok) {
      setPreferimet((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
      setNumeri((current) => Math.max(0, current - 1));
      return { ok: false, loginRequired: result.reason === "hyr" };
    }
    if (!result.inserted) setNumeri((current) => Math.max(0, current - 1));
    return { ok: true };
  }

  return (
    <section>
      <p aria-live="polite">Të preferuarat: {numeri}</p>
      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi
              key={udhetim.id}
              udhetim={udhetim}
              isSaved={preferimet.has(udhetim.id)}
              onSave={ruaj}
            />
          ))}
        </div>
      )}
    </section>
  );
}