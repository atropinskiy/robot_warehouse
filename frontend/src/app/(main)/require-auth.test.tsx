// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/entities/session";
import { RequireAuth } from "./require-auth";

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

describe("RequireAuth", () => {
  it("Без сессии не показывает содержимое и отправляет на страницу входа", () => {
    useSessionStore.setState({ status: "unauthenticated" });

    render(
      <RequireAuth>
        <div>Приватная страница</div>
      </RequireAuth>,
    );

    expect(screen.queryByText("Приватная страница")).not.toBeInTheDocument();
    expect(replaceMock).toHaveBeenCalledTimes(1);
    expect(replaceMock).toHaveBeenCalledWith("/login");
  });

  it("Пока сессия проверяется, показывает экран загрузки", () => {
    useSessionStore.setState({ status: "loading" });

    render(
      <RequireAuth>
        <div>Приватная страница</div>
      </RequireAuth>,
    );

    expect(screen.getByText("Загрузка…")).toBeInTheDocument();
    expect(screen.queryByText("Приватная страница")).not.toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("До проверки сессии показывает экран загрузки и ждёт", () => {
    render(
      <RequireAuth>
        <div>Приватная страница</div>
      </RequireAuth>,
    );

    expect(screen.getByText("Загрузка…")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("Авторизованному пользователю показывает содержимое", () => {
    useSessionStore.setState({ status: "authenticated" });

    render(
      <RequireAuth>
        <div>Приватная страница</div>
      </RequireAuth>,
    );

    expect(screen.getByText("Приватная страница")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("После подтверждения сессии показывает содержимое", () => {
    useSessionStore.setState({ status: "loading" });

    render(
      <RequireAuth>
        <div>Приватная страница</div>
      </RequireAuth>,
    );

    act(() => {
      useSessionStore.setState({ status: "authenticated" });
    });

    expect(screen.getByText("Приватная страница")).toBeInTheDocument();
    expect(replaceMock).not.toHaveBeenCalled();
  });
});
