import { describe, it, expect } from "vitest";
import { toCamelCaseKey, toCamelCaseObject } from "../utils";

describe("toCamelCaseKey", () => {

  it("converts snake_case to camelCase", () => {
    expect(toCamelCaseKey("cbu_code")).toBe("cbuCode");
  });

  it("converts kebab-case to camelCase", () => {
    expect(toCamelCaseKey("base-pack-name")).toBe("basePackName");
  });

  it("handles mixed case correctly", () => {
    expect(toCamelCaseKey("test_key-name")).toBe("testKeyName");
  });

  it("returns same string if no separator", () => {
    expect(toCamelCaseKey("status")).toBe("status");
  });

  it("handles empty string", () => {
    expect(toCamelCaseKey("")).toBe("");
  });

});

describe("toCamelCaseObject", () => {

  it("converts object keys to camelCase", () => {
    const input = {
      cbu_code: "123",
      material_description: "Test",
    };

    const result = toCamelCaseObject(input);

    expect(result).toEqual({
      cbuCode: "123",
      materialDescription: "Test",
    });
  });

  it("handles mixed key formats", () => {
    const input = {
      "base-pack": "BP",
      small_c: "Y",
    };

    const result = toCamelCaseObject(input);

    expect(result).toEqual({
      basePack: "BP",
      smallC: "Y",
    });
  });

  it("returns empty object for empty input", () => {
    expect(toCamelCaseObject({})).toEqual({});
  });

  it("preserves values correctly", () => {
    const input = {
      net_weight_g: 500,
      active: true,
    };

    const result = toCamelCaseObject(input);

    expect(result.netWeightG).toBe(500);
    expect(result.active).toBe(true);
  });

  it("does not modify already camelCase keys", () => {
    const input = {
      alreadyCamel: "value",
    };

    const result = toCamelCaseObject(input);

    expect(result).toEqual({
      alreadyCamel: "value",
    });
  });

});