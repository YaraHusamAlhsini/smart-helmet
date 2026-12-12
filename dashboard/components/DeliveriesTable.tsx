"use client";

import {
  MOCK_DELIVERIES,
  deliveryStatus,
  profileOf,
  type DeliveryStatus,
} from "../lib/mockFleet";
import { useFleet } from "./FleetProvider";

const PILL: Record<DeliveryStatus, { label: string; className: string }> = {
  on_the_way: { label: "On the way", className: "bg-accent text-ink" },
  awaiting_pickup: { label: "Awaiting Pickup", className: "bg-amber-100 text-amber-900" },
  delivered: { label: "Delivered", className: "bg-panel-green text-ink-blue" },
  alert: { label: "Alert", className: "bg-brand text-white" },
};

function timeOf(ms: number) {
  return new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Amman" });
}

export default function DeliveriesTable() {
  const { riders, sos, selectedId, selectRider } = useFleet();

  return (
    <section className="rounded-3xl border border-ink/70 bg-white p-5">
      <div className="mb-3 flex items-center gap-3">
        <h3 className="text-base font-medium text-brand">Active deliveries</h3>
        <span className="rounded-full bg-background px-2 py-0.5 text-xs text-muted">
          {MOCK_DELIVERIES.length}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-2 font-normal">Order ID</th>
              <th className="py-2 font-normal">Rider</th>
              <th className="py-2 font-normal">Status</th>
              <th className="py-2 font-normal">ETA</th>
              <th className="py-2 font-normal">Updated</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_DELIVERIES.map((d) => {
              const status = deliveryStatus(d, Boolean(sos[d.deviceId]));
              const pill = PILL[status];
              const rider = riders[d.deviceId];
              const selected = selectedId === d.deviceId;

              return (
                <tr
                  key={d.orderId}
                  onClick={() => selectRider(d.deviceId)}
                  className={
                    "cursor-pointer border-t border-line " +
                    (selected ? "bg-panel-green/50" : "")
                  }
                >
                  <td className="py-3 font-medium text-brand">{d.orderId}</td>
                  <td className="py-3 text-ink">{profileOf(d.deviceId).name}</td>
                  <td className="py-3">
                    <span
                      className={
                        "rounded-full px-3 py-1 text-xs font-medium " + pill.className
                      }
                    >
                      {pill.label}
                    </span>
                  </td>
                  <td className="py-3 text-ink">{status === "alert" ? "—" : d.eta}</td>
                  <td className="py-3 text-muted">
                    {rider ? timeOf(rider.updatedAt) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 flex justify-between text-xs text-muted">
        <span>
          Showing {MOCK_DELIVERIES.length} of {MOCK_DELIVERIES.length} deliveries
        </span>
        <span>Auto-updates every 2 seconds</span>
      </p>
    </section>
  );
}