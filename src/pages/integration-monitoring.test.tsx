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

const apiResponse = {
  data: [
    {
      run_date: "2025-01-10",
      integration_name: "Material Sync",
      source_system: "SAP",
      received: 100,
      successful: 100,
      failed: 0,
      run_status: "SUCCESS",
      lifecycle_status: "Completed",
      start_time: "10:00",
      end_time: "10:30",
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
      lifecycle_status: "Completed",
      start_time: "11:00",
      end_time: "12:00",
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
  ],
  meta: {
    total_run: 2,
    total_success: 1,
    total_partial: 1,
    total_failed: 0,
    total_pages: 2,
  },
};

/* ───────────────────── TESTS ───────────────────── */

describe("IntegrationMonitoringContent", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    (useIntegrationMonitoring as vi.Mock).mockReturnValue({
      allEntries: apiResponse,
      isLoading: false,
    });
  });

  it("renders header", () => {
    render(<IntegrationMonitoringContent />);

    expect(
      screen.getByText("Integration Monitoring")
    ).toBeInTheDocument();
  });

  it("renders table rows from API data", () => {
    render(<IntegrationMonitoringContent />);

    expect(screen.getByText("Material Sync")).toBeInTheDocument();
    expect(screen.getByText("Vendor Sync")).toBeInTheDocument();
    expect(screen.getByText("SAP")).toBeInTheDocument();
    expect(screen.getByText("Oracle")).toBeInTheDocument();
  });

  it("renders KPI values correctly", () => {
    render(<IntegrationMonitoringContent />);

    const kpiGrid = screen
      .getByText("Total Runs")
      .closest("div")?.parentElement;

    const scoped = within(kpiGrid!);

    expect(
      scoped.getByText("Total Runs").previousSibling
    ).toHaveTextContent("2");

    expect(
      scoped.getByText("Success").previousSibling
    ).toHaveTextContent("1");

    expect(
      scoped.getByText("Partial").previousSibling
    ).toHaveTextContent("1");
  });

  it("calls API again when status filter changes", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.change(screen.getByDisplayValue("All Status"), {
      target: { value: "SUCCESS" },
    });

    expect(useIntegrationMonitoring).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: "SUCCESS",
      })
    );
  });

  it("calls API again when date filter changes", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.change(screen.getByDisplayValue("All Dates"), {
      target: { value: "2025-01-10" },
    });

    expect(useIntegrationMonitoring).toHaveBeenLastCalledWith(
      expect.objectContaining({
        date: "2025-01-10",
      })
    );
  });

  it("pagination triggers API call", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.click(screen.getByText("Next"));

    expect(useIntegrationMonitoring).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 2,
      })
    );
  });

  it("opens run detail view", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.click(screen.getAllByText("View")[0]);

    expect(screen.getByText("Material Sync")).toBeInTheDocument();
    expect(screen.getByText(/RUN-/i)).toBeInTheDocument();
  });

  it("navigates back from detail view", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.click(screen.getAllByText("View")[1]);

    fireEvent.click(
      screen.getByRole("button", { name: "Integration Monitoring" })
    );

    expect(
      screen.getByText("Vendor Sync")
    ).toBeInTheDocument();
  });

  it("renders failed records table", () => {
    render(<IntegrationMonitoringContent />);

    fireEvent.click(screen.getAllByText("View")[1]);

    expect(
      screen.getByText("Failed Records (1)")
    ).toBeInTheDocument();

    expect(screen.getByText("MAT001")).toBeInTheDocument();
    expect(screen.getByText("Invalid price")).toBeInTheDocument();
  });
});
``