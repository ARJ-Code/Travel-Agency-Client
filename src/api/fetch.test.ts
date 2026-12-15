import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiNoToken, apiWithToken, SESSION_EXPIRED } from "./fetch";
import { HttpMethods } from "../types/api";
import i18n from "../i18n";

const respond = (status: number, body?: unknown, headers: HeadersInit = {}) =>
  vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers,
    })
  );

describe("API 2.0 responses", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it("gives a 200 as the camel-cased value, with the total of a list", async () => {
    vi.stubGlobal(
      "fetch",
      respond(200, [{ Id: "1", StartDate: 5 }], { "X-Total-Count": "42" })
    );

    const response = await apiNoToken<unknown, { id: string }[]>("City", {});

    expect(response).toEqual({
      ok: true,
      message: "Ok",
      value: [{ id: "1", startDate: 5 }],
      total: 42,
    });
  });

  it("gives a 204 without value", async () => {
    vi.stubGlobal("fetch", respond(204));

    const response = await apiWithToken("City/1", {}, HttpMethods.DELETE);

    expect(response.ok).toBe(true);
    expect(response.value).toBeUndefined();
  });

  it("takes the message of an error from detail", async () => {
    vi.stubGlobal(
      "fetch",
      respond(400, { title: "Bad Request", detail: "There is no availability" })
    );

    const response = await apiNoToken("Package", {});

    expect(response).toMatchObject({
      ok: false,
      message: "There is no availability",
    });
  });

  it("takes title when there is no detail, as in a 429", async () => {
    vi.stubGlobal("fetch", respond(429, { title: "Too Many Requests" }));

    const response = await apiNoToken("auth/login", {}, HttpMethods.POST);

    expect(response.message).toBe("Too Many Requests");
  });

  it("turns a network failure into a connection error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("failed")));

    const response = await apiNoToken("City", {});

    expect(response).toMatchObject({ ok: false, message: "Connection error" });
  });

  it("drops the token and announces it when a call with token gets a 401", async () => {
    localStorage.setItem("token", "old");
    vi.stubGlobal("fetch", respond(401));
    const expired = vi.fn();
    window.addEventListener(SESSION_EXPIRED, expired);

    const response = await apiWithToken("reserveTourist", {});

    expect(response.ok).toBe(false);
    expect(localStorage.getItem("token")).toBeNull();
    expect(expired).toHaveBeenCalledOnce();
    window.removeEventListener(SESSION_EXPIRED, expired);
  });

  it("announces why the session was closed when the account was disabled", async () => {
    localStorage.setItem("token", "old");
    vi.stubGlobal("fetch", respond(401, { title: "Unauthorized", detail: "The agency is disabled" }));
    const expired = vi.fn();
    window.addEventListener(SESSION_EXPIRED, expired);

    await apiWithToken("reserveTicket", {});

    expect((expired.mock.calls[0][0] as CustomEvent).detail).toBe("The agency is disabled");
    window.removeEventListener(SESSION_EXPIRED, expired);
  });

  it("sends the token and the body of a write", async () => {
    localStorage.setItem("token", "abc");
    const fetch = respond(201, { id: "9" });
    vi.stubGlobal("fetch", fetch);

    await apiWithToken("City", { name: "Havana" }, HttpMethods.POST);

    const [, init] = fetch.mock.calls[0];
    expect(init.method).toBe("POST");
    expect(init.headers.Authorization).toBe("Bearer abc");
    expect(JSON.parse(init.body)).toEqual({ name: "Havana" });
  });
  it("asks the API to answer in the language of the app", async () => {
    const fetch = respond(200, []);
    vi.stubGlobal("fetch", fetch);

    await i18n.changeLanguage("es");
    await apiNoToken("City", {});
    await apiWithToken("City/1", {}, HttpMethods.DELETE);
    await i18n.changeLanguage("en");

    for (const [, init] of fetch.mock.calls)
      expect((init as RequestInit).headers).toMatchObject({ "Accept-Language": "es" });
  });
});
