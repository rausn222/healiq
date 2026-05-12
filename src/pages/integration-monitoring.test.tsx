import React from "react";
import { describe, it, beforeEach, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { IntegrationMonitoringContent } from "./integration-monitoring";
import { useIntegrationMonitoring } from "@/controllers/useIntegrationMonitoring";

/* ───────────────────── MOCKS ───────────────────── */

vi.mock("@/controllers/useIntegrationMonitoring", () => ({
    useIntegrationMonitoring: vi.fn(),
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableCell: ({ children }: any) => <td>{children}</td>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
}));

/* ───────────────────── TEST DATA ───────────────────── */

const apiEntries = [
    {
        run_date: "2025-01-10",
        integration_name: "Material Sync",
        source_system: "SAP",
        received: 100,
        successful: 100,
        failed: 0,
        run_status: "SUCCESS",
        last_run_timestamp: "2025-01-10T10:30:00Z",
        failed_records: [],
        success_records: [],
    },
    {
        run_date: "2025-01-11",
        integration_name: "Vendor Sync",
        source_system: "Oracle",
        received: 20,
        successful: 15,
        failed: 5,
        run_status: "PARTIAL",
        last_run_timestamp: "2025-01-11T12:00:00Z",
        failed_records: [
            {
                matnr: "MAT001",
                status: "failed",
                failure_reason: "Invalid price",
                source_file: "file1.csv",
            },
        ],
        success_records: [],
    },
];

/* ───────────────────── TESTS ───────────────────── */

describe("IntegrationMonitoringContent", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders Integration Monitoring header", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: [],
        });

        render(<IntegrationMonitoringContent />);

        expect(
            screen.getByText("Integration Monitoring")
        ).toBeInTheDocument();
    });

    it("renders table rows from API data", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        expect(screen.getByText("Material Sync")).toBeInTheDocument();
        expect(screen.getByText("Vendor Sync")).toBeInTheDocument();
        expect(screen.getByText("SAP")).toBeInTheDocument();
        expect(screen.getByText("Oracle")).toBeInTheDocument();
    });

    it("renders correct KPI counts", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        // Select the KPI grid
        const kpiGrid = screen.getAllByText("Total Runs")[0].closest("div")
            ?.parentElement;

        const scoped = within(kpiGrid);

        expect(
            scoped.getByText("Total Runs").previousSibling
        ).toHaveTextContent("2");

        expect(
            scoped.getByText("Success").previousSibling
        ).toHaveTextContent("1");
    });

    it("filters runs by status", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        fireEvent.change(
            screen.getByDisplayValue("All Status"),
            { target: { value: "SUCCESS" } }
        );

        expect(screen.getByText("Material Sync")).toBeInTheDocument();
        expect(screen.queryByText("Vendor Sync")).not.toBeInTheDocument();
    });

    it("opens run detail view when View is clicked", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        fireEvent.click(screen.getAllByText("View")[0]);

        expect(
            screen.getByText("Material Sync")
        ).toBeInTheDocument();

        expect(screen.getByText(/RUN-/i)).toBeInTheDocument();
    });

    it("navigates back from run detail view to table", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        // Open detail view
        fireEvent.click(screen.getAllByText("View")[1]);

        // Click BACK button correctly
        fireEvent.click(
            screen.getByRole("button", { name: "Integration Monitoring" })
        );

        // Table is visible again
        expect(
            screen.getByText("Vendor Sync")
        ).toBeInTheDocument();
    });

    it("renders Failed Records table when failures exist", () => {
        (useIntegrationMonitoring as vi.Mock).mockReturnValue({
            allEntries: apiEntries,
        });

        render(<IntegrationMonitoringContent />);

        fireEvent.click(screen.getAllByText("View")[1]);

        expect(
            screen.getByText("Failed Records (1)")
        ).toBeInTheDocument();

        expect(screen.getByText("MAT001")).toBeInTheDocument();
        expect(screen.getByText("Invalid price")).toBeInTheDocument();
    });
});