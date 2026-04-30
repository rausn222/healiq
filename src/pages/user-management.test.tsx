/* ======================================================
   JSDOM / Radix FIXES
====================================================== */
class ResizeObserverMock {
  observe() { /* noop */ }
  unobserve() { /* noop */ }
  disconnect() { /* noop */ }
}
// @ts-ignore
globalThis.ResizeObserver = ResizeObserverMock;

/* ======================================================
   Imports
====================================================== */
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import { UserManagementContent } from "./user-management";

/* ======================================================
   Toast
====================================================== */
const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: mockToast }),
}));

/* ======================================================
   Tooltip (passthrough)
====================================================== */
vi.mock("@/components/ui/tooltip", () => ({
  Tooltip: ({ children }: any) => <>{children}</>,
  TooltipTrigger: ({ children }: any) => <>{children}</>,
  TooltipContent: ({ children }: any) => <>{children}</>,
}));

/* ======================================================
   Network Entries
====================================================== */
vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: () => ({
    bgData: { data: [{ short_description: "Foods" }] },
  }),
}));

/* ======================================================
   User Management Entries
====================================================== */
const mockAddUser = vi.fn();
const mockUpdateUser = vi.fn();
const mockReassignAsync = vi.fn();

const USERS = [
  {
    user_id: "1",
    full_name: "Alice Planner",
    email: "alice@test.com",
    is_active: true,
    effective_role: "Network Planner",
    roles: [{ role_name: "Network Planner" }],
    business_groups: [{ bg: "Foods", bg_lead: false }],
    created_at: "2024-01-01",
  },
  {
    user_id: "2",
    full_name: "Bob Viewer",
    email: "bob@test.com",
    is_active: false,
    effective_role: "Viewer",
    roles: [{ role_name: "Viewer" }],
    business_groups: [],
    created_at: "2024-01-02",
  },
];

vi.mock("@/controllers/useUserManagementEntries", () => ({
  useUserManagementEntries: () => ({
    loading: false,
    userDataFinal: USERS,
    allEntries: () => [],
    setSelectedUser: vi.fn(),
    addUserMutation: { mutate: mockAddUser },
    updateUserMutation: { mutate: mockUpdateUser },
    reassignMutation: {
      mutateAsync: mockReassignAsync,
      isPending: false,
    },
  }),
}));

/* ======================================================
   ✅ RADIX SELECT MOCK (CRITICAL FIX)
====================================================== */
vi.mock("@/components/ui/select", () => ({
  Select: ({ onValueChange, children }: any) => (
    <div data-testid="select">
      {React.Children.map(children, (child: any) =>
        child ? React.cloneElement(child, { onValueChange }) : child
      )}
    </div>
  ),

  SelectTrigger: ({ children, ...props }: any) => (
    <button type="button" {...props}>
      {children}
    </button>
  ),

  SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,

  SelectContent: ({ children, onValueChange }: any) => (
    <div>
      {React.Children.map(children, (child: any) =>
        child
          ? React.cloneElement(child, { onValueChange })
          : child
      )}
    </div>
  ),

  SelectItem: ({ value, children, onValueChange, ...props }: any) => (
    <button
      type="button"
      data-testid={`option-role-${value}`}
      onClick={() => onValueChange?.(value)}
      {...props}
    >
      {children}
    </button>
  ),
}));

/* ======================================================
   Dialogs (simple, native, a11y‑safe)
====================================================== */
vi.mock("@/components/ui/dialog", () => ({
  Dialog: ({ children }: any) => <div>{children}</div>,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <div>{children}</div>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/alert-dialog", () => ({
  AlertDialog: ({ children }: any) => <div>{children}</div>,
  AlertDialogContent: ({ children }: any) => <div>{children}</div>,
  AlertDialogHeader: ({ children }: any) => <div>{children}</div>,
  AlertDialogTitle: ({ children }: any) => <div>{children}</div>,
  AlertDialogDescription: ({ children }: any) => <div>{children}</div>,
  AlertDialogFooter: ({ children }: any) => <div>{children}</div>,
  AlertDialogCancel: ({ children }: any) => <button>{children}</button>,
  AlertDialogAction: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
}));

vi.mock("@/components/reassignment-dialog", () => ({
  ReassignmentDialog: ({ open }: any) =>
    open ? <div data-testid="reassign-dialog" /> : null,
}));

/* ======================================================
   TESTS
====================================================== */
describe("UserManagementContent – high coverage suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders stats and users", () => {
    render(<UserManagementContent />);
    expect(screen.getByTestId("stat-total-users")).toHaveTextContent("2");
    expect(screen.getByText("Alice Planner")).toBeInTheDocument();
    expect(screen.getByText("Bob Viewer")).toBeInTheDocument();
  });

  it("filters users by search", () => {
    render(<UserManagementContent />);
    fireEvent.change(screen.getByTestId("input-user-search"), {
      target: { value: "alice" },
    });
    expect(screen.getByText("Alice Planner")).toBeInTheDocument();
    expect(screen.queryByText("Bob Viewer")).not.toBeInTheDocument();
  });

  it("filters by role chip and clears", () => {
    render(<UserManagementContent />);
    fireEvent.click(screen.getByTestId("chip-role-Viewer"));
    expect(screen.getByText("Bob Viewer")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("link-clear-role-filter"));
    expect(screen.getByText("Alice Planner")).toBeInTheDocument();
  });

  it("filters active users", () => {
    render(<UserManagementContent />);
    fireEvent.mouseDown(screen.getByTestId("select-status-filter"));
    fireEvent.click(screen.getAllByText("Active").at(-1)!);
    expect(screen.getByText("Alice Planner")).toBeInTheDocument();
  });

  it("opens and submits Add User dialog", () => {
    render(<UserManagementContent />);

    fireEvent.click(screen.getByTestId("button-add-user"));

    fireEvent.change(screen.getByTestId("input-user-name"), {
      target: { value: "Charlie Admin" },
    });
    fireEvent.change(screen.getByTestId("input-user-email"), {
      target: { value: "charlie@test.com" },
    });

    fireEvent.mouseDown(screen.getByTestId("select-user-role"));
    fireEvent.click(screen.getByTestId("option-role-Viewer"));

    fireEvent.click(screen.getByTestId("button-user-dialog-save"));

    expect(mockAddUser).toHaveBeenCalled();
  });

  it("opens and edits an existing user", () => {
    render(<UserManagementContent />);
    fireEvent.click(screen.getByTestId("button-edit-user-1"));
    fireEvent.change(screen.getByTestId("input-user-name"), {
      target: { value: "Alice Updated" },
    });
    fireEvent.click(screen.getByTestId("button-user-dialog-save"));
    expect(mockUpdateUser).toHaveBeenCalled();
  });

  it("toggles activation", () => {
    render(<UserManagementContent />);
    fireEvent.click(screen.getByTestId("button-toggle-status-2"));
    expect(mockUpdateUser).toHaveBeenCalledWith(
      { id: "2", isActive: true },
      expect.any(Object)
    );
  });

  it("renders permissions matrix", () => {
    render(<UserManagementContent />);
    fireEvent.click(screen.getByTestId("tab-roles"));
    expect(screen.getByText("Permissions Matrix")).toBeInTheDocument();
    expect(screen.getByText("Admin Center")).toBeInTheDocument();
  });

  it("shows empty state when no users match", () => {
    render(<UserManagementContent />);
    fireEvent.change(screen.getByTestId("input-user-search"), {
      target: { value: "zzz" },
    });
    expect(
      screen.getByText("No users match your filters.")
    ).toBeInTheDocument();
  });
});
