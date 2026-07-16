import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, test, expect, vi, beforeEach } from "vitest";
import { StatusFlow } from "../status-flow";

/* ─────────────────────────────────────────────
   MOCKS
────────────────────────────────────────────── */

// Mock STATUS_FLOW
vi.mock("@/lib/constants", () => ({
  STATUS_FLOW: [
    "Draft",
    "Active",
    "Pricing Updated",
    "Production Started",
    "FTR Approved",
    "Stock Movement Initiated",
    "Network Transition Complete",
  ],
}));

// Mock lifecycle flag helper
vi.mock("@/controllers/useLifecycleData", () => ({
  getLifecycleFlagClasses: vi.fn(() => "mock-flag-class"),
}));

vi.mock("@/controllers/useNetworkEntryForm", () => ({
  useNetworkEntryForm: vi.fn(),
}));

import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";

describe("StatusFlow Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders all status steps", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {},
    });

    render(<StatusFlow currentStatus="Active" />);

    expect(screen.getByTestId("status-flow-container")).toBeInTheDocument();

    const steps = [
      "Draft",
      "Active",
      "Pricing Updated",
      "Production Started",
      "FTR Approved",
      "Stock Movement Initiated",
      "Network Transition Complete",
    ];

    steps.forEach((status, index) => {
      expect(screen.getByTestId(`status-step-${index}`)).toBeInTheDocument();
      expect(screen.getByTestId(`status-label-${index}`)).toHaveTextContent(status);
    });
  });

  test("marks completed and current steps correctly", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {},
    });

    render(<StatusFlow currentStatus="Active" />);

    // Previous step should be completed (Draft)
    expect(screen.getByTestId("status-step-0").className).toMatch(/bg-gradient/);

    // Current step should have current styling (Active)
    expect(screen.getByTestId("status-step-1").className).toMatch(/ring-5/);
  });

  test("shows lifecycle flag when current + colorFlag exists", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {},
    });

    render(<StatusFlow currentStatus="Stock Movement Initiated" colorFlag="red" />);

    expect(screen.getByTestId("status-flow-flag")).toBeInTheDocument();
  });

  test("applies amber styling when pricing not completely updated", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {
        data: { status: "Pending" },
      },
    });

    render(<StatusFlow currentStatus="Pricing Updated" />);

    expect(screen.getByTestId("status-step-2").className).toMatch(/amber/);
    expect(screen.getByTestId("status-label-2").className).toMatch(/amber/);
  });

  test("does not apply amber when pricing completely updated", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {
        data: { status: "Completely Updated" },
      },
    });

    render(<StatusFlow currentStatus="Pricing Updated" />);

    expect(screen.getByTestId("status-step-2").className).not.toMatch(/amber/);
  });

  test("shows stock movement percentage", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {},
    });

    const lifecycleData = {
      data: {
        lifecycle: [
          {
            to_status: "Stock Movement Initiated",
            stockmovement_percentage: 42.6,
          },
        ],
      },
    };

    render(
      <StatusFlow
        currentStatus="Stock Movement Initiated"
        lifecycleData={lifecycleData}
      />
    );

    expect(screen.getByText("43%")).toBeInTheDocument();
  });

  test("does not show percentage if not available", () => {
    (useNetworkEntryForm as any).mockReturnValue({
      pricingSummary: {},
    });

    render(<StatusFlow currentStatus="Stock Movement Initiated" />);

    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });
});