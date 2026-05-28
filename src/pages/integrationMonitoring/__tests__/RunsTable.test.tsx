import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import RunsTable from "../RunsTable";

// Mock helpers
vi.mock("@/helpers/integration-monitoring/integration-monitoring-helper", () => ({
    formatTs: (val: string) => `formatted-${val}`,
}));

// Mock constants
vi.mock("@/constants/integration-monitoring", () => ({
    filterStatus: {
        all: "All",
        SUCCESS: "Success",
        PARTIAL: "Partial",
        FAILED: "Failed",
    },
    pagination: {
        prevButtonLabel: "Prev",
        nextButtonLabel: "Next",
    },
    runTable: {
        headers: {
            runDate: "Run Date",
            integration: "Integration",
            source: "Source",
            received: "Received",
            successful: "Successful",
            failed: "Failed",
            status: "Status",
            lastRun: "Last Run",
        },
        viewButtonLabel: "View",
    },
}));

// Mock components
vi.mock("./RunStatusBadge", () => ({
    default: ({ status }: any) => <span>{status}</span>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...props }: any) => (
        <button {...props}>{children}</button>
    ),
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));

describe("RunsTable (Vitest)", () => {
    const mockData = [
        {
            runId: "1",
            runDate: "2026-01-01",
            integrationName: "Integration A",
            source: "SAP",
            recordsReceived: 100,
            recordsSuccessful: 80,
            recordsFailed: 20,
            status: "SUCCESS",
            lastRunTimestamp: "111",
        },
    ];

    const defaultProps = {
        data: mockData,
        onViewDetails: vi.fn(),
        statsValue: {
            total_run: 10,
            total_success: 7,
            total_partial: 2,
            total_failed: 1,
        },
        dateFilter: "all",
        setDateFilter: vi.fn(),
        statusFilter: "all",
        setStatusFilter: vi.fn(),
        page: 1,
        setPage: vi.fn(),
        totalPages: 3,
        isLoading: false,
    };

    it("renders KPI values", () => {
        render(<RunsTable {...defaultProps} />);

        expect(screen.getByText("10")).toBeInTheDocument(); // total runs
        expect(screen.getByText("7")).toBeInTheDocument(); // success
        expect(screen.getByText("2")).toBeInTheDocument(); // partial
        expect(screen.getByText("1")).toBeInTheDocument(); // failed
    });

    it("renders table data", () => {
        render(<RunsTable {...defaultProps} />);

        expect(screen.getByText("Integration A")).toBeInTheDocument();
        expect(screen.getByText("SAP")).toBeInTheDocument();
        expect(screen.getByText("100")).toBeInTheDocument();
        expect(screen.getByText("80")).toBeInTheDocument();
        expect(screen.getByText("20")).toBeInTheDocument();
        expect(screen.getByText("formatted-111")).toBeInTheDocument();
    });

    it("calls onViewDetails when View button clicked", () => {
        render(<RunsTable {...defaultProps} />);

        fireEvent.click(screen.getByText("View"));

        expect(defaultProps.onViewDetails).toHaveBeenCalledWith(mockData[0]);
    });

    it("handles date filter change and resets page", () => {
        render(<RunsTable {...defaultProps} />);

        const select = screen.getAllByRole("combobox")[0];

        fireEvent.change(select, { target: { value: "2026-01-01" } });

        expect(defaultProps.setDateFilter).toHaveBeenCalledWith("2026-01-01");
        expect(defaultProps.setPage).toHaveBeenCalledWith(1);
    });

    it("handles status filter change", () => {
        render(<RunsTable {...defaultProps} />);

        const select = screen.getAllByRole("combobox")[1];

        fireEvent.change(select, { target: { value: "SUCCESS" } });

        expect(defaultProps.setStatusFilter).toHaveBeenCalledWith("SUCCESS");
    });

    it("pagination: next button works", () => {
        render(<RunsTable {...defaultProps} />);

        fireEvent.click(screen.getByText("Next"));

        expect(defaultProps.setPage).toHaveBeenCalledWith(2);
    });

    it("pagination: previous button works", () => {
        render(<RunsTable {...defaultProps} page={2} />);

        fireEvent.click(screen.getByText("Prev"));

        expect(defaultProps.setPage).toHaveBeenCalledWith(1);
    });

    it("disables prev button on first page", () => {
        render(<RunsTable {...defaultProps} page={1} />);

        expect(screen.getByText("Prev")).toBeDisabled();
    });

    it("disables next button on last page", () => {
        render(<RunsTable {...defaultProps} page={3} totalPages={3} />);

        expect(screen.getByText("Next")).toBeDisabled();
    });

    it("shows correct pagination text", () => {
        render(<RunsTable {...defaultProps} page={2} totalPages={5} />);

        expect(screen.getByText("Page 2 of 5")).toBeInTheDocument();
    });

    it("renders unique dates in filter dropdown", () => {
        const dataWithMultipleDates = [
            ...mockData,
            { ...mockData[0], runId: "2", runDate: "2026-01-02" },
        ];

        render(<RunsTable {...defaultProps} data={dataWithMultipleDates} />);
        const dateSelect = screen.getAllByRole("combobox")[0];
        const options = within(dateSelect).getAllByRole("option");
        // Extract option text
        const values = options.map((opt) => opt.textContent);
        expect(values).toContain("2026-01-01");
        expect(values).toContain("2026-01-02");
    });
});
