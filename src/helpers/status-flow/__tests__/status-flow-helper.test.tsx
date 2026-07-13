import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
    getStepState,
    getStepClasses,
    getLabelClasses,
    getStepIcon,
    getPricingStepTooltip,
} from "../status-flow-helper";

vi.mock("lucide-react", () => ({
    Check: ({ className }: any) => <span data-testid="icon-check" className={className} />,
    Circle: ({ className }: any) => <span data-testid="icon-circle" className={className} />,
}));

// ─── getStepState ─────────────────────────────────────────────────────────────
describe("getStepState", () => {
    it("marks step as completed when currentIndex > idx", () => {
        const s = getStepState({ status: "Draft", idx: 0, currentIndex: 2 });
        expect(s.isCompleted).toBe(true);
        expect(s.isCurrent).toBe(false);
        expect(s.showAmber).toBe(false);
    });

    it("marks step as current when currentIndex === idx", () => {
        const s = getStepState({ status: "Draft", idx: 2, currentIndex: 2 });
        expect(s.isCompleted).toBe(false);
        expect(s.isCurrent).toBe(true);
    });

    it("marks pricing step as completed when pricingStatus is Completely Updated", () => {
        const s = getStepState({
            status: "Pricing Updated",
            idx: 1,
            currentIndex: 1,
            pricingStatus: "Completely Updated",
        });
        expect(s.isCompleted).toBe(true);
        expect(s.isCurrent).toBe(false);
        expect(s.showAmber).toBe(false);
    });

    it("shows amber for pricing step when not completely updated and currentIndex >= idx", () => {
        const s = getStepState({
            status: "Pricing Updated",
            idx: 1,
            currentIndex: 2,
            pricingStatus: "Partial",
        });
        expect(s.showAmber).toBe(true);
    });

    it("does not show amber for pricing step when currentIndex < idx", () => {
        const s = getStepState({
            status: "Pricing Updated",
            idx: 3,
            currentIndex: 1,
            pricingStatus: "Partial",
        });
        expect(s.showAmber).toBe(false);
    });
});

// ─── getStepClasses ───────────────────────────────────────────────────────────
describe("getStepClasses", () => {
    it("returns amber classes when showAmber is true", () => {
        const cls = getStepClasses({ isCompleted: false, isCurrent: false, showAmber: true });
        expect(cls).toContain("amber");
    });

    it("returns blue/gradient classes when isCompleted is true", () => {
        const cls = getStepClasses({ isCompleted: true, isCurrent: false, showAmber: false });
        expect(cls).toContain("from-[#0d8ecf]");
    });

    it("returns ring/border classes when isCurrent is true", () => {
        const cls = getStepClasses({ isCompleted: false, isCurrent: true, showAmber: false });
        expect(cls).toContain("ring-5");
    });

    it("returns slate classes for inactive step", () => {
        const cls = getStepClasses({ isCompleted: false, isCurrent: false, showAmber: false });
        expect(cls).toContain("slate");
    });
});

// ─── getLabelClasses ──────────────────────────────────────────────────────────
describe("getLabelClasses", () => {
    it("returns amber text for showAmber", () => {
        expect(getLabelClasses({ isCompleted: false, isCurrent: false, showAmber: true })).toContain("amber");
    });

    it("returns blue bold text for current", () => {
        const cls = getLabelClasses({ isCompleted: false, isCurrent: true, showAmber: false });
        expect(cls).toContain("font-bold");
        expect(cls).toContain("#0d8ecf");
    });

    it("returns semibold slate for completed", () => {
        const cls = getLabelClasses({ isCompleted: true, isCurrent: false, showAmber: false });
        expect(cls).toContain("font-semibold");
        expect(cls).toContain("slate-700");
    });

    it("returns muted slate for inactive", () => {
        const cls = getLabelClasses({ isCompleted: false, isCurrent: false, showAmber: false });
        expect(cls).toContain("slate-500");
    });
});

// ─── getStepIcon ──────────────────────────────────────────────────────────────
describe("getPricingStepTooltip", () => {
    it("returns pricing status when present", () => {
        expect(getPricingStepTooltip("Completely Updated")).toBe("Completely Updated");
    });

    it("returns undefined when pricing status is missing", () => {
        expect(getPricingStepTooltip()).toBeUndefined();
    });
});

describe("getStepIcon", () => {
    it("renders amber Circle when showAmber", () => {
        render(<>{getStepIcon({ isCompleted: false, isCurrent: false, showAmber: true })}</>);
        expect(screen.getByTestId("icon-circle")).toHaveClass("text-amber-500");
    });

    it("renders Check icon when completed", () => {
        render(<>{getStepIcon({ isCompleted: true, isCurrent: false, showAmber: false })}</>);
        expect(screen.getByTestId("icon-check")).toBeInTheDocument();
    });

    it("renders Circle when current (not completed, not amber)", () => {
        render(<>{getStepIcon({ isCompleted: false, isCurrent: true, showAmber: false })}</>);
        expect(screen.getByTestId("icon-circle")).toBeInTheDocument();
    });

    it("renders empty Circle when inactive", () => {
        render(<>{getStepIcon({ isCompleted: false, isCurrent: false, showAmber: false })}</>);
        expect(screen.getByTestId("icon-circle")).toBeInTheDocument();
    });
});
