import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
    relativeTime,
    getNotificationBgColor,
    getNotificationCategory,
    categoryLabel,
    typeBadgeClass,
    typeIconColor,
    matchesSearch,
    EmptyState,
} from "../notifications-helper";

// ─── Icon mocks ───────────────────────────────────────────────────────────────
vi.mock("lucide-react", () => ({
    Activity:   () => <span data-testid="icon-activity" />,
    UserCheck:  () => <span data-testid="icon-user-check" />,
    Mail:       () => <span data-testid="icon-mail" />,
    Layers:     () => <span data-testid="icon-layers" />,
    Bell:       () => <span data-testid="icon-bell" />,
    Inbox:      () => <span data-testid="icon-inbox" />,
    CheckCheck: () => <span data-testid="icon-checkcheck" />,
}));

vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.filter(Boolean).join(" "),
}));

vi.mock("@/lib/constants", () => ({
    CATEGORIES: [
        { id: "all",        label: "All" },
        { id: "bulk",       label: "Bulk" },
        { id: "assignment", label: "Assignment" },
        { id: "finance",    label: "Finance" },
    ],
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog:            ({ children }: any) => <div>{children}</div>,
    DialogContent:     ({ children }: any) => <div>{children}</div>,
    DialogHeader:      ({ children }: any) => <div>{children}</div>,
    DialogTitle:       ({ children }: any) => <div>{children}</div>,
    DialogDescription: ({ children }: any) => <div>{children}</div>,
}));

// ─── relativeTime ─────────────────────────────────────────────────────────────
describe("relativeTime", () => {
    afterEach(() => vi.useRealTimers());

    it("returns 'just now' for < 60 seconds ago", () => {
        vi.setSystemTime(new Date("2024-01-01T12:00:30Z"));
        expect(relativeTime("2024-01-01T12:00:00Z")).toBe("just now");
    });

    it("returns minutes ago", () => {
        vi.setSystemTime(new Date("2024-01-01T12:05:00Z"));
        expect(relativeTime("2024-01-01T12:00:00Z")).toBe("5m ago");
    });

    it("returns hours ago", () => {
        vi.setSystemTime(new Date("2024-01-01T15:00:00Z"));
        expect(relativeTime("2024-01-01T12:00:00Z")).toBe("3h ago");
    });

    it("returns days ago", () => {
        vi.setSystemTime(new Date("2024-01-04T12:00:00Z"));
        expect(relativeTime("2024-01-01T12:00:00Z")).toBe("3d ago");
    });
});

// ─── getNotificationBgColor ───────────────────────────────────────────────────
describe("getNotificationBgColor", () => {
    it("returns violet classes for lifecycle", () => {
        expect(getNotificationBgColor("lifecycle")).toBe("bg-violet-50 border-violet-200");
    });
    it("returns emerald classes for assignment", () => {
        expect(getNotificationBgColor("assignment")).toBe("bg-emerald-50 border-emerald-200");
    });
    it("returns amber classes for finance", () => {
        expect(getNotificationBgColor("finance")).toBe("bg-amber-50 border-amber-200");
    });
    it("returns indigo classes for bulk", () => {
        expect(getNotificationBgColor("bulk")).toBe("bg-indigo-50 border-indigo-200");
    });
    it("returns gray classes for unknown", () => {
        expect(getNotificationBgColor("unknown")).toBe("bg-gray-50 border-gray-200");
    });
});

// ─── getNotificationCategory ──────────────────────────────────────────────────
describe("getNotificationCategory", () => {
    it("returns 'all' for undefined", () => {
        expect(getNotificationCategory(undefined)).toBe("all");
    });
    it("maps known categories correctly", () => {
        expect(getNotificationCategory("lifecycle")).toBe("lifecycle");
        expect(getNotificationCategory("bulk")).toBe("bulk");
        expect(getNotificationCategory("assignment")).toBe("assignment");
        expect(getNotificationCategory("finance")).toBe("finance");
    });
    it("returns 'all' for unknown category", () => {
        expect(getNotificationCategory("unknown")).toBe("all");
    });
});

