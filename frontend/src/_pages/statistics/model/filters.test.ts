import { describe, expect, it } from "vitest";
import { parseFilters, serializeFilters } from "./filters";

describe("statistics URL state", () => {
  it("restores all filters, preserving unrelated query parameters", () => {
    const params = new URLSearchParams(
      "warehouse=north&from=2026-11-01&to=2026-11-25&search=Мул&status=failed&reason=no_path&page=3&source=link",
    );
    const state = parseFilters(params);
    expect(state.filters.warehouseId).toBe("north");
    expect(state.history).toEqual({
      search: "Мул",
      status: "failed",
      reason: "no_path",
      page: 3,
    });
    expect(parseFilters(serializeFilters(state, params))).toEqual(state);
    expect(serializeFilters(state, params).get("source")).toBe("link");
  });
  it("normalizes invalid dates, statuses and page values", () => {
    const state = parseFilters(
      new URLSearchParams(
        "from=2026-02-30&to=nonsense&status=constructor&reason=__proto__&page=Infinity",
      ),
    );
    expect(state.filters).toEqual({
      warehouseId: "central",
      from: "2026-11-19",
      to: "2026-11-25",
    });
    expect(state.history).toEqual({
      search: "",
      status: "all",
      reason: null,
      page: 1,
    });
  });
  it("limits excessive ranges and fixes reversed dates", () => {
    expect(
      parseFilters(new URLSearchParams("from=1900-01-01&to=2026-11-25")).filters
        .from,
    ).toBe("2025-11-25");
    expect(
      parseFilters(new URLSearchParams("from=2026-12-01&to=2026-11-25")).filters
        .from,
    ).toBe("2026-11-19");
  });
  it("forces failed status when a failure reason is selected", () => {
    expect(
      parseFilters(new URLSearchParams("status=done&reason=deadlock")).history
        .status,
    ).toBe("failed");
  });
});
