// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { UserEntity } from "@/shared/api";
import RootLayout, { metadata } from "./layout";

const socketMock = vi.hoisted(() => {
  const socket = {
    connected: false,
    active: false,
    auth: {},
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
    timeout: vi.fn().mockReturnThis(),
    io: { on: vi.fn(), off: vi.fn() },
  };

  return { io: vi.fn(() => socket), socket };
});

vi.mock("socket.io-client", () => socketMock);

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

const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockResolvedValue(Response.json(testUser, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Корневой layout", () => {
  it("Отрисовывает каркас приложения: html, баннер соединения и содержимое", () => {
    render(
      <RootLayout params={Promise.resolve({})}>
        <div>Содержимое страницы</div>
      </RootLayout>,
    );

    expect(screen.getByText("Содержимое страницы")).toBeInTheDocument();
    expect(
      screen.getByText("Подключение к серверу симуляции..."),
    ).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "ru");
  });

  it("При старте подключает WebSocket и запрашивает текущую сессию", () => {
    render(
      <RootLayout params={Promise.resolve({})}>
        <div>Содержимое страницы</div>
      </RootLayout>,
    );

    expect(socketMock.socket.connect).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/auth/me"),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("Задаёт заголовок приложения", () => {
    expect(metadata.title).toBe("Robot Warehouse — Диспетчерская склада");
  });
});
