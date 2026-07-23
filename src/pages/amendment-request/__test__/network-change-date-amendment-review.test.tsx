import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import { render, screen } from "@testing-library/react";

import NetworkChangeDateAmendmentReview from "../network-change-date-amendment-review";

vi.mock("@/constants/amendment-request", () => ({
  APPROVAL_CHAIN: ["Requester", "Customer Team", "Supply Planner", "Approver"],
}));

vi.mock("@/utils/paidbible_utils", () => ({
  formatDateForInput: (date: Date | string | null | undefined): string => {
    if (!date) return "";

    if (typeof date === "string") {
      return date.split("T")[0];
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  },
}));

const defaultProps = {
  currentNetworkChangeDate: "2026-07-20",
  requestedNetworkChangeDate: "2026-07-25",
  requestedNCDate: "2026-07-30",
  setRequestedNCDate: vi.fn(),

  clearanceNote: "MSTN clearance was not completed",
  setClearanceNote: vi.fn(),

  businessJustification: "Need to push network change date",
  setBusinessJustification: vi.fn(),

  effectiveDate: "2026-08-01",
  setEffectiveDate: vi.fn(),
};

describe("NetworkChangeDateAmendmentReview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 6, 16)); // 16 July 2026
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders changes requested section", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    expect(screen.getByText("Changes Requested")).toBeInTheDocument();
  });

  it.each([
    { label: "Current Network Change Date", value: "2026-07-20" },
    { label: "Requested Network Change Date", value: "2026-07-30" },
  ])("renders $label label and value", ({ label, value }) => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByText(value)).toBeInTheDocument();
  });

  it("renders MSTN clearance note label and value", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    expect(screen.getByText("MSTN Clearance Note")).toBeInTheDocument();
    expect(
      screen.getByText("MSTN clearance was not completed")
    ).toBeInTheDocument();
  });

  it("renders business justification label", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    // BusinessJustificationReview renders <p>Business Justification</p>
    expect(screen.getByText("Business Justification")).toBeInTheDocument();
  });

  it("renders business justification value as read-only text", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    expect(
      screen.getByText("Need to push network change date")
    ).toBeInTheDocument();
  });

  it("renders effective date label", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    // BusinessJustificationReview renders <p>Effective Date</p>
    expect(screen.getByText("Effective Date")).toBeInTheDocument();
  });

  it("renders effective date value formatted", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    // formatDateForInput("2026-08-01") = "2026-08-01"
    expect(screen.getByText("2026-08-01")).toBeInTheDocument();
  });

  it("renders approval chain section", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Approval Chain")).toBeInTheDocument();
    expect(screen.getByText("Requester")).toBeInTheDocument();
    expect(screen.getByText("Customer Team")).toBeInTheDocument();
    expect(screen.getByText("Supply Planner")).toBeInTheDocument();
    expect(screen.getByText("Approver")).toBeInTheDocument();
  });

  it("renders approval chain arrows except after last item", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);
    expect(screen.getAllByText("→")).toHaveLength(3);
  });

  it("handles empty clearance note safely", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        clearanceNote=""
      />
    );

    expect(screen.getByText("MSTN Clearance Note")).toBeInTheDocument();
    // clearanceNote="" → component renders {clearanceNote ?? "-"} = ""
    // just verify no crash
  });

  it("handles empty business justification safely", () => {
    const { container } = render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        businessJustification=""
      />
    );

    expect(container).toBeInTheDocument();
    expect(screen.getByText("Business Justification")).toBeInTheDocument();
  });

  it("handles null effective date safely — renders dash", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        effectiveDate={null}
      />
    );

    // BusinessJustificationReview: {effectiveDate ? formatDate(effectiveDate) : "-"}
    expect(screen.getByText("-")).toBeInTheDocument();
  });

  it("formats effective date when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        effectiveDate="2026-08-01T10:30:00.000Z"
      />
    );

    // formatDateForInput splits on "T": "2026-08-01"
    expect(screen.getByText("2026-08-01")).toBeInTheDocument();
  });

  it("renders requestedNCDate as-is when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        requestedNCDate="2026-07-30T10:30:00.000Z"
      />
    );

    expect(screen.getByText("2026-07-30T10:30:00.000Z")).toBeInTheDocument();
  });
});
