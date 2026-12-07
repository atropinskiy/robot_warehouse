import { describe, expect, it } from "vitest";
import { calcCellSize } from "./calc-cell-size";

describe("calcCellSize", () => {
  it("делит ширину на число колонок", () =>
    expect(calcCellSize(600, 20)).toBe(30));

  it("не больше максимума", () => expect(calcCellSize(2000, 20)).toBe(50));

  it("не меньше минимума", () => expect(calcCellSize(100, 20)).toBe(12));

  it("округляет вниз", () => expect(calcCellSize(609, 20)).toBe(30));
});
