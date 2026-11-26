"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type NotificationDetail = {
  id: string;
  kerkesaId: string;
  udhetimiId: string;
  lloji: "accepted";
  aktoriEmri: string;
  lexuarNe: string | null;
  kerkesaStatus: "pending" | "accepted" | "cancelled";
  udhetariEmri: string;
  nisja: string;
  destinacioni: string;
  ora: string;
  vende: number;
};

export default function DetajetNjoftimit({ id }: { id: string }) {
  const [notification, setNotification] = useState<NotificationDetail | null>(null);
  const [error, setError] = useState("");
  const [markedRead, setMarkedRead] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAndMarkRead() {
      try {
        const response = await fetch(`/api/njoftimet?id=${encodeURIComponent(id)}`, {
          cache: "no-store",
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          if (active) setError(body?.error ?? "Njoftimi nuk u lexua.");
          return;
        }

        const detail = body.notification as NotificationDetail;
        if (active) setNotification(detail);

        const markResponse = await fetch("/api/njoftimet", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: detail.id }),
        });
        const markBody = await markResponse.json().catch(() => null);
        if (!markResponse.ok) {
          if (active) setError(markBody?.error ?? "Njoftimi nuk u shënua si i lexuar.");
          return;
        }

        if (active) {
          setMarkedRead(true);
          setNotification({ ...detail, lexuarNe: detail.lexuarNe ?? new Date().toISOString() });
        }
      } catch {
        if (active) setError("Njoftimi nuk u lexua. Provo përsëri.");
      }
    }

    void loadAndMarkRead();
    return () => {
      active = false;
    };
  }, [id]);

  if (!notification) {
    return (
      <main>
        <p role={error ? "alert" : "status"}>{error || "Po hapet njoftimi…"}</p>
        <Link href="/njoftimet">← Kthehu te njoftimet</Link>
      </main>
    );
  }

  return (
    <main>
      <header>
        <Link href="/">RideShare</Link>
        <Link href="/njoftimet" aria-label="Kthehu te njoftimet">🔔 Njoftimet</Link>
      </header>
      <p>{notification.udhetariEmri} · Udhëtare</p>
      <p>DETAJET · K-{notification.kerkesaId}</p>
      <section>
        <p>KËRKESA K-{notification.kerkesaId} · UDHËTIMI {notification.udhetimiId}</p>
        <h1>Kërkesa e {notification.udhetariEmri}</h1>
        <p>{notification.nisja} → {notification.destinacioni} · {notification.ora}</p>
        <p>Statusi: <strong>{notification.kerkesaStatus === "accepted" ? "U pranua" : notification.kerkesaStatus}</strong></p>
        <p>Vende të lira: {notification.vende}</p>
        {markedRead && <p role="status">Njoftimi N-{notification.id} u shënua si i lexuar.</p>}
        {error && <p role="alert">{error}</p>}
        <Link href="/njoftimet">← Kthehu te njoftimet</Link>
      </section>
      <p>Gjendja u lexua nga serveri</p>
      <p>ID-ja lidh njoftimin me kërkesën</p>
    </main>
  );
}
