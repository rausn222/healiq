import React from "react";
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import NetworkChangeDateAmendmentReview from "../network-change-date-amendment-review";

vi.mock("@/components/ui/label", () => ({
  Label: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <label className={className}>{children}</label>,
}));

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
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={className}
    />
  ),
}));

vi.mock("@/components/ui/date-input", () => ({
  DateInput: ({
    value,
    onChange,
    min,
    className,
  }: {
    value?: string;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    min?: string;
    className?: string;
  }) => (
    <input
      aria-label="effective-date"
      type="date"
      value={value ?? ""}
      min={min || undefined}
      onChange={onChange}
      className={className}
    />
  ),
}));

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
  ])("renders %s label and value", ({ label, value }) => {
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

  it("renders business justification label with required mark", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Business Justification")).toBeInTheDocument();
    expect(screen.getAllByText("*")).toHaveLength(2);
  });

  it("renders business justification textarea with value", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    const textarea = screen.getByLabelText(
      "business-justification"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("Need to push network change date");

    expect(textarea).toHaveAttribute(
      "placeholder",
      "Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
    );

    expect(textarea).toHaveAttribute("rows", "3");
  });

  it("calls setBusinessJustification when textarea value changes", () => {
    const setBusinessJustification = vi.fn();

    render(
      <NetworkChangeDateAmendmentReview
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

  it("renders effective date label with required mark", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    expect(screen.getByText("Effective Date")).toBeInTheDocument();
    expect(screen.getAllByText("*")).toHaveLength(2);
  });

  it("renders effective date input with formatted value", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    const dateInput = screen.getByLabelText(
      "effective-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("2026-08-01");
  });

  it("sets effective date min as tomorrow", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    const dateInput = screen.getByLabelText(
      "effective-date"
    ) as HTMLInputElement;

    expect(dateInput).toHaveAttribute("min", "2026-07-17");
  });

  it("calls setEffectiveDate when effective date changes", () => {
    const setEffectiveDate = vi.fn();

    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        setEffectiveDate={setEffectiveDate}
      />
    );

    const dateInput = screen.getByLabelText("effective-date");

    fireEvent.change(dateInput, {
      target: {
        value: "2026-08-10",
      },
    });

    expect(setEffectiveDate).toHaveBeenCalledTimes(1);
    expect(setEffectiveDate).toHaveBeenCalledWith("2026-08-10");
  });

  it("renders effective date helper text", () => {
    render(<NetworkChangeDateAmendmentReview {...defaultProps} />);

    expect(
      screen.getByText(
        "Must be a future date. The Supply Planner may adjust this during feasibility review."
      )
    ).toBeInTheDocument();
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
  });

  it("handles empty business justification safely", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        businessJustification=""
      />
    );

    const textarea = screen.getByLabelText(
      "business-justification"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("");
  });

  it("handles null effective date safely", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        effectiveDate={null}
      />
    );

    const dateInput = screen.getByLabelText(
      "effective-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("");
  });

  it("formats effective date when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        effectiveDate="2026-08-01T10:30:00.000Z"
      />
    );

    const dateInput = screen.getByLabelText(
      "effective-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("2026-08-01");
  });

  it("renders requestedNCDate as provided when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentReview
        {...defaultProps}
        requestedNCDate="2026-07-30T10:30:00.000Z"
      />
    );

    expect(screen.getByText("2026-07-30T10:30:00.000Z")).toBeInTheDocument();
  });
});