"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type Notification = {
  id: string;
  kerkesaId: string;
  udhetimiId: string;
  lloji: "accepted";
  aktoriEmri: string;
  krijuarNe: string;
  lexuarNe: string | null;
};

export default function Njoftimet({ showList = false }: { showList?: boolean }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<Notification | null>(null);
  const [toastQueue, setToastQueue] = useState<Notification[]>([]);
  const loaded = useRef(false);
  const initialReadFailed = useRef(false);
  const seenIds = useRef(new Set<string>());

  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/njoftimet", { cache: "no-store" });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        if (!loaded.current && response.status >= 500) initialReadFailed.current = true;
        setError(body?.error ?? "Njoftimet nuk u lexuan.");
        return;
      }

      const data = body as { notifications: Notification[]; unreadCount: number };
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setError("");

      const newNotifications = data.notifications.filter(
        (notification) => !seenIds.current.has(notification.id),
      );
      for (const notification of newNotifications) seenIds.current.add(notification.id);
      if ((loaded.current || initialReadFailed.current) && newNotifications.length > 0) {
        setToastQueue((queue) => [...queue, ...newNotifications.reverse()]);
      }
      loaded.current = true;
      initialReadFailed.current = false;
    } catch {
      if (!loaded.current) initialReadFailed.current = true;
      setError("Njoftimet nuk u lexuan. Po provojmë përsëri.");
    }
  }, []);

  useEffect(() => {
    if (!toast && toastQueue.length > 0) {
      setToast(toastQueue[0]);
      setToastQueue((queue) => queue.slice(1));
    }
  }, [toast, toastQueue]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(() => void refresh(), 5000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  return (
    <>
      <header>
        <Link href="/">RideShare</Link>
        <Link href="/njoftimet" aria-label={`${unreadCount} njoftime të palexuara`}>
          🔔 {unreadCount}
        </Link>
      </header>
      {toast && (
        <div role="status" aria-live="polite">
          <strong>{toast.aktoriEmri} e pranoi kërkesën</strong>
          <p>Kërkesa K-{toast.kerkesaId} · udhëtimi {toast.udhetimiId}</p>
          <Link href={`/njoftimet/${toast.id}`}>Hap kërkesën K-{toast.kerkesaId}</Link>
          <button type="button" onClick={() => setToast(null)}>Mbyll</button>
        </div>
      )}
      {showList && (
        <section aria-label="Njoftimet">
          <h1>Njoftimet · {unreadCount} të palexuara</h1>
          {error && <p role="alert">{error}</p>}
          {notifications.length === 0 ? <p>Nuk ka njoftime.</p> : (
            notifications.map((notification) => (
              <article key={notification.id}>
                <p>{notification.lexuarNe ? "I lexuar" : "I palexuar"} · N-{notification.id}</p>
                <p>{notification.aktoriEmri} e pranoi kërkesën</p>
                <p>Kërkesa K-{notification.kerkesaId} · udhëtimi {notification.udhetimiId}</p>
                <Link href={`/njoftimet/${notification.id}`}>
                  Hap kërkesën K-{notification.kerkesaId}
                </Link>
              </article>
            ))
          )}
        </section>
      )}
    </>
  );
}
