"use client";

import { useMemo } from "react";
import { riderStatus } from "../lib/status";
import type { MapRider } from "../lib/types";
import { useFleetSocket } from "../lib/useFleetSocket";
import { useSmoothPositions } from "../lib/useSmoothPositions";
import MapPanel from "./MapPanel";

export default function LiveFleet() {
  const { riders, sos } = useFleetSocket();
  const list = useMemo(() => Object.values(riders), [riders]);
  const smooth = useSmoothPositions(list);

  const mapRiders: MapRider[] = smooth.map((r) => ({
    ...r,
    status: riderStatus(r, Boolean(sos[r.deviceId])),
  }));

  return <MapPanel riders={mapRiders} />;
}