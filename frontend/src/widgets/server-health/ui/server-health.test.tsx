// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ServerHealthView } from "./server-health-view";

afterEach(() => {
  cleanup();
});

describe("ServerHealthView", () => {
  it("Показывает скелетон во время загрузки", () => {
    render(<ServerHealthView isLoading />);

    const loader = screen.getByLabelText("Загрузка метрик сервера");
    expect(loader).toHaveAttribute("aria-busy", "true");
  });

  it("Отображает загрузку CPU, памяти и число активных пользователей", () => {
    render(
      <ServerHealthView
        metrics={{
          cpuUsagePercent: 42,
          memoryUsagePercent: 68,
          memoryUsedGb: 10.9,
          memoryTotalGb: 16,
          activeUsers: 14,
          updatedAt: "2026-12-02T14:02:41.000Z",
        }}
      />,
    );

    expect(screen.getByText("Загрузка CPU")).toBeInTheDocument();
    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Загрузка CPU" }),
    ).toHaveAttribute("aria-valuenow", "42");

    expect(screen.getByText("Память (RAM)")).toBeInTheDocument();
    expect(screen.getByText("68%")).toBeInTheDocument();
    expect(screen.getByText("10.9 / 16 ГБ")).toBeInTheDocument();

    expect(screen.getByText("Активные пользователи")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();
  });

  it("Подсвечивает повышенную и критичную нагрузку", () => {
    render(
      <ServerHealthView
        metrics={{
          cpuUsagePercent: 75,
          memoryUsagePercent: 94,
          activeUsers: 3,
          updatedAt: "2026-12-02T14:02:41.000Z",
        }}
      />,
    );

    expect(screen.getByText("Повышена")).toBeInTheDocument();
    expect(screen.getByText("Критично")).toBeInTheDocument();
  });

  it("Показывает состояние ошибки и вызывает onRetry по клику на кнопку", () => {
    const onRetry = vi.fn();
    render(<ServerHealthView isError onRetry={onRetry} />);

    expect(
      screen.getByText("Не удалось загрузить метрики сервера"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /повторить/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("Сохраняет последние известные метрики при ошибке фонового обновления", () => {
    const onRetry = vi.fn();
    render(
      <ServerHealthView
        isError
        onRetry={onRetry}
        metrics={{
          cpuUsagePercent: 42,
          memoryUsagePercent: 68,
          activeUsers: 14,
          updatedAt: "2026-12-02T14:02:41.000Z",
        }}
      />,
    );

    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(screen.getByText("68%")).toBeInTheDocument();
    expect(screen.getByText("14")).toBeInTheDocument();
    expect(
      screen.getByText(/показаны последние известные данные/i),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /повторить/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
