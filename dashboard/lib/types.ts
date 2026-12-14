export type TelemetryData = {
  latitude: number;
  longitude: number;
  speed: number;
  temperature: number;
  batteryLevel: number;
};

export type TelemetryMessage = {
  type: "telemetry";
  deviceId: string;
  timestamp: number;
  data: TelemetryData;
};

export type SosMessage = {
  type: "sos";
  deviceId: string;
  timestamp: number;
  status: "triggered" | "resolved";
  location: { latitude: number; longitude: number };
};

export type Rider = {
  deviceId: string;
  latitude: number;
  longitude: number;
  speed: number;
  temperature: number;
  batteryLevel: number;
  updatedAt: number;
};

export type RiderStatus = "normal" | "low_battery" | "sos";
export type MapRider = Rider & { status: RiderStatus };

export type SosAlert = {
  deviceId: string;
  triggeredAt: number;
  latitude: number;
  longitude: number;
  acknowledged: boolean;
};

export type FleetEvent = {
  id: string;
  time: number;
  kind: "sos" | "sos_resolved" | "low_battery";
  deviceId: string;
  title: string;
  detail: string;
};

export function isTelemetryMessage(value: unknown): value is TelemetryMessage {
  if (typeof value !== "object" || value === null) return false;
  const msg = value as Record<string, unknown>;

  if (msg.type !== "telemetry") return false;
  if (typeof msg.deviceId !== "string") return false;
  if (typeof msg.timestamp !== "number") return false;

  const data = msg.data as Record<string, unknown> | null | undefined;
  return (
    typeof data === "object" &&
    data !== null &&
    typeof data.latitude === "number" &&
    typeof data.longitude === "number" &&
    typeof data.speed === "number" &&
    typeof data.temperature === "number" &&
    typeof data.batteryLevel === "number"
  );
}

export function isSosMessage(value: unknown): value is SosMessage {
  if (typeof value !== "object" || value === null) return false;
  const msg = value as Record<string, unknown>;

  if (msg.type !== "sos") return false;
  if (typeof msg.deviceId !== "string") return false;
  if (typeof msg.timestamp !== "number") return false;
  if (msg.status !== "triggered" && msg.status !== "resolved") return false;

  const loc = msg.location as Record<string, unknown> | null | undefined;
  return (
    typeof loc === "object" &&
    loc !== null &&
    typeof loc.latitude === "number" &&
    typeof loc.longitude === "number"
  );
}
export type DiagnosticsMessage = {
  type: "diagnostics";
  deviceId: string;
  timestamp: number;
  status: string;
  components: Record<string, string>;
};

export type Diagnostics = {
  status: string;
  components: Record<string, string>;
  updatedAt: number;
};

export function isDiagnosticsMessage(value: unknown): value is DiagnosticsMessage {
  if (typeof value !== "object" || value === null) return false;
  const msg = value as Record<string, unknown>;

  if (msg.type !== "diagnostics") return false;
  if (typeof msg.deviceId !== "string") return false;
  if (typeof msg.timestamp !== "number") return false;
  if (typeof msg.status !== "string") return false;

  const comps = msg.components;
  if (typeof comps !== "object" || comps === null) return false;
  return Object.values(comps as Record<string, unknown>).every(
    (v) => typeof v === "string"
  );
}