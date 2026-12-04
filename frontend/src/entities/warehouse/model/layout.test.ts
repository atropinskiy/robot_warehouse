import { describe, expect, it } from "vitest";
import { applyTool } from "./layout";

describe("applyTool", () => {
  it("ставит объект в пустую клетку", () => {
    expect(applyTool([], "obstacle", 1, 1).objects).toEqual([
      { x: 1, y: 1, kind: "obstacle" },
    ]);
  });

  it("не ставит робота в препятствие", () => {
    const r = applyTool([{ x: 1, y: 1, kind: "obstacle" }], "robot", 1, 1);
    expect(r.error).toBe("CELL_OCCUPIED");
    expect(r.objects).toHaveLength(1);
  });

  it("не выходит за границы", () => {
    expect(applyTool([], "station", 20, 0).error).toBe("OUT_OF_BOUNDS");
  });

  it("ластик удаляет объект", () => {
    expect(
      applyTool([{ x: 2, y: 2, kind: "station" }], "eraser", 2, 2).objects,
    ).toEqual([]);
  });

  it("ластик на пустой клетке", () => {
    expect(
      applyTool([{ x: 2, y: 2, kind: "station" }], "eraser", 1, 1).objects,
    ).toEqual([{ x: 2, y: 2, kind: "station" }]);
  });

  it("не выходит за левую границу", () => {
    expect(
      applyTool([{ x: 2, y: 2, kind: "station" }], "obstacle", -1, 1).error,
    ).toBe("OUT_OF_BOUNDS");
  });
});
