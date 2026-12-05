"use client";

import { useEffect, useState } from "react";
import { isTelemetryMessage, type Rider } from "./types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8090";
const RECONNECT_DELAY_MS = 2000;

export type ConnectionStatus = "connecting" | "open" | "closed";

export function useFleetSocket() {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [riders, setRiders] = useState<Record<string, Rider>>({});

  useEffect(() => {
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const connect = () => {
      socket = new WebSocket(WS_URL);

      socket.onopen = () => {
        setStatus("open");
        socket?.send(
          JSON.stringify({
            type: "register",
            role: "dashboard",
            deviceId: "DASHBOARD_WEB_001",
            timestamp: Math.floor(Date.now() / 1000),
          })
        );
      };

      socket.onmessage = (event) => {
        let parsed: unknown;
        try {
          parsed = JSON.parse(String(event.data));
        } catch {
          return;
        }
        if (!isTelemetryMessage(parsed)) return;

        const { deviceId, timestamp, data } = parsed;
        setRiders((prev) => ({
          ...prev,
          [deviceId]: { deviceId, ...data, updatedAt: timestamp * 1000 },
        }));
      };

      socket.onclose = () => {
        if (stopped) return;
        setStatus("closed");
        timer = setTimeout(() => {
          setStatus("connecting");
          connect();
        }, RECONNECT_DELAY_MS);
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close();
    };
  }, []);

  return { status, riders };
}