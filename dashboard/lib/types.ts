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
  
  export type Rider = {
    deviceId: string;
    latitude: number;
    longitude: number;
    speed: number;
    temperature: number;
    batteryLevel: number;
    updatedAt: number;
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