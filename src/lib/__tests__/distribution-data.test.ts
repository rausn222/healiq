import { describe, it, expect } from "vitest";
import { getAvailableDepots } from "../distribution-data";

describe("getAvailableDepots", () => {
    const geographyDepotMap = {
        APAC: ["SG", "HK"],
        EMEA: ["UK", "DE"],
        AMER: ["US", "CA"],
    };

    it("returns empty array when geographyDepotMap is undefined", () => {
        const result = getAvailableDepots(["APAC"]);
        expect(result).toEqual([]);
    });

    it("returns empty array when selectedGeographies is empty", () => {
        const result = getAvailableDepots([], geographyDepotMap);
        expect(result).toEqual([]);
    });

    it("returns depots for a single geography", () => {
        const result = getAvailableDepots(["APAC"], geographyDepotMap);
        expect(result).toEqual(["HK", "SG"]); // sorted
    });

    it("returns merged depots for multiple geographies", () => {
        const result = getAvailableDepots(
            ["APAC", "EMEA"],
            geographyDepotMap
        );

        expect(result).toEqual(["DE", "HK", "SG", "UK"]);
    });

    it("removes duplicate depots across geographies", () => {
        const mapWithDuplicates = {
            APAC: ["SG", "HK"],
            EMEA: ["HK", "DE"],
        };

        const result = getAvailableDepots(
            ["APAC", "EMEA"],
            mapWithDuplicates
        );

        expect(result).toEqual(["DE", "HK", "SG"]);
    });

    it("ignores geographies not present in the map", () => {
        const result = getAvailableDepots(
            ["APAC", "UNKNOWN"],
            geographyDepotMap
        );

        expect(result).toEqual(["HK", "SG"]);
    });

    it("returns sorted depots alphabetically", () => {
        const unsortedMap = {
            APAC: ["SG", "HK", "AU"],
        };

        const result = getAvailableDepots(["APAC"], unsortedMap);
        expect(result).toEqual(["AU", "HK", "SG"]);
    });
});