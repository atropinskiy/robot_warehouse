import type {
  GridPositionDto,
  RobotDirection,
  RobotIdDto,
  RobotModel,
  RobotState,
} from "./robot";
import type { WarehouseIdDto } from "./warehouse";

/** Длительность одного тика симуляции: за тик робот проходит одну клетку. */
export const SIMULATION_TICK_MS = 500;

export const SimulationSocketEvent = {
  tick: "simulation.tick",
  snapshot: "simulation.snapshot",
} as const;

export type RobotTickDto = {
  id: RobotIdDto;
  state: RobotState;
  lastReachedCell: GridPositionDto;
  facingDirection: RobotDirection;
};

export type RobotSnapshotDto = RobotTickDto & {
  name: string;
  model: RobotModel;
};

type SimulationCursorDto = {
  warehouseId: WarehouseIdDto;
  simulationRunId: string;
  /** Увеличивается на один за каждый тик в пределах запуска. */
  tickNumber: number;
};

export type SimulationTickEvent = SimulationCursorDto & {
  /** Состояния изменившихся роботов. На тике без изменений массив пуст. */
  changedRobots: RobotTickDto[];
};

export type SimulationSnapshotEvent = SimulationCursorDto & {
  robots: RobotSnapshotDto[];
};

export type ServerToClientEvents = {
  [SimulationSocketEvent.tick]: (event: SimulationTickEvent) => void;
  [SimulationSocketEvent.snapshot]: (event: SimulationSnapshotEvent) => void;
};
