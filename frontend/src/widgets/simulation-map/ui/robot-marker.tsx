"use client";

import { SIMULATION_TICK_MS } from "@robot-warehouse/common-types/socket";
import Image from "next/image";

import { getRobotSpriteSrc } from "@/shared/config";

import { useSimulationStore } from "../model/simulation-store";

type Props = { robotId: string; cellSize: number };

/**
 * Маркер робота поверх сетки. Подписан только на своего робота:
 * тик с другими роботами его не перерисовывает.
 * Переход между клетками анимируется CSS за время одного тика.
 */
export function RobotMarker({ robotId, cellSize }: Props) {
  const robot = useSimulationStore((state) => state.robots[robotId]);
  if (!robot) return null;

  const { x, y } = robot.lastReachedCell;

  return (
    <Image
      src={getRobotSpriteSrc(robot.model, robot.facingDirection)}
      alt={robot.name}
      title={`${robot.name} (${x}, ${y})`}
      width={cellSize}
      height={cellSize}
      unoptimized
      className="absolute top-0 left-0 ease-linear"
      style={{
        transform: `translate(${x * cellSize}px, ${y * cellSize}px)`,
        transitionProperty: "transform",
        transitionDuration: `${SIMULATION_TICK_MS}ms`,
      }}
    />
  );
}
