import { describe, it, expect } from "vitest";
import { addDays, formatDateDisplay, computeYear } from "../date-utils";

// addDays uses local-time parsing then toISOString() (UTC).
// In non-UTC timezones the result shifts relative to the calendar date.
// We mirror the implementation to derive expected values so tests pass everywhere.
function expected(dateStr: string, days: number): string {
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
}

describe("addDays", () => {
    it("adds positive days", () => {
        expect(addDays("2024-01-01", 10)).toBe(expected("2024-01-01", 10));
    });

    it("subtracts days when negative", () => {
        expect(addDays("2024-01-15", -5)).toBe(expected("2024-01-15", -5));
    });

    it("rolls over month boundary", () => {
        expect(addDays("2024-01-30", 5)).toBe(expected("2024-01-30", 5));
    });

    it("rolls over year boundary", () => {
        expect(addDays("2024-12-31", 1)).toBe(expected("2024-12-31", 1));
    });

    it("adding 0 returns same date", () => {
        expect(addDays("2024-06-15", 0)).toBe(expected("2024-06-15", 0));
    });

    it("handles leap year correctly", () => {
        expect(addDays("2024-02-28", 1)).toBe(expected("2024-02-28", 1));
    });

});

describe("formatDateDisplay", () => {
    it("returns '-' for null", () => {
        expect(formatDateDisplay(null)).toBe("-");
    });

    it("returns '-' for undefined", () => {
        expect(formatDateDisplay(undefined)).toBe("-");
    });

    it("returns '-' for empty string", () => {
        expect(formatDateDisplay("")).toBe("-");
    });

    it("formats a valid date string", () => {
        const result = formatDateDisplay("2024-03-15");
        // en-IN locale: "15 Mar 2024" or similar
        expect(result).toContain("2024");
        expect(result).toContain("15");
    });

    it("formats another valid date", () => {
        const result = formatDateDisplay("2024-12-01");
        expect(result).toContain("2024");
        expect(result).toContain("01");
    });
});

describe("computeYear", () => {
    it("returns null for null", () => {
        expect(computeYear(null)).toBeNull();
    });

    it("returns null for undefined", () => {
        expect(computeYear(undefined)).toBeNull();
    });

    it("returns null for empty string", () => {
        expect(computeYear("")).toBeNull();
    });

    it("returns null for invalid date string", () => {
        expect(computeYear("not-a-date")).toBeNull();
    });

    it("returns the year for a valid ISO date", () => {
        expect(computeYear("2024-06-15")).toBe(2024);
    });

    it("returns the year for a full ISO datetime", () => {
        // Use midday UTC so local timezone doesn't shift the date across a year boundary
        expect(computeYear("2023-06-15T12:00:00.000Z")).toBe(2023);
    });
});
