import type {
  RobotSnapshotDto,
  SimulationSnapshotEvent,
  SimulationTickEvent,
} from "@robot-warehouse/common-types/socket";
import { describe, expect, it } from "vitest";

import {
  applySnapshot,
  applyTick,
  initialSimulationState,
} from "./simulation-store";

const robot = (id: string, x: number): RobotSnapshotDto => ({
  id,
  name: id,
  model: "mule",
  state: "moving",
  facingDirection: "right",
  lastReachedCell: { x, y: 0 },
});

const cursor = { warehouseId: "demo", simulationRunId: "run-1" };

const snapshot: SimulationSnapshotEvent = {
  ...cursor,
  tickNumber: 1,
  robots: [robot("a", 0), robot("b", 5)],
};

const tick = (
  changedRobots: SimulationTickEvent["changedRobots"],
  simulationRunId = "run-1",
): SimulationTickEvent => ({
  ...cursor,
  simulationRunId,
  tickNumber: 2,
  changedRobots,
});

describe("simulation store", () => {
  it("снимок заменяет состояние", () => {
    const state = applySnapshot(snapshot);

    expect(state.simulationRunId).toBe("run-1");
    expect(state.robotIds).toEqual(["a", "b"]);
    expect(state.robots.b.lastReachedCell).toEqual({ x: 5, y: 0 });
  });

  it("тик обновляет только изменившихся роботов", () => {
    const before = applySnapshot(snapshot);
    const moved = {
      id: "a",
      state: "moving",
      facingDirection: "right",
      lastReachedCell: { x: 1, y: 0 },
    } as const;

    const after = applyTick(before, tick([moved]));

    expect(after.robots.a.lastReachedCell).toEqual({ x: 1, y: 0 });
    expect(after.robots.a.name).toBe("a");
    expect(after.robots.b).toBe(before.robots.b);
    expect(after.robotIds).toBe(before.robotIds);
  });

  it("тик без изменений не меняет состояние", () => {
    const before = applySnapshot(snapshot);

    expect(applyTick(before, tick([]))).toBe(before);
  });

  it("тик до снимка или из другого запуска игнорируется", () => {
    const before = applySnapshot(snapshot);

    expect(applyTick(initialSimulationState, tick([robot("a", 1)]))).toBe(
      initialSimulationState,
    );
    expect(applyTick(before, tick([robot("a", 1)], "run-2"))).toBe(before);
  });
});