// ─── categoryLabel ────────────────────────────────────────────────────────────
describe("categoryLabel", () => {
    it("returns 'Bulk' for bulk type", () => {
        expect(categoryLabel("bulk")).toBe("Bulk");
    });
    it("returns 'All' label for unknown type (falls back to 'all' category)", () => {
        // getNotificationCategory("xyz") → "all"; CATEGORIES mock has label "All"
        expect(categoryLabel("xyz")).toBe("All");
    });
    it("returns 'Finance' for finance type", () => {
        expect(categoryLabel("finance")).toBe("Finance");
    });
});

// ─── typeBadgeClass ───────────────────────────────────────────────────────────
describe("typeBadgeClass", () => {
    it("returns violet classes for lifecycle", () => {
        expect(typeBadgeClass("lifecycle")).toContain("violet");
    });
    it("returns indigo classes for bulk", () => {
        expect(typeBadgeClass("bulk")).toContain("indigo");
    });
    it("returns emerald classes for assignment", () => {
        expect(typeBadgeClass("assignment")).toContain("emerald");
    });
    it("returns amber classes for finance", () => {
        expect(typeBadgeClass("finance")).toContain("amber");
    });
    it("returns muted for unknown", () => {
        expect(typeBadgeClass(undefined)).toContain("muted");
    });
});

// ─── typeIconColor ────────────────────────────────────────────────────────────
describe("typeIconColor", () => {
    it("returns violet classes for lifecycle", () => {
        expect(typeIconColor("lifecycle")).toContain("violet");
    });
    it("returns indigo classes for bulk", () => {
        expect(typeIconColor("bulk")).toContain("indigo");
    });
    it("returns emerald classes for assignment", () => {
        expect(typeIconColor("assignment")).toContain("emerald");
    });
    it("returns amber classes for finance", () => {
        expect(typeIconColor("finance")).toContain("amber");
    });
    it("returns muted for undefined", () => {
        expect(typeIconColor(undefined)).toContain("muted");
    });
});

// ─── matchesSearch ────────────────────────────────────────────────────────────
describe("matchesSearch", () => {
    const n: any = {
        title: "Order Assigned",
        body: "Your order was assigned",
        cbu_code: "CBU-001",
    };

    it("returns true when query is empty", () => {
        expect(matchesSearch(n, "")).toBe(true);
        expect(matchesSearch(n, "   ")).toBe(true);
    });

    it("matches against title (case-insensitive)", () => {
        expect(matchesSearch(n, "order")).toBe(true);
        expect(matchesSearch(n, "ORDER")).toBe(true);
    });

    it("matches against body", () => {
        expect(matchesSearch(n, "assigned")).toBe(true);
    });

    it("matches against cbu_code", () => {
        expect(matchesSearch(n, "CBU-001")).toBe(true);
    });

    it("returns false when no field matches", () => {
        expect(matchesSearch(n, "xyz-nonexistent")).toBe(false);
    });
});

// ─── EmptyState component ─────────────────────────────────────────────────────
describe("EmptyState", () => {
    it("shows 'You're all caught up' for inbox with no filters", () => {
        render(<EmptyState tab="inbox" hasFilters={false} />);
        expect(screen.getByText("You're all caught up")).toBeInTheDocument();
    });

    it("shows 'No read notifications yet' for read tab with no filters", () => {
        render(<EmptyState tab="read" hasFilters={false} />);
        expect(screen.getByText("No read notifications yet")).toBeInTheDocument();
    });

    it("shows filter hint when hasFilters is true", () => {
        render(<EmptyState tab="inbox" hasFilters={true} />);
        expect(screen.getByText("No notifications match your filters")).toBeInTheDocument();
        expect(screen.getByText(/Try clearing filters/)).toBeInTheDocument();
    });
});
