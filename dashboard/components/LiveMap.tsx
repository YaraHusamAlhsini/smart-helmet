"use client";

import "leaflet/dist/leaflet.css";
import type { PathOptions } from "leaflet";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import type { MapRider, RiderStatus } from "../lib/types";

const STYLES: Record<RiderStatus, PathOptions> = {
  normal: { color: "#ffffff", weight: 3, fillColor: "#0951a8", fillOpacity: 1 },
  low_battery: { color: "#ffffff", weight: 3, fillColor: "#f59e0b", fillOpacity: 1 },
  sos: { color: "#0951a8", weight: 4, fillColor: "#d9ef76", fillOpacity: 1 },
};

const RADIUS: Record<RiderStatus, number> = {
  normal: 10,
  low_battery: 10,
  sos: 14,
};

type LiveMapProps = {
  riders?: MapRider[];
};

export default function LiveMap({ riders = [] }: LiveMapProps) {
  return (
    <MapContainer
      center={[32.0728, 36.088]}
      zoom={13}
      className="h-full w-full rounded-3xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {riders.map((r) => (
        <CircleMarker
          key={r.deviceId}
          center={[r.latitude, r.longitude]}
          radius={RADIUS[r.status]}
          pathOptions={STYLES[r.status]}
        >
          <Tooltip
            key={r.status}
            permanent={r.status === "sos"}
            direction="top"
            offset={[0, -14]}
            className={r.status === "sos" ? "sos-tooltip" : ""}
          >
            {r.status === "sos" ? `SOS · ${r.deviceId}` : r.deviceId}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}