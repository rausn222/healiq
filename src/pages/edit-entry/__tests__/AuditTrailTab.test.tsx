import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { AuditTrailTab } from "../AuditTrailTab";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("../auditHelpers", () => ({
    getAuditActionDescription: (t: string) => `desc:${t}`,
    getRelativeTime: (ts: string) => `rel:${ts}`,
    renderPresentableValue: (v: any) => (v == null ? "—" : String(v)),
}));

vi.mock("@/components/ui/card", () => ({
    Card:        ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
    CardHeader:  ({ children }: any) => <div>{children}</div>,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("AuditTrailTab", () => {
    it("shows loading spinner when auditLoading is true", () => {
        render(<AuditTrailTab auditLogs={[]} auditLoading={true} />);
        // Loader2 icon renders — confirm no logs shown
        expect(screen.queryByText("No audit logs available")).not.toBeInTheDocument();
    });

    it("shows empty message when logs are empty and not loading", () => {
        render(<AuditTrailTab auditLogs={[]} auditLoading={false} />);
        expect(screen.getByText("No audit logs available")).toBeInTheDocument();
    });

    it("renders a log entry with owner name and relative time", () => {
        const logs = [
            {
                timestamp: "2024-06-01T10:00:00Z",
                owner_name: "Kumar, Raushan",
                changes: [],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        // getOwnerDisplay returns "Kumar, Raushan"
        expect(screen.getByText("Kumar, Raushan")).toBeInTheDocument();
        expect(screen.getByText("rel:2024-06-01T10:00:00Z")).toBeInTheDocument();
    });

    it("renders initials from owner name (first letters of comma-split parts)", () => {
        const logs = [
            {
                timestamp: "ts1",
                owner_name: "Sharma, Ajay",
                changes: [],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        // parts = ["Sharma", "Ajay"] → initials = "SA"
        expect(screen.getByText("SA")).toBeInTheDocument();
    });

    it("renders 'SYS' initials for null owner_name", () => {
        const logs = [
            {
                timestamp: "ts2",
                owner_name: null,
                changes: [],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        expect(screen.getByText("SYS")).toBeInTheDocument();
        expect(screen.getByText("System")).toBeInTheDocument();
    });

    it("renders change action description", () => {
        const logs = [
            {
                timestamp: "ts3",
                owner_name: "User",
                changes: [
                    { audit_id: "a1", type: "status", old_value: "Draft", new_value: "Active" },
                ],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        expect(screen.getByText("desc:status")).toBeInTheDocument();
    });

    it("renders 'added' change with new_value", () => {
        const logs = [
            {
                timestamp: "ts4",
                owner_name: "User",
                changes: [
                    { audit_id: "a2", type: "distribution_channel_added", old_value: null, new_value: "GT" },
                ],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        // New design shows the value in the To pill; no "Added:" label
        expect(screen.getByText("GT")).toBeInTheDocument();
    });

    it("renders 'removed' change with old_value", () => {
        const logs = [
            {
                timestamp: "ts5",
                owner_name: "User",
                changes: [
                    { audit_id: "a3", type: "distribution_depot_removed", old_value: "DEL", new_value: null },
                ],
            },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        // New design shows the value in the From pill; no "Removed:" label
        expect(screen.getByText("DEL")).toBeInTheDocument();
    });

    it("renders multiple log entries", () => {
        const logs = [
            { timestamp: "ts6", owner_name: "Alpha", changes: [] },
            { timestamp: "ts7", owner_name: "Beta",  changes: [] },
        ];
        render(<AuditTrailTab auditLogs={logs} auditLoading={false} />);
        expect(screen.getByText("Alpha")).toBeInTheDocument();
        expect(screen.getByText("Beta")).toBeInTheDocument();
    });
});
