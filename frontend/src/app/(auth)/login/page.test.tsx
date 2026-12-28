// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/entities/session";
import type { UserEntity } from "@/shared/api";
import LoginPage from "./page";

const replaceMock = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

const testUser: UserEntity = {
  id: 1,
  name: "Тест",
  email: "user@example.test",
  role: "OWNER",
  isActive: true,
  tokenVersion: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const TEST_EMAIL = "user@example.test";
const TEST_PASSWORD = "пароль-тест-1234";

const fetchMock = vi.fn();

function renderLoginForm() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <LoginPage />
    </QueryClientProvider>,
  );
}

function fillCredentials(email = TEST_EMAIL, password = TEST_PASSWORD) {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Пароль"), {
    target: { value: password },
  });
}

beforeEach(() => {
  replaceMock.mockClear();
  fetchMock.mockClear();
  useSessionStore.setState({ user: null, status: "idle" });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Страница входа", () => {
  it("Показывает форму входа с полями и ссылкой на регистрацию", () => {
    renderLoginForm();

    expect(screen.getByLabelText("Email")).toHaveAttribute("type", "email");
    expect(screen.getByLabelText("Пароль")).toHaveAttribute("type", "password");
    expect(
      screen.getByText("Войдите в аккаунт Robot Warehouse"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Войти" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Зарегистрироваться" }),
    ).toHaveAttribute("href", "/register");
  });

  it("Пустая форма: показывает ошибки валидации и не отправляет запрос", async () => {
    renderLoginForm();
    vi.stubGlobal("fetch", fetchMock);

    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByText("Некорректный email")).toBeInTheDocument();
    expect(await screen.findByText("Пароль обязателен")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByLabelText("Пароль")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("Некорректный email: показывает ошибку и не отправляет запрос", async () => {
    renderLoginForm();
    vi.stubGlobal("fetch", fetchMock);

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "user@" },
    });
    fireEvent.change(screen.getByLabelText("Пароль"), {
      target: { value: TEST_PASSWORD },
    });
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByText("Некорректный email")).toBeInTheDocument();
    expect(screen.queryByText("Пароль обязателен")).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(replaceMock).not.toHaveBeenCalled();
  });

  it("Успешный вход: отправляет учётные данные, сохраняет пользователя и уходит на дашборд", async () => {
    let resolveLogin!: (response: Response) => void;
    fetchMock.mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveLogin = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderLoginForm();
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(
      await screen.findByRole("button", { name: "Входим…" }),
    ).toBeDisabled();

    await act(async () => {
      resolveLogin(Response.json(testUser, { status: 201 }));
    });

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith("/dashboard"));

    expect(useSessionStore.getState().status).toBe("authenticated");
    expect(useSessionStore.getState().user).toEqual(testUser);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/auth\/login$/);
    expect(options).toMatchObject({
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
    expect(JSON.parse(options.body)).toEqual({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });
  });

  it("Отказ сервера: показывает сообщение и остаётся на форме", async () => {
    fetchMock.mockResolvedValue(
      Response.json({ message: "Неверный email или пароль" }, { status: 401 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    renderLoginForm();
    fillCredentials();
    fireEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(
      await screen.findByText("Неверный email или пароль"),
    ).toBeInTheDocument();

    expect(replaceMock).not.toHaveBeenCalled();
    expect(useSessionStore.getState().status).not.toBe("authenticated");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
