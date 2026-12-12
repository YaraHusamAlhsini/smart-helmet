"use client";

import { useEffect, useRef, useState } from "react";
import type { Rider } from "./types";

type Point = { latitude: number; longitude: number };
type Track = { from: Point; to: Point; start: number };

const DURATION_MS = 2000;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function useSmoothPositions(riders: Rider[]): Rider[] {
  const [shown, setShown] = useState<Rider[]>([]);
  const ridersRef = useRef<Rider[]>([]);
  const tracksRef = useRef<Record<string, Track>>({});
  const currentRef = useRef<Record<string, Point>>({});

  useEffect(() => {
    const now = performance.now();
    ridersRef.current = riders;

    for (const r of riders) {
      const target = { latitude: r.latitude, longitude: r.longitude };
      const old = tracksRef.current[r.deviceId];

      if (
        old &&
        old.to.latitude === target.latitude &&
        old.to.longitude === target.longitude
      ) {
        continue;
      }

      const current = currentRef.current[r.deviceId] ?? target;
      tracksRef.current[r.deviceId] = { from: current, to: target, start: now };
    }
  }, [riders]);

  useEffect(() => {
    let frame = 0;

    const tick = () => {
      const now = performance.now();

      const next = ridersRef.current.map((r) => {
        const track = tracksRef.current[r.deviceId];
        if (!track) return r;

        const t = Math.min(1, (now - track.start) / DURATION_MS);
        const point = {
          latitude: lerp(track.from.latitude, track.to.latitude, t),
          longitude: lerp(track.from.longitude, track.to.longitude, t),
        };
        currentRef.current[r.deviceId] = point;
        return { ...r, ...point };
      });

      setShown(next);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return shown;
}