"use client";

import { GRID_SIZE } from "@/entities/warehouse";
import { useElementWidth } from "@/shared/lib/useElementWidth";
import { Text, VStack } from "@/shared/ui";
import { calcCellSize, GridCanvas } from "@/shared/ui/grid-canvas";

import { useSimulationStore } from "../model/simulation-store";
import { useSimulationStream } from "../model/use-simulation-stream";
import { RobotMarker } from "./robot-marker";

/** Карта склада, по которой роботы ездят по данным с сервера в реальном времени. */
export function SimulationMap() {
  useSimulationStream();
  const robotIds = useSimulationStore((state) => state.robotIds);

  const { ref, width } = useElementWidth<HTMLDivElement>();
  const cellSize = calcCellSize(width, GRID_SIZE);

  return (
    <VStack gap="md">
      <div ref={ref} className="w-full max-w-250">
        <div className="relative w-fit">
          <GridCanvas
            cols={GRID_SIZE}
            rows={GRID_SIZE}
            cellSize={cellSize}
            cells={[]}
          />
          {robotIds.map((id) => (
            <RobotMarker key={id} robotId={id} cellSize={cellSize} />
          ))}
        </div>
      </div>
      {robotIds.length === 0 && (
        <Text tone="muted" variant="caption">
          Ожидание данных симуляции…
        </Text>
      )}
    </VStack>
  );
}
