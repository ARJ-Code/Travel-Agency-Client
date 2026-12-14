import { describe, expect, it } from "vitest";
import { fieldPath } from "./apiErrors";

describe("the fields of the API errors", () => {
  it("turns a path of the API into the name of a Form.Item", () => {
    expect(fieldPath("email")).toEqual(["email"]);
    expect(fieldPath("userIdentity.identityDocument")).toEqual([
      "userIdentity",
      "identityDocument",
    ]);
    expect(fieldPath("userIdentities[0].name")).toEqual([
      "userIdentities",
      0,
      "name",
    ]);
  });
});
