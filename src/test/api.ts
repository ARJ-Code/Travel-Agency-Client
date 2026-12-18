import { vi } from "vitest";

// A fake API for the pages: each route (the path before the query, without
// case, as in ASP.NET) answers its body; "POST AgencyDocument" answers only
// that method, before the route without one. The calls are kept to check what
// the page asked for.
// GET /Country unless a test answers it: the countries of the selects
const countries: { status?: number; body?: unknown; total?: number } = {
  body: ["CU", "ES", "MX", "US"].map((code) => ({ code })),
};

export const fakeApi = (
  routes: Record<string, { status?: number; body?: unknown; total?: number }>
) =>
  vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input.toString());
    const path = url.pathname.replace(/^\//, "").toLowerCase();
    const method = (init?.method ?? "GET").toLowerCase();
    const find = (key: string) =>
      Object.entries(routes).find(([name]) => name.toLowerCase() === key)?.[1];
    const route = find(`${method} ${path}`) ?? find(path) ?? (path === "country" ? countries : undefined);
    if (!route) return new Response(JSON.stringify([]), { status: 200 });

    const headers: Record<string, string> = {};
    if (route.total !== undefined) headers["X-Total-Count"] = `${route.total}`;
    const status = route.status ?? 200;
    // a 204 has no body
    return new Response(status === 204 ? null : JSON.stringify(route.body ?? null), {
      status,
      headers,
    });
  });
