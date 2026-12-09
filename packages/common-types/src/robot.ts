import { makeBrand, type Brand } from "@robot-warehouse/type-utils";

export { makeBrand, type Brand } from "@robot-warehouse/type-utils";

function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

export type RobotId = Brand<string, "RobotId">;
export type CoordinateX = Brand<number, "CoordinateX">;
export type CoordinateY = Brand<number, "CoordinateY">;

export function makeRobotId(value: string): RobotId {
  return makeBrand<string, "RobotId">(value);
}

export function isRobotId(value: unknown): value is RobotId {
  return typeof value === "string" && value.trim().length > 0;
}

export type RobotIdDto = string;

export function fromRobotIdDto(value: RobotIdDto): RobotId {
  return makeRobotId(value);
}

export function toRobotIdDto(value: RobotId): RobotIdDto {
  return value;
}

export type GridPosition = {
  x: CoordinateX;
  y: CoordinateY;
};

export type RobotBase = {
  id: RobotId;
  position: GridPosition;
};

export type GridPositionDto = {
  x: number;
  y: number;
};

export function fromGridPositionDto(position: GridPositionDto): GridPosition {
  return {
    x: makeBrand<number, "CoordinateX">(position.x),
    y: makeBrand<number, "CoordinateY">(position.y),
  };
}

export function toGridPositionDto(position: GridPosition): GridPositionDto {
  return { x: position.x, y: position.y };
}

export function makePosition(x: unknown, y: unknown): GridPosition {
  if (!isNonNegativeSafeInteger(x))
    throw new RangeError("x must be a non-negative safe integer");
  if (!isNonNegativeSafeInteger(y))
    throw new RangeError("y must be a non-negative safe integer");
  return fromGridPositionDto({ x, y });
}

export function isGridPosition(value: unknown): value is GridPosition {
  return (
    typeof value === "object" &&
    value !== null &&
    "x" in value &&
    isNonNegativeSafeInteger(value.x) &&
    "y" in value &&
    isNonNegativeSafeInteger(value.y)
  );
}

export const RobotState = {
  stopped: "stopped",
  moving: "moving",
  paused: "paused",
  idle: "idle",
  atWaypoint: "atWaypoint",
} as const;

export type RobotState = (typeof RobotState)[keyof typeof RobotState];

export type RobotSelfState = {
  state: RobotState;
};

export const RobotModel = {
  mule: "mule",
  lifter: "lifter",
  picker: "picker",
} as const;

export type RobotModel = (typeof RobotModel)[keyof typeof RobotModel];

export const RobotDirection = {
  up: "up",
  down: "down",
  left: "left",
  right: "right",
} as const;

export type RobotDirection =
  (typeof RobotDirection)[keyof typeof RobotDirection];
