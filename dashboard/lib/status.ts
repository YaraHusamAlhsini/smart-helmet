import type { Rider, RiderStatus } from "./types";

export const LOW_BATTERY_THRESHOLD = 20;

export function riderStatus(rider: Rider, hasSos: boolean): RiderStatus {
  if (hasSos) return "sos";
  if (rider.batteryLevel <= LOW_BATTERY_THRESHOLD) return "low_battery";
  return "normal";
}