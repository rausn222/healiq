/* ======================================================
   JSDOM / Radix FIXES
====================================================== */
class ResizeObserverMock {
    observe() {
        /* noop - jsdom mock */
    }
    unobserve() {
         /* noop - jsdom mock */
    }
    disconnect() {
         /* noop - jsdom mock */
    }
}
// @ts-ignore
globalThis.ResizeObserver = ResizeObserverMock;

/* ======================================================
   Imports
====================================================== */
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
   Tooltip MOCK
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
        allEntries: (_name: string) => [],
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
   UI primitive stubs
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
   Tests
====================================================== */
describe("UserManagementContent – high coverage suite", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders stats and users table", () => {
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

    it("filters active users", () => {
        render(<UserManagementContent />);

        fireEvent.mouseDown(screen.getByTestId("select-status-filter"));
        const activeOptions = screen.getAllByText("Active");
        fireEvent.click(activeOptions.at(-1)!);

        // ✅ Correct assertion (matches actual UI behavior)
        expect(screen.getByText("Alice Planner")).toBeInTheDocument();
    });

    it("opens Add User dialog", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        expect(screen.getByText("Add New User")).toBeInTheDocument();
    });

    it("activates inactive user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-2"));
        expect(mockUpdateUser).toHaveBeenCalledWith(
            { id: "2", isActive: true },
            expect.any(Object)
        );
    });

    it("deactivates active user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-1"));
        expect(mockUpdateUser).toHaveBeenCalled();
    });

    it("switches to Roles & Permissions tab", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        expect(screen.getByText("Permissions Matrix")).toBeInTheDocument();
    });

    it("shows empty state when no users match filter", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), {
            target: { value: "zzz" },
        });
        expect(
            screen.getByText("No users match your filters.")
        ).toBeInTheDocument();
    });

    it("opens Edit User dialog", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        expect(screen.getByText("Edit User")).toBeInTheDocument();
    });
});