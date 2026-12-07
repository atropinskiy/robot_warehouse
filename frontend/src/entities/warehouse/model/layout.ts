export const GRID_SIZE = 20;

export type CellKind = "obstacle" | "station" | "robot";
export type EditorTool = CellKind | "eraser";
export type MapObject = { x: number; y: number; kind: CellKind };
export type PlaceError = "OUT_OF_BOUNDS" | "CELL_OCCUPIED";

export type ApplyResult = { objects: MapObject[]; error?: PlaceError };

type Chain = ApplyResult & {
  apply: (tool: EditorTool, x: number, y: number) => Chain;
};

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

function wrap(result: ApplyResult): Chain {
  return {
    ...result,
    apply: (tool, x, y) =>
      result.error ? wrap(result) : wrap(applyTool(result.objects, tool, x, y)),
  };
}

export function startChain(objects: MapObject[] = []): Chain {
  return wrap({ objects });
}
