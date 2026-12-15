import { describe, expect, it } from "vitest";

const files = import.meta.glob<{ default: Record<string, unknown> }>("./locales/*/*.json", {
  eager: true,
});

// the keys of a namespace, nested ones as a.b.c
const keys = (value: unknown, prefix = ""): string[] =>
  typeof value === "object" && value !== null
    ? Object.entries(value).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k))
    : [prefix];

const namespaces = (language: string) =>
  Object.fromEntries(
    Object.entries(files)
      .filter(([path]) => path.startsWith(`./locales/${language}/`))
      .map(([path, module]) => [path.split("/").at(-1), keys(module.default).sort()])
  );

describe("the translations", () => {
  it("have the same namespaces and keys in English and Spanish", () => {
    expect(namespaces("es")).toEqual(namespaces("en"));
  });
});
