import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ConfirmDialog } from "../confirmDialog";

/* ─────────────────────────────────────────────
   MOCKS
────────────────────────────────────────────── */

// Dialog mocks (render inline)
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ open, children }: any) =>
    open ? <div data-testid="dialog-root">{children}</div> : null,
  DialogContent: ({ children, ...props }: any) => (
    <div data-testid="dialog-confirm-submit" {...props}>
      {children}
    </div>
  ),
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogDescription: ({ children }: any) => <p>{children}</p>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

// Button mock (native button)
vi.mock("@/components/ui/button", () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  ),
}));

// Date utils
vi.mock("@/lib/date-utils", () => ({
  formatDateDisplay: (d: string) => d || "-",
}));

// Distribution data
vi.mock("@/lib/distribution-data", () => ({
  MT_SUB_CHANNELS: [{ code: "MT-A" }, { code: "MT-B" }],
}));

/* ─────────────────────────────────────────────
   TEST DATA
────────────────────────────────────────────── */

const baseProps = {
  showConfirmDialog: true,
  setShowConfirmDialog: vi.fn(),
  form: {
    networkChangeDate: "2024-01-10",
    startDate: "2024-02-01",
    endDate: "2024-12-31",
    predecessorCode: "OLD-CBU",
    successorCode: "NEW-CBU",
    geography: ["APAC"],
    channelMapping: { APAC: ["RETAIL", "MT-A"] },
  },
  selectedDepots: ["SG"],
  sortChannels: (arr: string[]) => arr,
  apiClusters: [
    { cluster_name: "APAC", depots: [{ depot_code: "SG" }, { depot_code: "HK" }] },
  ],
  isPending: false,
  sourcingMode: "decentralized",
  handleConfirmActivate: vi.fn(),
  centralizedGeo: [],
  centralizedDepots: [],
  status: "Draft",
};

/* ─────────────────────────────────────────────
   SETUP
────────────────────────────────────────────── */

beforeEach(() => {
  vi.clearAllMocks();
});

/* ─────────────────────────────────────────────
   TESTS
────────────────────────────────────────────── */

describe("ConfirmDialog", () => {
  it("renders dialog when open", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByTestId("dialog-confirm-submit")).toBeInTheDocument();
  });

  it("shows Draft title and description", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByText("Confirm Activation")).toBeInTheDocument();
    expect(
      screen.getByText(/moving this entry from Draft to Active/i)
    ).toBeInTheDocument();
  });

  it("shows Confirm & Save when status is not Draft", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        status="Active"
      />
    );

    expect(screen.getByText("Confirm and Save")).toBeInTheDocument();
    expect(
      screen.getByText(/review the summary before submitting/i)
    ).toBeInTheDocument();
  });

  it("renders formatted date values", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByTestId("summary-change-date")).toHaveTextContent(
      "2024-01-10"
    );
    expect(screen.getByTestId("summary-start-date")).toHaveTextContent(
      "2024-02-01"
    );
    expect(screen.getByTestId("summary-end-date")).toHaveTextContent(
      "2024-12-31"
    );
  });

  it("renders production start date", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByTestId("summary-production-start-date")).toHaveTextContent(
      "-"
    );
  });

  it("renders predecessor and successor codes", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByTestId("summary-predecessor")).toHaveTextContent(
      "OLD-CBU"
    );
    expect(screen.getByTestId("summary-successor")).toHaveTextContent(
      "NEW-CBU"
    );
  });

  it("renders distribution matrix preview when data exists", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(
      screen.getByText("Distribution Matrix Preview")
    ).toBeInTheDocument();
  });

  it("collapses the distribution preview when toggled", () => {
    render(<ConfirmDialog {...baseProps} />);

    expect(screen.getByTestId("distribution-preview-content")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("toggle-distribution-preview"));

    expect(screen.queryByTestId("distribution-preview-content")).not.toBeInTheDocument();
  });

  it("shows inline customer mapping labels for selected channels", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        customerMappingSelections={{
          APAC: {
            RETAIL: ["Alpha Customer"],
          },
        }}
      />
    );

    expect(screen.getByText("Alpha Customer")).toBeInTheDocument();
  });

  it("shows empty distribution message when no data", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        selectedDepots={[]}
      />
    );
    expect(
      screen.getByText("No distribution data selected.")
    ).toBeInTheDocument();
  });

  it("renders sourcing matrix mode indicator", () => {
    render(<ConfirmDialog {...baseProps} />);
    expect(screen.getByText("Decentralized")).toBeInTheDocument();
  });

  it("renders centralized sourcing matrix preview when centralized", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        sourcingMode="centralized"
        centralizedGeo={["APAC"]}
        centralizedDepots={["SG"]}
      />
    );

    expect(
      screen.getByText("Centralized")
    ).toBeInTheDocument();
  });

  it("shows empty sourcing message when no sourcing data", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        selectedDepots={[]}
        centralizedGeo={[]}
      />
    );

    expect(
      screen.getByText("No invoicing data selected.")
    ).toBeInTheDocument();
  });

  it("clicking Cancel closes dialog", () => {
    const setShowConfirmDialog = vi.fn();
    render(
      <ConfirmDialog
        {...baseProps}
        setShowConfirmDialog={setShowConfirmDialog}
      />
    );

    fireEvent.click(screen.getByTestId("button-cancel-confirm"));
    expect(setShowConfirmDialog).toHaveBeenCalledWith(false);
  });

  it("clicking Confirm calls handleConfirmActivate", () => {
    const handleConfirmActivate = vi.fn();
    render(
      <ConfirmDialog
        {...baseProps}
        handleConfirmActivate={handleConfirmActivate}
      />
    );

    fireEvent.click(
      screen.getByTestId("button-confirm-activate")
    );

    expect(handleConfirmActivate).toHaveBeenCalled();
  });

  it("disables Confirm button and shows spinner when pending", () => {
    render(
      <ConfirmDialog
        {...baseProps}
        isPending={true}
      />
    );

    const button = screen.getByTestId("button-confirm-activate");
    expect(button).toBeDisabled();
    expect(button.querySelector("svg")).toBeInTheDocument();
  });
});