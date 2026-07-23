import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import NetworkChangeDateAmendmentEdit from "../network-change-date-amendment-edit";

vi.mock("lucide-react", () => ({
  TriangleAlert: ({ className }: { className?: string }) => (
    <span data-testid="triangle-alert-icon" className={className}>
      TriangleAlert
    </span>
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

vi.mock("@/components/ui/date-input", () => ({
  DateInput: ({
    value,
    onChange,
    min,
    className,
  }: {
    value?: string;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    min?: string | null;
    className?: string;
  }) => (
    <input
      aria-label="requested-network-change-date"
      type="date"
      value={value ?? ""}
      min={min || undefined}
      onChange={onChange}
      className={className}
    />
  ),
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
      aria-label="clearance-note"
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      className={className}
    />
  ),
}));

// Stub BusinessJustificationEdit to prevent extra DateInput/Textarea/asterisk elements
vi.mock("../business-justification", () => ({
  BusinessJustificationEdit: () => <div data-testid="bj-edit-stub" />,
  BusinessJustificationReview: () => <div data-testid="bj-review-stub" />,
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
  clearanceNote: "Existing MSTN clearance note",
  setClearanceNote: vi.fn(),
  effectiveDate: "2026-07-25",
  setEffectiveDate: vi.fn(),
  businessJustification: "Business justification",
  setBusinessJustification: vi.fn(),
};

describe("NetworkChangeDateAmendmentEdit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders warning message and alert icon", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    expect(screen.getByTestId("triangle-alert-icon")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Use this amendment when MSTN clearance was not met during the MOC cycle check, requiring the network change date to be pushed out."
      )
    ).toBeInTheDocument();
  });

  it("renders current network change date label and value", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    expect(
      screen.getByText("Current Network Change Date")
    ).toBeInTheDocument();

    expect(screen.getByText("2026-07-20")).toBeInTheDocument();
  });

  it("renders requested network change date label", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    // Label contains an asterisk sibling — use regex for partial match
    expect(
      screen.getByText(/Requested Network Change Date/)
    ).toBeInTheDocument();

    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("renders requested network change date input with formatted value", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("2026-07-30");
  });

  it("sets minimum requested network change date from requestedNetworkChangeDate", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput).toHaveAttribute("min", "2026-07-25");
  });

  it("calls setRequestedNCDate when requested date changes", () => {
    const setRequestedNCDate = vi.fn();

    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        setRequestedNCDate={setRequestedNCDate}
      />
    );

    const dateInput = screen.getByLabelText("requested-network-change-date");

    fireEvent.change(dateInput, {
      target: {
        value: "2026-08-01",
      },
    });

    expect(setRequestedNCDate).toHaveBeenCalledTimes(1);
    expect(setRequestedNCDate).toHaveBeenCalledWith("2026-08-01");
  });

  it("renders clearance note label", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    expect(screen.getByText("MSTN Clearance Note")).toBeInTheDocument();
  });

  it("renders clearance note textarea with value", () => {
    render(<NetworkChangeDateAmendmentEdit {...defaultProps} />);

    const textarea = screen.getByLabelText(
      "clearance-note"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("Existing MSTN clearance note");

    expect(textarea).toHaveAttribute(
      "placeholder",
      "Describe the MSTN clearance gap identified during the MOC cycle check…"
    );

    expect(textarea).toHaveAttribute("rows", "2");
  });

  it("calls setClearanceNote when clearance note changes", () => {
    const setClearanceNote = vi.fn();

    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        setClearanceNote={setClearanceNote}
      />
    );

    const textarea = screen.getByLabelText("clearance-note");

    fireEvent.change(textarea, {
      target: {
        value: "Updated clearance note",
      },
    });

    expect(setClearanceNote).toHaveBeenCalledTimes(1);
    expect(setClearanceNote).toHaveBeenCalledWith("Updated clearance note");
  });

  it("handles null requestedNCDate safely", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        requestedNCDate={null}
      />
    );

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("");
  });

  it("handles null requestedNetworkChangeDate safely", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        requestedNetworkChangeDate={null}
      />
    );

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput).not.toHaveAttribute("min");
  });

  it("handles null clearanceNote safely", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        clearanceNote=""
      />
    );

    const textarea = screen.getByLabelText(
      "clearance-note"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("");
  });

  it("handles empty clearanceNote safely", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        clearanceNote=""
      />
    );

    const textarea = screen.getByLabelText(
      "clearance-note"
    ) as HTMLTextAreaElement;

    expect(textarea.value).toBe("");
  });

  it("formats requestedNCDate when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        requestedNCDate="2026-07-30T10:30:00.000Z"
      />
    );

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput.value).toBe("2026-07-30");
  });

  it("formats requestedNetworkChangeDate min when ISO date string is provided", () => {
    render(
      <NetworkChangeDateAmendmentEdit
        {...defaultProps}
        requestedNetworkChangeDate="2026-07-25T10:30:00.000Z"
      />
    );

    const dateInput = screen.getByLabelText(
      "requested-network-change-date"
    ) as HTMLInputElement;

    expect(dateInput).toHaveAttribute("min", "2026-07-25");
  });
});