"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useFleetSocket } from "../lib/useFleetSocket";

type FleetSocket = ReturnType<typeof useFleetSocket>;

type FleetState = FleetSocket & {
  selectedId: string | null;
  selectRider: (deviceId: string) => void;
};

const FleetContext = createContext<FleetState | null>(null);

export function FleetProvider({ children }: { children: ReactNode }) {
  const socket = useFleetSocket();
  const [chosenId, setChosenId] = useState<string | null>(null);

  const ids = Object.keys(socket.riders).sort();
  const selectedId =
    chosenId && socket.riders[chosenId] ? chosenId : (ids[0] ?? null);

  const value: FleetState = { ...socket, selectedId, selectRider: setChosenId };

  return <FleetContext.Provider value={value}>{children}</FleetContext.Provider>;
}

export function useFleet(): FleetState {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error("useFleet must be used inside FleetProvider");
  return ctx;
}