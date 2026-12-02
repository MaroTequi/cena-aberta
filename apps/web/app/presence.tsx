"use client";
import { useEffect, useState } from "react";

type Person = { username: string; name: string };

function watchVisible(run: (signal: AbortSignal) => Promise<void>) {
  let request: AbortController | undefined;
  async function tick() {
    request?.abort();
    if (document.hidden) return;
    request = new AbortController();
    await run(request.signal).catch(() => {});
  }
  void tick();
  const timer = window.setInterval(tick, 30_000);
  document.addEventListener("visibilitychange", tick);
  return () => {
    request?.abort();
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
}

export function PresenceHeartbeat() {
  useEffect(
    () =>
      watchVisible(async (signal) => {
        await fetch("/api/v1/presence", { method: "PUT", signal });
      }),
    [],
  );
  return null;
}

export function useOnlinePeople(room = "") {
  const [people, setPeople] = useState<Person[]>([]);
  useEffect(() => {
    setPeople([]);
    return watchVisible(async (signal) => {
      try {
        const response = await fetch("/api/v1/presence?room=" + encodeURIComponent(room), {
          cache: "no-store",
          signal,
        });
        if (!response.ok) throw Error();
        const data: Person[] = await response.json();
        if (!signal.aborted) setPeople(data);
      } catch {
        if (!signal.aborted) setPeople([]);
      }
    });
  }, [room]);
  return people;
}

export function OnlineBadge() {
  return (
    <small className="friend-badge">
      <span aria-hidden="true">● </span>Online
    </small>
  );
}
