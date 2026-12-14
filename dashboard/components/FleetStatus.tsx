"use client";

import { useFleet } from "./FleetProvider";

export default function FleetStatus() {
  const { status, riders } = useFleet();
  const online = status === "open";
  const count = Object.keys(riders).length;

  return (
    <>
      <span
        className={
          "flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium " +
          (online ? "bg-accent text-ink" : "bg-white/20 text-white")
        }
      >
        <span
          className={
            "h-2.5 w-2.5 rounded-full " + (online ? "bg-brand" : "bg-white/70")
          }
        />
        {online ? "Fleet online" : "Reconnecting..."}
      </span>
      <span className="text-sm">{count} active riders</span>
    </>
  );
}