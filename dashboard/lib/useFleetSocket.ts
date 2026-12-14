"use client";

import { useCallback, useEffect, useState } from "react";
import { LOW_BATTERY_THRESHOLD } from "./status";
import {
  isDiagnosticsMessage,
  isSosMessage,
  isTelemetryMessage,
  type Diagnostics,
  type FleetEvent,
  type Rider,
  type SosAlert,
} from "./types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:8090";
const RECONNECT_DELAY_MS = 2000;
const MAX_EVENTS = 30;

export type ConnectionStatus = "connecting" | "open" | "closed";

let eventCounter = 0;

export function useFleetSocket() {
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [riders, setRiders] = useState<Record<string, Rider>>({});
  const [sos, setSos] = useState<Record<string, SosAlert>>({});
  const [events, setEvents] = useState<FleetEvent[]>([]);
  const [diagnostics, setDiagnostics] = useState<Record<string, Diagnostics>>({});

  const acknowledgeSos = useCallback((deviceId: string) => {
    setSos((prev) =>
      prev[deviceId]
        ? { ...prev, [deviceId]: { ...prev[deviceId], acknowledged: true } }
        : prev
    );
  }, []);

  useEffect(() => {
    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const lowBattery = new Set<string>();
    const sosActive = new Set<string>();

    const pushEvent = (e: Omit<FleetEvent, "id" | "time">) => {
      eventCounter += 1;
      const event: FleetEvent = {
        ...e,
        id: String(eventCounter),
        time: Date.now(),
      };
      setEvents((prev) => [event, ...prev].slice(0, MAX_EVENTS));
    };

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

        if (isTelemetryMessage(parsed)) {
          const { deviceId, timestamp, data } = parsed;
          setRiders((prev) => ({
            ...prev,
            [deviceId]: { deviceId, ...data, updatedAt: timestamp * 1000 },
          }));

          if (data.batteryLevel <= LOW_BATTERY_THRESHOLD) {
            if (!lowBattery.has(deviceId)) {
              lowBattery.add(deviceId);
              pushEvent({
                kind: "low_battery",
                deviceId,
                title: "Low battery warning",
                detail: `${deviceId} · Battery ${data.batteryLevel}%`,
              });
            }
          } else {
            lowBattery.delete(deviceId);
          }
          return;
        }

        if (isDiagnosticsMessage(parsed)) {
          const { deviceId, timestamp, status: diagStatus, components } = parsed;
          setDiagnostics((prev) => ({
            ...prev,
            [deviceId]: {
              status: diagStatus,
              components,
              updatedAt: timestamp * 1000,
            },
          }));
          return;
        }

        if (isSosMessage(parsed)) {
          const { deviceId, timestamp, status: sosStatus, location } = parsed;

          if (sosStatus === "triggered") {
            setSos((prev) =>
              prev[deviceId]
                ? prev
                : {
                    ...prev,
                    [deviceId]: {
                      deviceId,
                      triggeredAt: timestamp * 1000,
                      latitude: location.latitude,
                      longitude: location.longitude,
                      acknowledged: false,
                    },
                  }
            );
            if (!sosActive.has(deviceId)) {
              sosActive.add(deviceId);
              pushEvent({
                kind: "sos",
                deviceId,
                title: "SOS triggered",
                detail: `${deviceId} · Unacknowledged`,
              });
            }
          } else {
            setSos((prev) => {
              const next = { ...prev };
              delete next[deviceId];
              return next;
            });
            if (sosActive.delete(deviceId)) {
              pushEvent({
                kind: "sos_resolved",
                deviceId,
                title: "SOS resolved",
                detail: deviceId,
              });
            }
          }
        }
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

  return { status, riders, sos, events, diagnostics, acknowledgeSos };
}