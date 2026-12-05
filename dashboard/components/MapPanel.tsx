"use client";

import dynamic from "next/dynamic";

const LiveMap = dynamic(() => import("./LiveMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center text-muted">
      Loading map...
    </div>
  ),
});

export default function MapPanel() {
  return (
    <div className="h-[480px] overflow-hidden rounded-3xl border border-line bg-white">
      <LiveMap />
    </div>
  );
}