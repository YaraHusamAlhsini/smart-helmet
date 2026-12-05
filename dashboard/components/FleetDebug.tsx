"use client";

import { useFleetSocket } from "../lib/useFleetSocket";

export default function FleetDebug() {
  const { status, riders } = useFleetSocket();
  const list = Object.values(riders);

  return (
    <div className="mt-4 rounded-2xl border border-line bg-white p-4 text-sm">
      <p className="font-medium text-ink">
        Connection: <span className="text-brand">{status}</span> · Riders:{" "}
        {list.length}
      </p>
      <ul className="mt-2 space-y-1 text-muted">
        {list.map((r) => (
          <li key={r.deviceId}>
            {r.deviceId} · {r.latitude.toFixed(5)}, {r.longitude.toFixed(5)} ·{" "}
            {r.speed} km/h · battery {r.batteryLevel}%
          </li>
        ))}
      </ul>
    </div>
  );
}