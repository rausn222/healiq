import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { StatusFlow } from "./status-flow";

/* ─────────────────────────────────────────────
   MOCKS
────────────────────────────────────────────── */

// Mock STATUS_FLOW
vi.mock("@/lib/constants", () => ({
  STATUS_FLOW: ["Draft", "Active", "Completed"],
}));

// Mock lifecycle flag helper
vi.mock("@/controllers/useLifecycleData", () => ({
  getLifecycleFlagClasses: (flag: string) => `flag-${flag}`,
}));

/* ─────────────────────────────────────────────
   TESTS
────────────────────────────────────────────── */

describe("StatusFlow", () => {
  it("renders container and heading", () => {
    render(<StatusFlow currentStatus="Draft" />);

    expect(
      screen.getByTestId("status-flow-container")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Status Progress")
    ).toBeInTheDocument();
  });

  it("renders all status labels from STATUS_FLOW", () => {
    render(<StatusFlow currentStatus="Draft" />);

    expect(screen.getByText("Draft")).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Completed")).toBeInTheDocument();
  });

  it("marks first status as current when currentStatus is Draft", () => {
    render(<StatusFlow currentStatus="Draft" />);

    const currentStep = screen.getByTestId("status-step-0");
    const nextStep = screen.getByTestId("status-step-1");

    expect(currentStep).toHaveClass("border-[#0d8ecf]");
    expect(nextStep).toHaveClass("border-slate-300");
  });

  it("marks previous steps as completed", () => {
    render(<StatusFlow currentStatus="Active" />);

    const completedStep = screen.getByTestId("status-step-0");
    const currentStep = screen.getByTestId("status-step-1");

    expect(completedStep).toHaveClass("bg-gradient-to-br");
    expect(currentStep).toHaveClass("ring-5");
  });

  it("renders check icon for completed statuses", () => {
    render(<StatusFlow currentStatus="Active" />);

    // Completed step should render Check (svg)
    const completed = screen.getByTestId("status-step-0").querySelector("svg");
    expect(completed).toBeInTheDocument();
  });

  it("renders circle icon for current and future statuses", () => {
    render(<StatusFlow currentStatus="Draft" />);

    const currentIcon = screen
      .getByTestId("status-step-0")
      .querySelector("svg");

    expect(currentIcon).toBeInTheDocument();
  });

  it("applies bold label style to current status", () => {
    render(<StatusFlow currentStatus="Active" />);

    const activeLabel = screen.getByTestId("status-label-1");
    expect(activeLabel).toHaveClass("font-bold");
  });

  it("renders lifecycle color flag on current status when colorFlag is provided", () => {
    render(
      <StatusFlow currentStatus="Active" colorFlag="red" />
    );

    const flag = screen.getByTestId("status-flow-flag");
    expect(flag).toBeInTheDocument();
    expect(flag).toHaveClass("flag-red");
  });

  it("does not render lifecycle flag when colorFlag is not provided", () => {
    render(<StatusFlow currentStatus="Active" />);

    expect(
      screen.queryByTestId("status-flow-flag")
    ).not.toBeInTheDocument();
  });

  it("sets progress bar width to 100% when last status is current", () => {
    render(<StatusFlow currentStatus="Completed" />);

    const progressBars = document.querySelectorAll(
      ".absolute.top-5.left-0.h-1"
    );

    // foreground progress bar is the second one
    const progress = progressBars[1] as HTMLElement;

    expect(progress).toHaveStyle({ width: "100%" });
  });

  it("calculates progress bar width correctly for intermediate status", () => {
    render(<StatusFlow currentStatus="Active" />);

    const progressBars = document.querySelectorAll(
      ".absolute.top-5.left-0.h-1"
    );

    const progress = progressBars[1] as HTMLElement;

    // (currentIndex + 1) / total = (1 + 1) / 3 = 66.66%
    expect(progress.style.width).toContain("66");
  });

  it("handles null currentStatus gracefully", () => {
    render(<StatusFlow currentStatus={null} />);

    // No crash, still renders labels
    expect(screen.getByText("Draft")).toBeInTheDocument();
  });
});
