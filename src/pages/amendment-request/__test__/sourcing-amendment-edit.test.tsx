import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";

import SourcingAmendmentReview from "../sourcing-amendment-review";

vi.mock("@/components/ui/textarea", () => ({
  Textarea: ({
    value,
    onChange,
    placeholder,
    rows,
    className,
  }: {
    value?: string;
    onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
    placeholder?: string;
    rows?: number;
    className?: string;
  }) => (
    <textarea
      aria-label="business-justification"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={className}
    />
  ),
}));

vi.mock("@/components/ui/label", () => ({
  Label: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <label className={className}>{children}</label>,
}));

vi.mock("@/constants/amendment-request", () => ({
  APPROVAL_CHAIN: ["Requester", "Customer Team", "Supply Planner", "Approver"],
}));

const sourcingReviewDomMock = [
  {
    geoName: "Rajasthan",
    depotId: "JPRH",
    sourcingDepotId: "JPRH",
    isCentralized: false,
  },
  {
    geoName: "Uttar Pradesh",
    depotId: "LKNU",
    sourcingDepotId: "GZBU",
    isCentralized: true,
  },
  {
    geoName: "Uttar Pradesh",
    depotId: "SMRU",
    sourcingDepotId: "SMRU",
    isCentralized: false,
  },
];

const defaultProps = {
  sourcingType: "centralized" as const,
  sourcingDom: [],
  depotSourceMap: {},
  sourcingDepots: [],
  disabledDepotSet: new Set<string>(),

  sourcingReviewDom: sourcingReviewDomMock,
  effectiveDate: "2026-07-20",
  businessJustification: "Business requirement for sourcing change",
  sourcingMap: [],
  isChangedDepotSourceMap: false,

  changeSourcingTypeHandler: vi.fn(),
  changeDepotSourceMapHandler: vi.fn(),
  resetDepotSourceMapHandler: vi.fn(),
  setEffectiveDate: vi.fn(),
  setBusinessJustification: vi.fn(),
};

describe("SourcingAmendmentReview", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders changes requested section", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Changes Requested")).toBeInTheDocument();
  });

  it("renders table headers correctly", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Geography")).toBeInTheDocument();
    expect(screen.getByText("Selected DC")).toBeInTheDocument();
    expect(screen.getByText("Sourcing DC")).toBeInTheDocument();
  });

  it("renders sourcing review rows correctly", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    const rows = screen.getAllByRole("row");

    expect(rows).toHaveLength(4);

    const firstRowCells = within(rows[1]).getAllByRole("cell");
    const secondRowCells = within(rows[2]).getAllByRole("cell");
    const thirdRowCells = within(rows[3]).getAllByRole("cell");

    expect(firstRowCells[0]).toHaveTextContent("Rajasthan");
    expect(firstRowCells[1]).toHaveTextContent("JPRH");
    expect(firstRowCells[2]).toHaveTextContent("JPRH");

    expect(secondRowCells[0]).toHaveTextContent("Uttar Pradesh");
    expect(secondRowCells[1]).toHaveTextContent("LKNU");
    expect(secondRowCells[2]).toHaveTextContent("GZBU");

    expect(thirdRowCells[0]).toHaveTextContent("Uttar Pradesh");
    expect(thirdRowCells[1]).toHaveTextContent("SMRU");
    expect(thirdRowCells[2]).toHaveTextContent("SMRU");
  });

  it("applies centralized style for centralized row", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    const rows = screen.getAllByRole("row");
    const secondRowCells = within(rows[2]).getAllByRole("cell");

    const geoBadge = within(secondRowCells[0]).getByText("Uttar Pradesh");

    expect(geoBadge).toHaveClass("bg-emerald-100");
    expect(geoBadge).toHaveClass("text-emerald-700");
    expect(geoBadge).toHaveClass("border-emerald-300");
  });

  it("applies decentralized style for non-centralized row", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    const rows = screen.getAllByRole("row");
    const firstRowCells = within(rows[1]).getAllByRole("cell");

    const geoBadge = within(firstRowCells[0]).getByText("Rajasthan");

    expect(geoBadge).toHaveClass("bg-blue-100");
    expect(geoBadge).toHaveClass("text-blue-700");
    expect(geoBadge).toHaveClass("border-blue-300");
  });

  it("renders business justification textarea with value", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    const textarea = screen.getByLabelText(
      "business-justification"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("Business requirement for sourcing change");

    expect(textarea).toHaveAttribute(
      "placeholder",
      "Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
    );

    expect(textarea).toHaveAttribute("rows", "3");
  });

  it("calls setBusinessJustification when textarea value changes", () => {
    const setBusinessJustification = vi.fn();

    render(
      <SourcingAmendmentReview
        {...defaultProps}
        setBusinessJustification={setBusinessJustification}
      />
    );

    const textarea = screen.getByLabelText("business-justification");

    fireEvent.change(textarea, {
      target: {
        value: "Updated business justification",
      },
    });

    expect(setBusinessJustification).toHaveBeenCalledTimes(1);
    expect(setBusinessJustification).toHaveBeenCalledWith(
      "Updated business justification"
    );
  });

  it("renders approval chain section", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Approval Chain")).toBeInTheDocument();
    expect(screen.getByText("Requester")).toBeInTheDocument();
    expect(screen.getByText("Customer Team")).toBeInTheDocument();
    expect(screen.getByText("Supply Planner")).toBeInTheDocument();
    expect(screen.getByText("Approver")).toBeInTheDocument();
  });

  it("renders approval chain arrows except after last item", () => {
    render(<SourcingAmendmentReview {...defaultProps} />);

    expect(screen.getAllByText("→")).toHaveLength(3);
  });

  it("handles empty sourcingReviewDom safely", () => {
    render(
      <SourcingAmendmentReview
        {...defaultProps}
        sourcingReviewDom={[]}
      />
    );

    expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    expect(screen.getByText("Geography")).toBeInTheDocument();
    expect(screen.getByText("Selected DC")).toBeInTheDocument();
    expect(screen.getByText("Sourcing DC")).toBeInTheDocument();

    const rows = screen.getAllByRole("row");

    expect(rows).toHaveLength(1);
  });

  it("handles empty business justification safely", () => {
    render(
      <SourcingAmendmentReview
        {...defaultProps}
        businessJustification=""
      />
    );

    const textarea = screen.getByLabelText(
      "business-justification"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("");
  });
});