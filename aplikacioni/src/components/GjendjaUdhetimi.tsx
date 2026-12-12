"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Njoftimet from "@/components/Njoftimet";

type Profile = { id: string; emri: string; roli: "udhetar" | "shofer" };
type Trip = {
  id: string;
  nisja: string;
  destinacioni: string;
  ora: string;
  vendtakimi: string;
  vende: number;
};
type Request = {
  udhetimiId: string;
  udhetariId: string;
  udhetariEmri: string;
  status: "pending" | "accepted" | "cancelled";
};

export default function GjendjaUdhetimi({ id }: { id: string }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [request, setRequest] = useState<Request | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [error, setError] = useState("");
  const [offline, setOffline] = useState(false);
  const [pending, setPending] = useState(false);
  const [veprimiMesazh, setVeprimiMesazh] = useState("");
  const leximiNeProgres = useRef(false);
  const veprimiNeProgres = useRef(false);

  const refresh = useCallback(async () => {
    if (leximiNeProgres.current || veprimiNeProgres.current) return;
    leximiNeProgres.current = true;
    try {
      const response = await fetch(`/api/kerkesa/${id}`, { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        if (response.status === 401) {
          setError("Kyçu me GitHub për të përdorur kërkesat.");
          setOffline(false);
        } else {
          setError(
            response.status >= 500
              ? "Po rilidhemi."
              : body?.error === "Nuk u gjet."
                ? "Nuk u gjet udhëtimi."
                : body?.error ?? "Kërkesa nuk u plotësua.",
          );
          setOffline(response.status >= 500);
        }
        return;
      }
      const data = await response.json();
      setProfile(data.profile);
      setTrip(data.udhetim);
      setRequest(data.kerkesa);
      setRequests(data.kerkesaLista);
      setOffline(false);
      setError("");
    } catch {
      setOffline(true);
      setError("Po rilidhemi.");
    } finally {
      leximiNeProgres.current = false;
    }
  }, [id]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  async function action(veprimi: "kerkjo" | "prano" | "anulo", udhetariId?: string) {
    if (veprimiNeProgres.current) return;
    if (!navigator.onLine) {
      setOffline(true);
      setError("Po rilidhemi · të dhënat mund të jenë të vjetra");
      return;
    }
    veprimiNeProgres.current = true;
    setPending(true);
    setError("");
    setVeprimiMesazh("Po ruhet veprimi…");
    try {
      const response = await fetch(`/api/kerkesa/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ veprimi, udhetariId }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setError(body?.error ?? "Veprimi dështoi.");
        setOffline(false);
        setVeprimiMesazh("");
        return;
      }
      leximiNeProgres.current = false;
      await refresh();
      setVeprimiMesazh(
        veprimi === "kerkjo"
          ? "Kërkesa u dërgua"
          : veprimi === "prano"
            ? "Pranimi u ruajt"
            : "Anulimi u ruajt",
      );
    } catch {
      setOffline(true);
      setError("Po rilidhemi · të dhënat mund të jenë të vjetra");
      setVeprimiMesazh("");
    } finally {
      veprimiNeProgres.current = false;
      setPending(false);
    }
  }

  if (!profile || !trip) {
    return (
      <main className="trip-state">
        <p role="alert">{error || "Po lexon gjendjen nga serveri…"}</p>
        {error === "Kyçu me GitHub për të përdorur kërkesat." && (
          <Link href="/panel">Hyr në llogari</Link>
        )}
      </main>
    );
  }

  const statusLabel =
    request?.status === "accepted"
      ? "Pranuar"
      : request?.status === "pending"
        ? "Në pritje"
        : "Pa kërkesë";

  return (
    <main className="trip-state">
      <Njoftimet />
      <p>
        {profile.emri} · {profile.roli === "shofer" ? "Shofer" : "Udhëtar"}
      </p>
      <h1>Udhëtimi {trip.id}</h1>
      <h2>
        {trip.nisja} → {trip.destinacioni}
      </h2>
      <p>Nisja {trip.ora}</p>
      <p>Vendtakimi: {trip.vendtakimi}</p>
      <p>
        Vende të lira: <strong>{trip.vende}</strong>
      </p>
      <p>
        Statusi: <strong>{trip.vende >= 0 ? "Aktiv" : "Jo aktiv"}</strong>
      </p>

      {profile.roli === "udhetar" ? (
        <section>
          <h2>Kërkesa ime</h2>
          <p>{statusLabel}</p>
          <div className="status-slot">
            {veprimiMesazh ? (
              <p role="status">{veprimiMesazh}</p>
            ) : request?.status === "pending" ? (
              <p>Kërkesa u dërgua</p>
            ) : request?.status === "accepted" ? (
              <p>Vendi u konfirmua</p>
            ) : null}
          </div>
          {request?.status === "pending" || request?.status === "accepted" ? (
            <button
              type="button"
              disabled={pending}
              aria-busy={pending}
              onClick={() => action("anulo")}
            >
              {pending ? "Duke u përpunuar…" : "Anulo kërkesën"}
            </button>
          ) : (
            <button
              type="button"
              disabled={pending || trip.vende === 0}
              aria-busy={pending}
              onClick={() => action("kerkjo")}
            >
              {pending ? "Duke u përpunuar…" : "Kërko një vend"}
            </button>
          )}
        </section>
      ) : (
        <section>
          <h2>Kërkesat e udhëtarëve</h2>
          {requests.length === 0 ? (
            <p>Ende pa kërkesë</p>
          ) : (
            requests.map((item) => (
              <div key={item.udhetariId} className="request-row">
                <p>
                  {item.udhetariEmri}: {item.status === "accepted" ? "U pranua" : "Në pritje"}
                </p>
                {item.status === "accepted" ? (
                  <>
                    <p>Pranimi u ruajt</p>
                    <button
                      type="button"
                      disabled={pending}
                      aria-busy={pending}
                      onClick={() => action("anulo", item.udhetariId)}
                    >
                      {pending ? "Duke u përpunuar…" : "Anulo pranimin"}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={pending || trip.vende === 0}
                    aria-busy={pending}
                    onClick={() => action("prano", item.udhetariId)}
                  >
                    {pending ? "Duke u përpunuar…" : "Prano kërkesën"}
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {error && <p role="alert">{error}</p>}
      <p role="status">
        {offline ? "Offline — nuk u lexua nga serveri" : "Gjendja u lexua nga serveri"}
      </p>
      <p>Përditësim automatik çdo 5 sekonda</p>
    </main>
  );
}