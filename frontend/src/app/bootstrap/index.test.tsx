// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/entities/session";
import type { UserEntity } from "@/shared/api";
import { Providers } from "./index";

const testUser: UserEntity = {
  id: 1,
  name: "Тест",
  email: "test@example.com",
  role: "OWNER",
  isActive: true,
  tokenVersion: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

beforeEach(() => {
  useSessionStore.setState({ user: null, status: "idle" });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Провайдеры приложения", () => {
  it("Рисует содержимое сразу, не дожидаясь проверки сессии", () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));

    render(
      <Providers>
        <div>Содержимое страницы</div>
      </Providers>,
    );

    expect(screen.getByText("Содержимое страницы")).toBeInTheDocument();
    expect(useSessionStore.getState().status).toBe("loading");
  });

  it("Восстанавливает сессию по /auth/me и сохраняет пользователя", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(Response.json(testUser, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    render(
      <Providers>
        <div>Содержимое страницы</div>
      </Providers>,
    );

    await waitFor(() =>
      expect(useSessionStore.getState().status).toBe("authenticated"),
    );

    expect(useSessionStore.getState().user).toEqual(testUser);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me"),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("Помечает сессию как неавторизованную, если /auth/me вернул 401", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ message: "Unauthorized" }, { status: 401 }),
        ),
    );

    render(
      <Providers>
        <div>Содержимое страницы</div>
      </Providers>,
    );

    await waitFor(() =>
      expect(useSessionStore.getState().status).toBe("unauthenticated"),
    );

    expect(useSessionStore.getState().user).toBeNull();
  });
});
