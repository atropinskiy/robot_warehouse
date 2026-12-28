import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./page";

const redirectMock = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
);
const hasCookieMock = vi.hoisted(() => vi.fn(() => false));
const cookiesMock = vi.hoisted(() =>
  vi.fn(async () => ({ has: hasCookieMock })),
);

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("next/headers", () => ({ cookies: cookiesMock }));

beforeEach(() => {
  redirectMock.mockClear();
  cookiesMock.mockClear();
  hasCookieMock.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Страница /", () => {
  it("Есть кука access_token: редиректит на дашборд", async () => {
    hasCookieMock.mockReturnValue(true);

    await expect(Home()).rejects.toThrow();

    expect(redirectMock).toHaveBeenCalledTimes(1);
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
  });

  it("Нет куки access_token: редиректит на страницу входа", async () => {
    hasCookieMock.mockReturnValue(false);

    await expect(Home()).rejects.toThrow();

    expect(redirectMock).toHaveBeenCalledTimes(1);
    expect(redirectMock).toHaveBeenCalledWith("/login");
  });

  it("В development ведёт на дашборд без чтения кук", async () => {
    vi.stubEnv("NODE_ENV", "development");

    await expect(Home()).rejects.toThrow();

    expect(redirectMock).toHaveBeenCalledTimes(1);
    expect(redirectMock).toHaveBeenCalledWith("/dashboard");
    expect(cookiesMock).not.toHaveBeenCalled();
  });
});
