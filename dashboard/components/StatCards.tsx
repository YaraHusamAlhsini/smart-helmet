"use client";

import { FLEET_SIZE, MOCK_DELIVERIES, deliveryStatus } from "../lib/mockFleet";
import { LOW_BATTERY_THRESHOLD } from "../lib/status";
import { useFleet } from "./FleetProvider";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function Card({
  title,
  value,
  note,
  highlight,
}: {
  title: string;
  value: string;
  note: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        "rounded-2xl border px-5 py-4 " +
        (highlight ? "border-accent bg-accent" : "border-ink/70 bg-white")
      }
    >
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-3xl font-medium text-brand">{value}</span>
        <span className="text-xs text-muted">{note}</span>
      </p>
    </div>
  );
}

export default function StatCards() {
  const { riders, sos } = useFleet();
  const list = Object.values(riders);

  const sosCount = Object.keys(sos).length;
  const lowCount = list.filter((r) => r.batteryLevel <= LOW_BATTERY_THRESHOLD).length;

  const statuses = MOCK_DELIVERIES.map((d) => deliveryStatus(d, Boolean(sos[d.deviceId])));
  const onTheWay = statuses.filter((s) => s === "on_the_way").length;
  const awaiting = statuses.filter((s) => s === "awaiting_pickup").length;

  return (
    <div className="grid grid-cols-3 gap-4">
      <Card title="Active riders" value={String(list.length)} note={`of ${FLEET_SIZE} online`} />
      <Card title="Deliveries on the way" value={String(onTheWay)} note={`${awaiting} awaiting pickup`} />
      <Card
        title="Needs attention"
        value={pad(sosCount + lowCount)}
        note={`${sosCount} SOS · ${lowCount} low battery`}
        highlight
      />
    </div>
  );
}