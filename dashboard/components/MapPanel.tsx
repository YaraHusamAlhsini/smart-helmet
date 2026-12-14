"use client";

import dynamic from "next/dynamic";
import type { MapRider } from "../lib/types";

const LiveMap = dynamic(() => import("./LiveMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center text-muted">
      Loading map...
    </div>
  ),
});

type MapPanelProps = {
  riders?: MapRider[];
};

export default function MapPanel({ riders = [] }: MapPanelProps) {
  return (
    <div className="h-[480px] overflow-hidden rounded-3xl border border-line bg-white">
      <LiveMap riders={riders} />
    </div>
  );
}