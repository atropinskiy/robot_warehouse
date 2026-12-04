export const GRID_SIZE = 20;

export type CellKind = "obstacle" | "station" | "robot";
export type EditorTool = CellKind | "eraser";
export type MapObject = { x: number; y: number; kind: CellKind };
export type PlaceError = "OUT_OF_BOUNDS" | "CELL_OCCUPIED";

export type ApplyResult = { objects: MapObject[]; error?: PlaceError };

const inBounds = (n: number) => Number.isInteger(n) && n >= 0 && n < GRID_SIZE;

export function applyTool(
  objects: MapObject[],
  tool: EditorTool,
  x: number,
  y: number,
): ApplyResult {
  if (!inBounds(x) || !inBounds(y)) return { objects, error: "OUT_OF_BOUNDS" };

  if (tool === "eraser") {
    return { objects: objects.filter((o) => !(o.x === x && o.y === y)) };
  }

  const hasObject = objects.some((o) => o.x === x && o.y === y);

  if (hasObject) return { objects, error: "CELL_OCCUPIED" };

  return { objects: [...objects, { x, y, kind: tool }] };
}
