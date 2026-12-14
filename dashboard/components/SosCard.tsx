"use client";

import { profileOf } from "../lib/mockFleet";
import { ago, useNow } from "../lib/useNow";
import { useFleet } from "./FleetProvider";

export default function SosCard() {
  const { sos, riders, acknowledgeSos } = useFleet();
  const now = useNow();

  const alerts = Object.values(sos).sort((a, b) => a.triggeredAt - b.triggeredAt);
  const alert = alerts.find((a) => !a.acknowledged) ?? alerts[0];

  if (!alert) {
    return (
      <section className="rounded-3xl bg-panel-green p-5">
        <p className="text-base font-medium text-ink-blue">No active SOS alerts</p>
        <p className="mt-1 text-xs text-olive-dark">All riders are reporting normally</p>
      </section>
    );
  }

  const profile = profileOf(alert.deviceId);
  const rider = riders[alert.deviceId];

  return (
    <section className="rounded-3xl bg-brand p-5 text-white">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-ink">
          SOS · PRIORITY 01
        </span>
        <span className="text-xs text-white/80">{ago(alert.triggeredAt, now)}</span>
      </div>

      <h3 className="mt-3 text-2xl font-medium">Rider needs assistance</h3>
      <p className="mt-1 text-sm">
        {profile.name} · {profile.code}
        {rider ? ` · Battery ${rider.batteryLevel}%` : ""}
      </p>
      <p className="text-xs text-white/80">
        {alert.latitude.toFixed(5)}, {alert.longitude.toFixed(5)} · SOS triggered
      </p>
      {alerts.length > 1 ? (
        <p className="mt-1 text-xs text-accent">+{alerts.length - 1} more alert(s)</p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={alert.acknowledged}
          onClick={() => acknowledgeSos(alert.deviceId)}
          className="rounded-full bg-accent py-3 text-sm font-medium text-ink disabled:opacity-60"
        >
          {alert.acknowledged ? "Acknowledged" : "Acknowledge"}
        </button>
        <button
          type="button"
          disabled
          title="Calling is not connected yet"
          className="rounded-full bg-white/15 py-3 text-sm font-medium text-white/70"
        >
          Contact rider
        </button>
      </div>
    </section>
  );
}