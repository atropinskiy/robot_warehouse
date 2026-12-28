// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import DashboardPage, { metadata } from "./page";

vi.mock("@/widgets/stats", () => ({
  Stats: () => <div data-testid="stats-widget" />,
}));
vi.mock("@/widgets/warehouse-list", () => ({
  WarehouseList: () => <div data-testid="warehouse-list-widget" />,
}));
vi.mock("@/widgets/server-health", () => ({
  ServerHealth: () => <div data-testid="server-health-widget" />,
}));
vi.mock("@/widgets/robot-panel", () => ({
  RobotPanel: () => <div data-testid="robot-panel-widget" />,
}));
vi.mock("@/widgets/event-log", () => ({
  EventLog: () => <div data-testid="event-log-widget" />,
}));

afterEach(() => {
  cleanup();
});

describe("Главная страница дашборда", () => {
  it("Отрисовывает заголовок, описание и метаданные страницы", () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Главное меню" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Сводка по вашим складам и роботам в реальном времени."),
    ).toBeInTheDocument();
    expect(metadata.title).toBe("Главное меню · Robot Warehouse");
  });

  it("Собирает все виджеты главной", () => {
    render(<DashboardPage />);

    expect(screen.getByTestId("stats-widget")).toBeInTheDocument();
    expect(screen.getByTestId("warehouse-list-widget")).toBeInTheDocument();
    expect(screen.getByTestId("server-health-widget")).toBeInTheDocument();
    expect(screen.getByTestId("robot-panel-widget")).toBeInTheDocument();
    expect(screen.getByTestId("event-log-widget")).toBeInTheDocument();
  });

  it("Секция «Мои склады» содержит ссылку на склады и блок состояния сервера", () => {
    render(<DashboardPage />);

    const warehousesSection = screen.getByRole("region", {
      name: "Мои склады",
    });

    expect(
      within(warehousesSection).getByRole("link", { name: /Все склады/ }),
    ).toHaveAttribute("href", "/warehouses");
    expect(
      within(warehousesSection).getByRole("heading", {
        name: "Состояние сервера",
      }),
    ).toBeInTheDocument();
    expect(
      within(warehousesSection).getByTestId("server-health-widget"),
    ).toBeInTheDocument();
  });

  it("Секция «Сейчас» содержит ссылку в диспетчерскую", () => {
    render(<DashboardPage />);

    const liveSection = screen.getByRole("region", { name: "Сейчас" });

    expect(
      within(liveSection).getByRole("link", { name: /Диспетчерская/ }),
    ).toHaveAttribute("href", "/dispatch");
    expect(
      within(liveSection).getByTestId("robot-panel-widget"),
    ).toBeInTheDocument();
    expect(
      within(liveSection).getByTestId("event-log-widget"),
    ).toBeInTheDocument();
  });
});
