// @vitest-environment jsdom

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { parseFilters } from "../model/filters";
import { StatisticsDashboard } from "./statistics-dashboard";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Проверяет связь виджетов и возврат фокуса после закрытия диалога.
it("filters history from an error reason and opens a matching task", async () => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  const client = new QueryClient({
    defaultOptions: { queries: { gcTime: 0 } },
  });

  function Dashboard() {
    const [state, setState] = useState(() =>
      parseFilters(new URLSearchParams()),
    );
    return <StatisticsDashboard state={state} onChange={setState} />;
  }

  render(
    <QueryClientProvider client={client}>
      <Dashboard />
    </QueryClientProvider>,
  );

  const history = screen.getByRole("region", { name: "История заданий" });
  const scrollToHistory = vi.fn();
  Object.defineProperty(history, "scrollIntoView", { value: scrollToHistory });
  const reason = await screen.findByRole("button", {
    name: /Маршрут не найден/,
  });
  fireEvent.click(reason);

  const historyUi = within(history);
  expect(
    historyUi.getByRole("combobox", { name: "Статус задания" }),
  ).toHaveProperty("value", "failed");
  expect(historyUi.getByText("Маршрут не найден")).toBeDefined();
  await waitFor(() => {
    expect(scrollToHistory).toHaveBeenCalled();
    expect(document.activeElement).toBe(
      historyUi.getByRole("textbox", { name: "Поиск заданий" }),
    );
  });

  const [task] = await historyUi.findAllByRole("button", {
    name: /Открыть задание/,
  });
  task.focus();
  fireEvent.click(task);
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByText("Маршрут не найден")).toBeDefined();
  fireEvent.keyDown(dialog, { key: "Escape" });

  await waitFor(() => {
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(task);
  });
});
