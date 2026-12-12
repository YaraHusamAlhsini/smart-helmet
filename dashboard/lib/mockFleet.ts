export type RiderProfile = { code: string; name: string };


export const RIDER_PROFILES: Record<string, RiderProfile> = {
  ESP32_HELMET_001: { code: "R-001", name: "Hajar Yousef" },
  ESP32_HELMET_002: { code: "R-007", name: "Zaid Zabout" },
  ESP32_HELMET_003: { code: "R-012", name: "Khaled Makhadmeh" },
};

export function profileOf(deviceId: string): RiderProfile {
  return RIDER_PROFILES[deviceId] ?? { code: deviceId, name: deviceId };
}

export const FLEET_SIZE = 3;

export type DeliveryStatus =
  | "on_the_way"
  | "awaiting_pickup"
  | "delivered"
  | "alert";

export type Delivery = {
  orderId: string;
  deviceId: string;
  baseStatus: Exclude<DeliveryStatus, "alert">;
  eta: string;
};

export const MOCK_DELIVERIES: Delivery[] = [
  { orderId: "AO-809641", deviceId: "ESP32_HELMET_001", baseStatus: "on_the_way", eta: "10:32 AM" },
  { orderId: "AO-809640", deviceId: "ESP32_HELMET_002", baseStatus: "awaiting_pickup", eta: "10:40 AM" },
  { orderId: "AO-809637", deviceId: "ESP32_HELMET_003", baseStatus: "on_the_way", eta: "10:50 AM" },
];

export function deliveryStatus(d: Delivery, hasSos: boolean): DeliveryStatus {
  return hasSos ? "alert" : d.baseStatus;
}