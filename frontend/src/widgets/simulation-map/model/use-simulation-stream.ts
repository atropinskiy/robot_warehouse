"use client";

import { SimulationSocketEvent } from "@robot-warehouse/common-types/socket";
import { useEffect } from "react";

import { socket } from "@/shared/api";

import { useSimulationStore } from "./simulation-store";

/** Подписывает стор симуляции на события сокета на время жизни компонента. */
export function useSimulationStream(): void {
  useEffect(() => {
    const { onSnapshot, onTick } = useSimulationStore.getState();

    socket.on(SimulationSocketEvent.snapshot, onSnapshot);
    socket.on(SimulationSocketEvent.tick, onTick);

    return () => {
      socket.off(SimulationSocketEvent.snapshot, onSnapshot);
      socket.off(SimulationSocketEvent.tick, onTick);
    };
  }, []);
}
