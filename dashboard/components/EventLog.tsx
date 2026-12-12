"use client";

import type { FleetEvent } from "../lib/types";
import { useFleet } from "./FleetProvider";

const DOT: Record<FleetEvent["kind"], string> = {
  sos: "bg-brand",
  sos_resolved: "bg-olive",
  low_battery: "bg-amber-500",
};

function timeOf(ms: number) {
  return new Date(ms).toLocaleTimeString("en-GB", { timeZone: "Asia/Amman" });
}

export default function EventLog() {
  const { events, status } = useFleet();
  const live = status === "open";

  return (
    <section className="rounded-3xl border border-ink/70 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-medium text-brand">Live event log</h3>
        <span
          className={
            "rounded-full px-3 py-1 text-xs font-medium " +
            (live ? "bg-accent text-ink" : "bg-line text-muted")
          }
        >
          {live ? "Live" : "Offline"}
        </span>
      </div>

      {events.length === 0 ? (
        <p className="mt-4 text-xs text-muted">No events yet</p>
      ) : (
        <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto">
          {events.map((e) => (
            <li key={e.id} className="flex items-start gap-3">
              <span className="w-16 shrink-0 text-xs tabular-nums text-muted">
                {timeOf(e.time)}
              </span>
              <span className={"mt-1.5 h-2 w-2 shrink-0 rounded-full " + DOT[e.kind]} />
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">{e.title}</p>
                <p className="truncate text-xs text-muted">{e.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}