import { vi } from "vitest";

// A fake API for the pages: each route (the path before the query, without
// case, as in ASP.NET) answers its body; the calls are kept to check what the
// page asked for.
export const fakeApi = (
  routes: Record<string, { status?: number; body?: unknown; total?: number }>
) =>
  vi.fn(async (input: RequestInfo | URL) => {
    const url = new URL(input.toString());
    const path = url.pathname.replace(/^\//, "").toLowerCase();
    const route = Object.entries(routes).find(
      ([name]) => name.toLowerCase() === path
    )?.[1];
    if (!route) return new Response(JSON.stringify([]), { status: 200 });

    const headers: Record<string, string> = {};
    if (route.total !== undefined) headers["X-Total-Count"] = `${route.total}`;
    return new Response(JSON.stringify(route.body ?? null), {
      status: route.status ?? 200,
      headers,
    });
  });
