import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";
import { getCurrentMoc } from "../util_calculator";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

describe("getCurrentMoc", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("when day < 21 returns current month as end month", () => {
        // March 10, 2024 → MOC ends in March
        vi.setSystemTime(new Date("2024-03-10"));
        const { number, label } = getCurrentMoc();
        expect(number).toBe(3);
        expect(label).toBe("Mar 2024");
    });

    it("when day >= 21 returns next month as end month", () => {
        // March 21, 2024 → MOC ends in April
        vi.setSystemTime(new Date("2024-03-21"));
        const { number, label } = getCurrentMoc();
        expect(number).toBe(4);
        expect(label).toBe("Apr 2024");
    });

    it("handles December day >= 21 by rolling over to January next year", () => {
        // December 25, 2024 → MOC ends in January 2025
        vi.setSystemTime(new Date("2024-12-25"));
        const { number, label } = getCurrentMoc();
        expect(number).toBe(1);
        expect(label).toBe("Jan 2025");
    });

    it("handles December day < 21 (stays in December)", () => {
        vi.setSystemTime(new Date("2024-12-10"));
        const { number, label } = getCurrentMoc();
        expect(number).toBe(12);
        expect(label).toBe("Dec 2024");
    });

    it("returns a valid month number between 1 and 12", () => {
        vi.setSystemTime(new Date("2024-06-15"));
        const { number } = getCurrentMoc();
        expect(number).toBeGreaterThanOrEqual(1);
        expect(number).toBeLessThanOrEqual(12);
    });

    it("label matches MONTH_NAMES format", () => {
        vi.setSystemTime(new Date("2024-07-05"));
        const { label } = getCurrentMoc();
        const [month, year] = label.split(" ");
        expect(MONTH_NAMES).toContain(month);
        expect(Number(year)).toBeGreaterThan(2000);
    });
});
