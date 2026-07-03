import React from "react"
import { render, screen, fireEvent } from "@testing-library/react"
import { describe, it, expect, vi } from "vitest"
import { ReassignmentDialog } from "../reassignment-dialog"
import { ROLES } from "@/lib/users-data"
import { STATUS_META } from "@/utils/types"
import { StatusPill } from "@/helpers/reassignment-dialog/reassignment-dialog-helper"

/* ─────────────────────────────────────────────
   MOCKS (Radix Dialog + Select render inline)
   ───────────────────────────────────────────── */

vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<any>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn().mockReturnValue({ data: undefined }),
  };
});

vi.mock("@/components/ui/dialog", async () => {
  return {
    Dialog: ({ open, children }: any) =>
      open ? <div data-testid="dialog">{children}</div> : null,
    DialogContent: ({ children }: any) => (
      <div data-testid="dialog-content">{children}</div>
    ),
    DialogTitle: ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
  }
})

vi.mock("@/components/ui/select", async () => {
  return {
    Select: ({ children, onValueChange }: any) => (
      <button
        type="button"
        data-testid="select-wrapper"
        onClick={() => onValueChange?.("Alice")}
      >
        {children}
      </button>
    ),
    SelectTrigger: ({ children, ...props }: any) => (
      <button type="button" {...props}>
        {children}
      </button>
    ),
    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children, value, ...props }: any) => (
      <button
        type="button"
        data-value={value}
        {...props}
      >
        {children}
      </button>
    ),
  };
})

/* ─────────────────────────────────────────────
   TEST DATA
   ───────────────────────────────────────────── */

const planners = [
  {
    id: "p1",
    name: "Alice",
    departments: ["BG1"],
    business_groups: [{ bg: "Demo", bg_lead: true }],
    email: 'alice@gmail.com',
    role: ROLES[0],
    roles: [{ role_name: "Admin" }],
    bg_lead: true,
    isActive: true,
    createdAt: "23/01/2026"
  },
  {
    id: "p2",
    name: "Bob",
    departments: ["BG2"],
    business_groups: [],
    email: 'alice@gmail.com',
    role: ROLES[1],
    roles: [{ role_name: "Viewer" }],
    bg_lead: true,
    isActive: true,
    createdAt: "23/01/2026"
  },
]

const affectedEntries = [
  { cbu_id: "1", cbu_code: "CBU-001", business_group: "BG1" },
  { cbu_id: "2", cbu_code: "CBU-002", business_group: "BG1" },
]

/* ─────────────────────────────────────────────
   TESTS
   ───────────────────────────────────────────── */

describe("ReassignmentDialog", () => {
  it("renders dialog title and trigger description", () => {
    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="deactivation"
        userName="John Doe"
      />
    )

    expect(
      screen.getByText("Reassignment Required — User Deactivated")
    ).toBeInTheDocument()

    expect(
      screen.getByText(/John Doe is being deactivated/i)
    ).toBeInTheDocument()
  })

  it("switches to bulk assign mode", () => {
    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="role-change"
        userName="Jane"
      />
    )

    fireEvent.click(screen.getByTestId("tab-reassign-bulk"))
    expect(screen.getByText("BG1")).toBeInTheDocument();
  })

  it("enables confirm after bulk assignment", () => {
    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="bg-change"
        userName="Jane"
      />
    )

    fireEvent.click(screen.getByTestId("tab-reassign-bulk"))
    fireEvent.click(screen.getByTestId("select-bulk-assignee-BG1"))

    expect(
      screen.getByTestId("button-reassign-confirm")
    ).toBeEnabled()
  })

  it("calls onConfirm with correct bulk assignment map", () => {
    const onConfirm = vi.fn()

    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={onConfirm}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="role-change"
        userName="Jane"
      />
    )

    fireEvent.click(screen.getByTestId("tab-reassign-bulk"))
    fireEvent.click(screen.getByTestId("select-bulk-assignee-BG1"))
    fireEvent.click(screen.getByTestId("button-reassign-confirm"))

    expect(onConfirm).toHaveBeenCalledWith({
      "1": "Alice",
      "2": "Alice",
    })
  })

  it("disables confirm in individual mode when not fully assigned", () => {
    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="role-change"
        userName="Jane"
      />
    )

    expect(
      screen.getByTestId("button-reassign-confirm")
    ).toBeDisabled()
  })

  it("calls onCancel when cancel button is clicked", () => {
    const onCancel = vi.fn()

    render(
      <ReassignmentDialog
        open
        onCancel={onCancel}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={planners}
        trigger="role-change"
        userName="Jane"
      />
    )

    fireEvent.click(screen.getByTestId("button-reassign-cancel"))

    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it("shows warning and disables confirm when no planners available", () => {
    render(
      <ReassignmentDialog
        open
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        affectedEntries={affectedEntries}
        availablePlanners={[]}
        trigger="role-change"
        userName="Jane"
      />
    )

    expect(
      screen.getByText(/No active Network Planners are available/i)
    ).toBeInTheDocument()

    expect(
      screen.getByTestId("button-reassign-confirm")
    ).toBeDisabled()
  })
})


describe("StatusPill", () => {

  it("renders a known status with correct styling (Draft)", () => {
    const status = "Draft";
    const cfg = STATUS_META[status];

    render(<StatusPill status={status} />);

    const label = screen.getByText(status);
    const pill = label.closest("span");

    expect(pill).toHaveClass("bg-slate-100");
    expect(pill?.className.includes("text-slate-600")).toBe(true);

    const dot = pill?.querySelector("span");
    expect(dot).toHaveClass(cfg.dot);
  });

  it("renders fallback styling for unknown status", () => {
    const status = "NonExistentStatus";

    render(<StatusPill status={status} />);

    const label = screen.getByText(status);
    const pill = label.closest("span");

    // Fallback defined in component
    expect(pill).toHaveClass("bg-slate-100");
    expect(pill).toHaveClass("text-slate-500");

    const dot = pill?.querySelector("span");
    expect(dot).toHaveClass("bg-slate-400");
  });

  it("renders 'Unknown' for null status (with fallback styling)", () => {
    render(<StatusPill status={null} />);

    const label = screen.getByText("Unknown");
    const pill = label.closest("span");

    expect(pill).toHaveClass("bg-slate-100");
    expect(pill).toHaveClass("text-slate-500");

    const dot = pill?.querySelector("span");
    expect(dot).toHaveClass("bg-slate-400");
  });

  it("renders 'Unknown' for undefined status (with fallback styling)", () => {
    render(<StatusPill status={undefined as any} />);

    const label = screen.getByText("Unknown");
    const pill = label.closest("span");

    expect(pill).toHaveClass("bg-slate-100");
    expect(pill).toHaveClass("text-slate-500");

    const dot = pill?.querySelector("span");
    expect(dot).toHaveClass("bg-slate-400");
  });

});
