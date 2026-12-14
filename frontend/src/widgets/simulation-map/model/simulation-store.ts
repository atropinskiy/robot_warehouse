import type {
  RobotSnapshotDto,
  SimulationSnapshotEvent,
  SimulationTickEvent,
} from "@robot-warehouse/common-types/socket";
import { create } from "zustand";

export type SimulationState = {
  simulationRunId: string | null;
  robotIds: string[];
  robots: Record<string, RobotSnapshotDto>;
};

export const initialSimulationState: SimulationState = {
  simulationRunId: null,
  robotIds: [],
  robots: {},
};

/** Снимок полностью заменяет состояние: приходит при (пере)подключении. */
export function applySnapshot(event: SimulationSnapshotEvent): SimulationState {
  return {
    simulationRunId: event.simulationRunId,
    robotIds: event.robots.map((robot) => robot.id),
    robots: Object.fromEntries(event.robots.map((robot) => [robot.id, robot])),
  };
}

/**
 * Тик обновляет только изменившихся роботов; остальные сохраняют ссылки,
 * поэтому их маркеры на карте не перерисовываются.
 * Тики чужого запуска и неизвестные роботы игнорируются до следующего снимка.
 */
export function applyTick(
  state: SimulationState,
  event: SimulationTickEvent,
): SimulationState {
  if (event.simulationRunId !== state.simulationRunId) return state;

  const known = event.changedRobots.filter((robot) => robot.id in state.robots);
  if (known.length === 0) return state;

  const robots = { ...state.robots };
  for (const robot of known)
    robots[robot.id] = { ...robots[robot.id], ...robot };
  return { ...state, robots };
}

type SimulationStore = SimulationState & {
  onSnapshot: (event: SimulationSnapshotEvent) => void;
  onTick: (event: SimulationTickEvent) => void;
};

export const useSimulationStore = create<SimulationStore>((set) => ({
  ...initialSimulationState,
  onSnapshot: (event) => set(applySnapshot(event)),
  onTick: (event) => set((state) => applyTick(state, event)),
}));
