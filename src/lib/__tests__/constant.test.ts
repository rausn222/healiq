import { describe, it, expect, vi } from "vitest";
import { getNetworkChangeTypeName } from "../constants";

// partial mock
vi.mock("./constants", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../constants")>();

  return {
    ...actual,
    NETWORK_CHANGE_TYPE_NAMES: {
      A: "Type A",
      B: "Type B",
    },
  };
});

describe("getNetworkChangeTypeName", () => {
  it("returns '-' for null/undefined/empty", () => {
    expect(getNetworkChangeTypeName(null)).toBe("-");
    expect(getNetworkChangeTypeName(undefined)).toBe("-");
    expect(getNetworkChangeTypeName("")).toBe("-");
  });

  it("returns mapped value when exists", () => {
    expect(getNetworkChangeTypeName("A")).toBe("A");
    expect(getNetworkChangeTypeName("B")).toBe("B");
  });

  it("returns original code when mapping not found", () => {
    expect(getNetworkChangeTypeName("UNKNOWN")).toBe("UNKNOWN");
  });
});
