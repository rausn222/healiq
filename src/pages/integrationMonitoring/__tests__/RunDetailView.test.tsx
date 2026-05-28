import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import RunDetailView from "../RunDetailView";

// ✅ Mock dependencies
vi.mock("@/helpers/integration-monitoring/integration-monitoring-helper", () => ({
  formatTs: (val: string) => `formatted-${val}`,
}));

vi.mock("./RunStatusBadge", () => ({
  default: (props: any) => (
    <div data-testid="status-badge">{props.status}</div>
  ),
}));

vi.mock("./Meta", () => ({
  default: (props: any) => (
    <div data-testid="meta">
      {props.label}: {props.value}
    </div>
  ),
}));

vi.mock("./Count", () => ({
  default: (props: any) => (
    <div data-testid="count">
      {props.label}: {props.value}
    </div>
  ),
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

describe("RunDetailView (Vitest)", () => {
  const mockRun = {
    integrationName: "Test Integration",
    runId: "RUN123",
    status: "SUCCESS",
    source: "SAP",
    runDate: "2026-01-01",
    start_time: "10:00",
    end_time: "10:30",
    lifecycle_status: "Completed",
    lastRunTimestamp: "123456",
    recordsReceived: 100,
    recordsSuccessful: 90,
    recordsFailed: 10,
    failedRecords: [
      {
        recordId: "MAT1",
        dataObject: "file1.csv",
        errorMessage: "Error occurred",
        failureTimestamp: "999",
      },
    ],
  };

  it("renders basic run details", () => {
    render(<RunDetailView run={mockRun} onBack={vi.fn()} />);

    expect(screen.getByText("Test Integration")).toBeInTheDocument();
    expect(screen.getByText("RUN123")).toBeInTheDocument();
  });

  it("renders meta fields", () => {
    render(<RunDetailView run={mockRun} onBack={vi.fn()} />);

    expect(screen.getByText(/Source System/i)).toBeInTheDocument();
    expect(screen.getByText(/Run Date/i)).toBeInTheDocument();
  });

  it("displays correct success rate", () => {
    render(<RunDetailView run={mockRun} onBack={vi.fn()} />);

    expect(screen.getByText("90%")).toBeInTheDocument();
  });

  it("applies correct progress color (amber for 90%)", () => {
    render(<RunDetailView run={mockRun} onBack={vi.fn()} />);

    const bar = document.querySelector('[style*="width: 90%"]');

    expect(bar).toBeInTheDocument();
    expect(bar).toHaveClass("bg-amber-500");
  });

  it("calls onBack when button is clicked", () => {
    const onBack = vi.fn();

    render(<RunDetailView run={mockRun} onBack={onBack} />);

    fireEvent.click(screen.getByRole("button"));

    expect(onBack).toHaveBeenCalledOnce();
  });

  it("renders failed records table", () => {
    render(<RunDetailView run={mockRun} onBack={vi.fn()} />);

    expect(screen.getByText(/Failed Records/i)).toBeInTheDocument();
    expect(screen.getByText("MAT1")).toBeInTheDocument();
    expect(screen.getByText("file1.csv")).toBeInTheDocument();
    expect(screen.getByText("Error occurred")).toBeInTheDocument();
    expect(screen.getByText("formatted-999")).toBeInTheDocument();
  });

  it("hides failed records section when empty", () => {
    const noFailures = { ...mockRun, failedRecords: [] };

    render(<RunDetailView run={noFailures} onBack={vi.fn()} />);

    expect(screen.queryByText(/Failed Records/i)).not.toBeInTheDocument();
  });

  it("shows green bar at 100%", () => {
    const full = {
      ...mockRun,
      recordsSuccessful: 100,
      recordsFailed: 0,
    };

    render(<RunDetailView run={full} onBack={vi.fn()} />);

    const bar = document.querySelector('[style*="width: 100%"]');
    expect(bar).toHaveClass("bg-emerald-500");
  });

  it("shows red bar for low success", () => {
    const low = {
      ...mockRun,
      recordsSuccessful: 10,
    };

    render(<RunDetailView run={low} onBack={vi.fn()} />);

    const bar = document.querySelector('[style*="width: 10%"]');
    expect(bar).toHaveClass("bg-red-500");
  });
});