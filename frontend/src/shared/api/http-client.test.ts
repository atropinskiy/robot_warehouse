import { afterEach, describe, expect, it, vi } from "vitest";
import { httpClient, request } from "./http-client";
import { ApiError } from "./api-error";

function mockFetch(response: Response) {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("request", () => {
  it("После 401 обновляет сессию и повторяет запрос с cookie", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(Response.json([{ name: "Mule" }]));
    vi.stubGlobal("fetch", fetchMock);

    await expect(request("/robots")).resolves.toEqual([{ name: "Mule" }]);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/auth\/refresh$/),
      { method: "POST", credentials: "include" },
    );
    expect(fetchMock.mock.calls[2]).toEqual(fetchMock.mock.calls[0]);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({
      credentials: "include",
    });
  });

  it("Возвращает undefined для 204 без expectNoContent", async () => {
    mockFetch(new Response(null, { status: 204 }));

    await expect(
      request<{ name: string }>("/robots/1"),
    ).resolves.toBeUndefined();
  });

  it("Успешный GET возвращает разобранный JSON", async () => {
    const robots = [{ name: "Mule" }];
    const fetchMock = mockFetch(
      new Response(JSON.stringify(robots), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(request("/robots")).resolves.toEqual(robots);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots"),
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("Статус 404 с JSON-телом бросает ApiError со статусом 404 и телом", async () => {
    const errorBody = { message: "Not found" };
    const fetchMock = mockFetch(
      new Response(JSON.stringify(errorBody), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(request("/robots")).rejects.toMatchObject(
      new ApiError(404, { message: "Not found" }),
    );

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots"),
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("Статус 500 с HTML бросает ApiError, а не SyntaxError", async () => {
    const fetchMock = mockFetch(
      new Response("<html>Internal Server Error</html>", {
        status: 500,
        headers: { "Content-Type": "text/html" },
      }),
    );

    await expect(request("/robots")).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
      body: "<html>Internal Server Error</html>",
    });

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots"),
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("Статус 204 при expectNoContent возвращает undefined", async () => {
    const fetchMock = mockFetch(new Response(null, { status: 204 }));

    await expect(
      request("/robots/1", { method: "DELETE", expectNoContent: true }),
    ).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots/1"),
      expect.objectContaining({ method: "DELETE" }),
    );
  });

  it("Для POST с body клиент должен выставить Content-Type: application/json и передать сериализованное тело", async () => {
    const newRobot = { name: "Mule" };

    const fetchMock = mockFetch(
      new Response(JSON.stringify(newRobot), {
        status: 201,
      }),
    );

    await expect(
      request("/robots", { method: "POST", body: newRobot }),
    ).resolves.toEqual(newRobot);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots"),
      expect.objectContaining({
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newRobot),
      }),
    );
  });

  it("signal доходит до fetch", async () => {
    const robots = [{ name: "Mule" }];
    const controller = new AbortController();

    const fetchMock = mockFetch(
      new Response(JSON.stringify(robots), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(
      request("/robots", { signal: controller.signal }),
    ).resolves.toEqual(robots);

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining("/robots"),
      expect.objectContaining({ method: "GET", signal: controller.signal }),
    );
  });
});

describe("httpClient", () => {
  it("Сохраняет URL, метод, заголовки и тело Request при повторе после 401", async () => {
    const input = new Request("https://api.example.test/robots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Mule" }),
    });
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(async (target: Request) => {
        await target.text();
        return new Response(null, { status: 401 });
      })
      .mockResolvedValueOnce(new Response(null, { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await httpClient(input);
    const [retry, options] = fetchMock.mock.calls[2];

    expect(response.status).toBe(204);
    expect(retry).toBeInstanceOf(Request);
    expect(retry.url).toBe(input.url);
    expect(retry.method).toBe("POST");
    expect(retry.headers.get("content-type")).toBe("application/json");
    expect(await retry.json()).toEqual({ name: "Mule" });
    expect(options).toMatchObject({ credentials: "include" });
  });
});
