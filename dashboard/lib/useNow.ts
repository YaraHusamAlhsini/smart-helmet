"use client";

import { useEffect, useState } from "react";

export function useNow(intervalMs = 1000): number | null {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs]);

  return now;
}

export function ago(from: number, now: number | null): string {
  if (now === null) return "";
  const s = Math.max(0, Math.round((now - from) / 1000));
  if (s < 60) return `${s} sec ago`;
  return `${Math.floor(s / 60)} min ago`;
}