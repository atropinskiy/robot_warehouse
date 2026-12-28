// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/entities/session";
import type { SessionStatus } from "@/entities/session";
import AuthLayout from "./layout";

const replaceMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

beforeEach(() => {
  replaceMock.mockClear();
  useSessionStore.setState({ user: null, status: "idle" });
});

afterEach(() => {
  cleanup();
});

describe("Layout страниц входа", () => {
  it("Авторизованного пользователя отправляет на дашборд", () => {
    useSessionStore.setState({ status: "authenticated" });

    render(
      <AuthLayout>
        <div>Форма входа</div>
      </AuthLayout>,
    );

    expect(replaceMock).toHaveBeenCalledTimes(1);
    expect(replaceMock).toHaveBeenCalledWith("/dashboard");
  });

  it.each(["idle", "loading", "unauthenticated"] as const)(
    "Статус сессии %s: показывает форму сразу, без редиректа",
    (status: SessionStatus) => {
      useSessionStore.setState({ status });

      render(
        <AuthLayout>
          <div>Форма входа</div>
        </AuthLayout>,
      );

      expect(screen.getByText("Форма входа")).toBeInTheDocument();
      expect(replaceMock).not.toHaveBeenCalled();
    },
  );
});
