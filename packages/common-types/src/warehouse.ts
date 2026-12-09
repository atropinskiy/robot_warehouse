import { makeBrand, type Brand } from "@robot-warehouse/type-utils";

export type WarehouseId = Brand<string, "WarehouseId">;
export type WarehouseIdDto = string;

export function isWarehouseId(value: unknown): value is WarehouseId {
  return typeof value === "string" && value.trim().length > 0;
}

export function makeWarehouseId(value: unknown): WarehouseId {
  if (!isWarehouseId(value))
    throw new TypeError("warehouse id must be a non-empty string");
  return value;
}

export function fromWarehouseIdDto(value: WarehouseIdDto): WarehouseId {
  return makeWarehouseId(value);
}

export function toWarehouseIdDto(value: WarehouseId): WarehouseIdDto {
  return value;
}

export const WarehouseStatus = {
  running: "running",
  paused: "paused",
  stopped: "stopped",
} as const;

export type WarehouseStatus =
  (typeof WarehouseStatus)[keyof typeof WarehouseStatus];

export const WarehouseRole = {
  owner: "owner",
  observer: "observer",
} as const;

export type WarehouseRole = (typeof WarehouseRole)[keyof typeof WarehouseRole];

export type WarehouseWidth = Brand<number, "WarehouseWidth">;
export type WarehouseHeight = Brand<number, "WarehouseHeight">;

export type WarehouseSize = {
  width: WarehouseWidth;
  height: WarehouseHeight;
};

export type WarehouseSizeDto = {
  width: number;
  height: number;
};

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function makeWarehouseSize(
  width: unknown,
  height: unknown,
): WarehouseSize {
  if (!isPositiveSafeInteger(width))
    throw new RangeError("width must be a positive safe integer");
  if (!isPositiveSafeInteger(height))
    throw new RangeError("height must be a positive safe integer");
  return {
    width: makeBrand<number, "WarehouseWidth">(width),
    height: makeBrand<number, "WarehouseHeight">(height),
  };
}

export function isWarehouseSize(value: unknown): value is WarehouseSize {
  return (
    typeof value === "object" &&
    value !== null &&
    "width" in value &&
    isPositiveSafeInteger(value.width) &&
    "height" in value &&
    isPositiveSafeInteger(value.height)
  );
}

export function fromWarehouseSizeDto(size: WarehouseSizeDto): WarehouseSize {
  return makeWarehouseSize(size.width, size.height);
}

export function toWarehouseSizeDto(size: WarehouseSize): WarehouseSizeDto {
  return { width: size.width, height: size.height };
}

export type WarehouseBase = {
  id: WarehouseId;
  name: string;
  status: WarehouseStatus;
  size: WarehouseSize;
};
