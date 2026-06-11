import { describe, it, expect } from "vitest";
import { multiSelectptionsMapper } from "../multiSelect_utils";

describe("multiSelectptionsMapper", () => {
    it("maps array of objects to label/value pairs", () => {
        const data = [
            { id: "1", name: "Alpha" },
            { id: "2", name: "Beta" },
        ];
        const result = multiSelectptionsMapper(data, "name", "id");
        expect(result).toEqual([
            { label: "Alpha", value: "1" },
            { label: "Beta", value: "2" },
        ]);
    });

    it("returns empty array for empty input", () => {
        expect(multiSelectptionsMapper([], "name", "id")).toEqual([]);
    });

    it("returns empty array when data is null/undefined", () => {
        expect(multiSelectptionsMapper(null as any, "name", "id")).toEqual([]);
        expect(multiSelectptionsMapper(undefined as any, "name", "id")).toEqual([]);
    });

    it("coerces numeric values to strings", () => {
        const data = [{ code: 42, label: 99 }];
        const result = multiSelectptionsMapper(data, "label", "code");
        expect(result).toEqual([{ label: "99", value: "42" }]);
    });

    it("uses same key for both label and value", () => {
        const data = [{ status_name: "Active" }, { status_name: "Draft" }];
        const result = multiSelectptionsMapper(data, "status_name", "status_name");
        expect(result).toEqual([
            { label: "Active", value: "Active" },
            { label: "Draft", value: "Draft" },
        ]);
    });

    it("returns empty label/value strings for non-string, non-number values", () => {
        const data = [{ x: true as any, y: {} as any }];
        const result = multiSelectptionsMapper(data, "x", "y");
        expect(result).toEqual([{ label: "", value: "" }]);
    });
});
