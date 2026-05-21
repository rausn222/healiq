import { describe, it, expect, vi, beforeAll } from "vitest";
import { render } from "@testing-library/react";
import "@testing-library/jest-dom";

import {
    relativeTime,
    getNotificationIcon,
    getNotificationBgColor,
    getNotificationCategory,
    categoryLabel,
    typeBadgeClass,
    typeIconColor,
    TypeIcon,
} from "./notifications-helper";

// Mock constants
vi.mock("@/lib/constants", () => ({
    CATEGORIES: [
        { id: "all", label: "All" },
        { id: "lifecycle", label: "Lifecycle" },
        { id: "bulk", label: "Bulk" },
        { id: "assignment", label: "Assignment" },
        { id: "finance", label: "Finance" },
    ],
}));

// Mock time
beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-01T00:00:00Z"));
});

describe("relativeTime", () => {
    it("returns 'just now' for < 1 min", () => {
        const date = new Date(Date.now() - 30 * 1000).toISOString();
        expect(relativeTime(date)).toBe("just now");
    });

    it("returns minutes", () => {
        const date = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        expect(relativeTime(date)).toBe("5m ago");
    });

    it("returns hours", () => {
        const date = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
        expect(relativeTime(date)).toBe("2h ago");
    });

    it("returns days", () => {
        const date = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
        expect(relativeTime(date)).toBe("2d ago");
    });
});

describe("getNotificationCategory", () => {
    it("returns correct category", () => {
        expect(getNotificationCategory("bulk")).toBe("bulk");
    });

    it("returns 'all' for unknown", () => {
        expect(getNotificationCategory("unknown")).toBe("all");
    });

    it("returns 'all' for undefined", () => {
        expect(getNotificationCategory(undefined)).toBe("all");
    });
});

describe("getNotificationBgColor", () => {
    it("returns correct bg color", () => {
        expect(getNotificationBgColor("bulk")).toContain("bg-indigo");
    });

    it("returns default for unknown", () => {
        expect(getNotificationBgColor("x")).toContain("bg-gray");
    });
});

describe("typeBadgeClass", () => {
    it("returns lifecycle class", () => {
        expect(typeBadgeClass("lifecycle")).toContain("violet");
    });

    it("returns default", () => {
        expect(typeBadgeClass("unknown")).toContain("bg-muted");
    });
});

describe("typeIconColor", () => {
    it("returns correct class", () => {
        expect(typeIconColor("finance")).toContain("amber");
    });

    it("returns default", () => {
        expect(typeIconColor("unknown")).toContain("bg-muted");
    });
});

describe("categoryLabel", () => {
    it("returns correct label", () => {
        expect(categoryLabel("bulk")).toBe("Bulk");
    });

    it("returns fallback", () => {
        expect(categoryLabel("unknown")).toBe("All");
    });
});

describe("getNotificationIcon", () => {
    it("renders lifecycle icon", () => {
        const el = getNotificationIcon("lifecycle");
        const { container } = render(el);
        expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("renders default icon", () => {
        const el = getNotificationIcon("unknown");
        const { container } = render(el);
        expect(container.querySelector("svg")).toBeInTheDocument();
    });
});

describe("TypeIcon", () => {
    const mockNotification: any = {
        category: "bulk",
    };

    it("renders bulk icon", () => {
        const { container } = render(<TypeIcon n={mockNotification} />);

        expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("renders default icon", () => {
        const { container } = render(<TypeIcon n={{ category: "unknown" }} />);
        expect(container.querySelector("svg")).toBeInTheDocument();
    });

    it("applies correct class", () => {
        const { container } = render(<TypeIcon n={{ category: "finance" }} />);
        const div = container.querySelector("div");
        expect(div).toHaveClass("bg-amber-50");
    });
});