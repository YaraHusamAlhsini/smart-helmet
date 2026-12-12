"use client";

import { profileOf } from "../lib/mockFleet";
import { LOW_BATTERY_THRESHOLD } from "../lib/status";
import { useFleet } from "./FleetProvider";

const GOOD = new Set([
  "operational",
  "connected",
  "active",
  "healthy",
  "calibrated",
  "ready",
]);

function label(value: string) {
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function Chip({ name, value }: { name: string; value: string }) {
  const good = GOOD.has(value.toLowerCase());
  return (
    <div
      className={
        "flex items-center justify-between rounded-xl px-3 py-2 text-xs " +
        (good ? "bg-panel-green text-ink-blue" : "bg-amber-100 text-amber-900")
      }
    >
      <span className="font-medium">{name}</span>
      <span className="flex items-center gap-1.5">
        <span
          className={
            "h-1.5 w-1.5 rounded-full " + (good ? "bg-olive" : "bg-amber-500")
          }
        />
        {label(value)}
      </span>
    </div>
  );
}

function Metric({
  name,
  value,
  unit,
  warn,
}: {
  name: string;
  value: string;
  unit: string;
  warn?: boolean;
}) {
  return (
    <div>
      <p className="text-xs text-muted">{name}</p>
      <p className="mt-1">
        <span
          className={
            "text-3xl font-medium " + (warn ? "text-amber-600" : "text-brand")
          }
        >
          {value}
        </span>
        <span className="ml-1 text-xs text-muted">{unit}</span>
      </p>
    </div>
  );
}

export default function RiderPanel() {
  const { status, riders, sos, diagnostics, selectedId } = useFleet();
  const rider = selectedId ? riders[selectedId] : undefined;

  if (!rider) {
    return (
      <section className="rounded-3xl border border-ink/70 bg-white p-5 text-sm text-muted">
        Waiting for rider data...
      </section>
    );
  }

  const profile = profileOf(rider.deviceId);
  const diag = diagnostics[rider.deviceId];
  const lowBattery = rider.batteryLevel <= LOW_BATTERY_THRESHOLD;
  const hasSos = Boolean(sos[rider.deviceId]);
  const connected = status === "open";

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-3xl border border-ink/70 bg-white p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted">Selected rider</p>
          <span
            className={
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium " +
              (connected ? "bg-accent text-ink" : "bg-line text-muted")
            }
          >
            <span
              className={
                "h-2 w-2 rounded-full " + (connected ? "bg-brand" : "bg-muted")
              }
            />
            {connected ? "Online" : "Offline"}
          </span>
        </div>

        <h2 className="mt-1 text-2xl font-medium text-brand">{profile.name}</h2>
        <p className="text-sm text-muted">
          {profile.code} · {hasSos ? "SOS active" : "On delivery"}
        </p>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-background px-4 py-3 text-sm">
          <span className="font-medium text-ink">{rider.deviceId}</span>
          <span className="text-muted">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3">
          <Metric name="Battery" value={String(rider.batteryLevel)} unit="%" warn={lowBattery} />
          <Metric name="Speed" value={String(rider.speed)} unit="km/h" />
          <Metric name="Helmet Temperature" value={String(rider.temperature)} unit="°C" />
        </div>

        {lowBattery ? (
          <p className="mt-4 rounded-xl bg-amber-100 px-3 py-2 text-xs text-amber-900">
            Low battery warning: {rider.batteryLevel}% remaining
          </p>
        ) : null}
      </section>

      <section className="rounded-3xl border border-line bg-white p-5">
        <p className="mb-3 text-base font-medium text-brand">Hardware diagnostics</p>
        {diag ? (
          <div className="grid grid-cols-2 gap-2">
            <Chip name="MPU6050" value={diag.components["mpu6050"] ?? "unknown"} />
            <Chip name="Bluetooth" value={diag.components["bluetooth"] ?? "unknown"} />
            <Chip name="Microphone" value={diag.components["microphone"] ?? "unknown"} />
            <Chip name="Overall" value={diag.status} />
          </div>
        ) : (
          <p className="text-xs text-muted">Waiting for diagnostics...</p>
        )}
      </section>
    </div>
  );
}