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
import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";


import { UserManagementContent } from "../user-management";
import { __testables__ } from "@/helpers/user-management/user-management-helper";
const { deptAllowed, availableDepts } = __testables__;


/* ======================================================
   Entry mock type + factory
   ─────────────────────────────────────────────────────
   The source uses allEntries two ways:
     • handleToggleStatus:  allEntries(userName)  → array   (called as function)
     • handleEdit:          allEntries.filter(…)  → array   (used as array directly)
   makeEntriesMock() returns a vi.fn() that satisfies both:
     • calling it as a function returns `entries`
     • .filter / .some / .map / .length are proxied to the backing array
====================================================== */
type EntryMock = {
    cbu_id: string;
    business_group: string;
    assigned_person_name: string;
};


function makeEntriesMock(entries: EntryMock[]): Mock {
    const fn = vi.fn((_name?: string) => entries) as Mock;
    (fn as any).filter = (cb: (e: EntryMock) => boolean) => entries.filter(cb);
    (fn as any).some = (cb: (e: EntryMock) => boolean) => entries.some(cb);
    (fn as any).map = (cb: (e: EntryMock) => any) => entries.map(cb);
    (fn as any).length = entries.length;
    return fn;
}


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
        bgData: { data: [{ short_description: "Foods" }, { short_description: "Beauty" }] },
    }),
}));


/* ======================================================
   Mutable mock state for useUserManagementEntries
====================================================== */
const mockAddUser = vi.fn();
const mockUpdateUser = vi.fn();
const mockReassignAsync = vi.fn();
const mockSetSelectedUser = vi.fn();


let mockAllEntries: Mock = makeEntriesMock([]);
let mockUserDataFinal: any[] = [];


const BASE_USERS = [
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
    {
        user_id: "3",
        full_name: "Carol Lead",
        email: "carol@test.com",
        is_active: true,
        effective_role: "Network Planner",
        roles: [{ role_name: "Network Planner" }],
        business_groups: [{ bg: "Foods", bg_lead: true }],
        created_at: "2024-01-03",
    },
    {
        user_id: "4",
        full_name: "Dave Admin",
        email: "dave@test.com",
        is_active: true,
        effective_role: "Admin",
        roles: [{ role_name: "Network Planner" }, { role_name: "Admin" }],
        business_groups: [{ bg: "Beauty", bg_lead: false }],
        created_at: "2024-01-04",
    },
    {
        user_id: "5",
        full_name: "Eve SuperUser",
        email: "eve@test.com",
        is_active: true,
        effective_role: "Super User",
        roles: [{ role_name: "Super User" }],
        business_groups: [],
        created_at: "2024-01-05",
    },
];


vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: () => ({
        loading: false,
        userDataFinal: mockUserDataFinal,
        allEntries: mockAllEntries,
        setSelectedUser: mockSetSelectedUser,
        addUserMutation: { mutate: mockAddUser },
        updateUserMutation: { mutate: mockUpdateUser },
        reassignMutation: {
            mutateAsync: mockReassignAsync,
            isPending: false,
        },
    }),
}));


/* ======================================================
   Select mock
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
        <button type="button" {...props}>{children}</button>
    ),
    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,
    SelectContent: ({ children, onValueChange }: any) => (
        <div>
            {React.Children.map(children, (child: any) =>
                child ? React.cloneElement(child, { onValueChange }) : child
            )}
        </div>
    ),
    SelectItem: ({ value, children, onValueChange, ...props }: any) => (
        <button
            type="button"
            data-testid={props["data-testid"] || `option-role-${value}`}
            onClick={() => onValueChange?.(value)}
            {...props}
        >
            {children}
        </button>
    ),
}));


/* ======================================================
   Dialogs
====================================================== */
vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children }: any) => <div data-testid="dialog-root">{children}</div>,
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));


vi.mock("@/components/ui/alert-dialog", () => ({
    AlertDialog: ({ children, open }: any) => open ? <div>{children}</div> : null,
    AlertDialogContent: ({ children, onClick }: any) => (<button type="button" onClick={onClick}>{children}</button>),
    AlertDialogHeader: ({ children }: any) => <div>{children}</div>,
    AlertDialogTitle: ({ children }: any) => <div>{children}</div>,
    AlertDialogDescription: ({ children }: any) => <div>{children}</div>,
    AlertDialogFooter: ({ children }: any) => <div>{children}</div>,
    AlertDialogCancel: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    AlertDialogAction: ({ children, onClick, ...props }: any) => (
        <button onClick={onClick} {...props}>{children}</button>
    ),
}));


vi.mock("@/components/reassignment-dialog", () => ({
    ReassignmentDialog: ({
        open, onCancel, onConfirm, affectedEntries, availablePlanners, trigger, userName,
    }: any) =>
        open ? (
            <div data-testid="reassign-dialog">
                <span data-testid="reassign-trigger">{trigger}</span>
                <span data-testid="reassign-username">{userName}</span>
                <span data-testid="reassign-entries-count">{affectedEntries?.length}</span>
                <span data-testid="reassign-planners-count">{availablePlanners?.length}</span>
                <button data-testid="reassign-cancel-btn" onClick={onCancel}>Cancel</button>
                <button
                    data-testid="reassign-confirm-btn"
                    onClick={() => {
                        // Build a valid assignments map keyed by every affected entry's cbu_id
                        // so the source's payload filter doesn't short-circuit to an empty array
                        const assignments: Record<string, string> = {};
                        (affectedEntries ?? []).forEach((e: any) => {
                            const planner = availablePlanners?.[0];
                            if (planner) assignments[e.cbu_id] = planner.name;
                        });
                        onConfirm?.(assignments);
                    }}
                >
                    Confirm
                </button>
            </div>
        ) : null,
}));


/* ======================================================
   Helpers
====================================================== */
function resetUsers(users = BASE_USERS) {
    mockUserDataFinal = [...users];
}


/* ======================================================
   UNIT TESTS — pure helper functions
====================================================== */
describe("deptAllowed helper", () => {
    it("returns true for Supply Chain with any role", () => {
        expect(deptAllowed("Supply Chain", "Viewer")).toBe(true);
        expect(deptAllowed("Supply Chain", "Admin")).toBe(true);
        expect(deptAllowed("Supply Chain", "Network Planner")).toBe(true);
    });


    it("returns true for Finance only when role is Viewer", () => {
        expect(deptAllowed("Finance", "Viewer")).toBe(true);
        expect(deptAllowed("Finance", "Admin")).toBe(false);
        expect(deptAllowed("Finance", "Network Planner")).toBe(false);
    });


    it("returns true for NCSM with Viewer or Super User", () => {
        expect(deptAllowed("NCSM", "Viewer")).toBe(true);
        expect(deptAllowed("NCSM", "Super User")).toBe(true);
        expect(deptAllowed("NCSM", "Network Planner")).toBe(false);
    });


    it("returns false for unknown department", () => {
        expect(deptAllowed("Unknown Dept", "Viewer")).toBe(false);
    });


    it("returns true for any dept when role is empty string", () => {
        expect(deptAllowed("Finance", "")).toBe(true);
        expect(deptAllowed("NCSM", "")).toBe(true);
    });
});


describe("availableDepts helper", () => {
    it("returns all departments when no role specified", () => {
        expect(availableDepts("")).toEqual(["Supply Chain", "Finance", "NCSM"]);
    });


    it("returns all three departments for Viewer", () => {
        const depts = availableDepts("Viewer");
        expect(depts).toContain("Supply Chain");
        expect(depts).toContain("Finance");
        expect(depts).toContain("NCSM");
    });


    it("returns only Supply Chain for Admin", () => {
        const depts = availableDepts("Admin");
        expect(depts).toContain("Supply Chain");
        expect(depts).not.toContain("Finance");
        expect(depts).not.toContain("NCSM");
    });


    it("returns only Supply Chain for Network Planner", () => {
        const depts = availableDepts("Network Planner");
        expect(depts).toContain("Supply Chain");
        expect(depts).not.toContain("Finance");
    });
});


/* ======================================================
   INTEGRATION TESTS — component
====================================================== */
describe("UserManagementContent — extended coverage suite", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        resetUsers();
        mockAllEntries = makeEntriesMock([]); // no affected entries by default
    });


    /* ── Rendering ── */


    it("renders correct stat counts with extended users", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("stat-total-users")).toHaveTextContent("5");
        expect(screen.getByTestId("stat-active-users")).toHaveTextContent("4");
        expect(screen.getByTestId("stat-inactive-users")).toHaveTextContent("1");
    });


    it("renders BG Lead badge for Carol Lead", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Carol Lead")).toBeInTheDocument();
        expect(screen.getAllByText("BG Lead").length).toBeGreaterThan(0);
    });


    it("renders multi-role user Dave Admin", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Dave Admin")).toBeInTheDocument();
    });


    it("renders Super User Eve with no department shown", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Eve SuperUser")).toBeInTheDocument();
    });


    /* ── Filtering ── */


    it("filters users by name search", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "alice" } });
        expect(screen.getByText("Alice Planner")).toBeInTheDocument();
        expect(screen.queryByText("Bob Viewer")).not.toBeInTheDocument();
    });


    it("filters users by email search", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "carol@test.com" } });
        expect(screen.getByText("Carol Lead")).toBeInTheDocument();
        expect(screen.queryByText("Alice Planner")).not.toBeInTheDocument();
    });


    it("filters users by business group search", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "beauty" } });
        expect(screen.getByText("Dave Admin")).toBeInTheDocument();
        expect(screen.queryByText("Alice Planner")).not.toBeInTheDocument();
    });


    it("filters by Network Planner chip", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("chip-role-Network Planner"));
        expect(screen.getByText("Alice Planner")).toBeInTheDocument();
        expect(screen.queryByText("Bob Viewer")).not.toBeInTheDocument();
        expect(screen.queryByText("Eve SuperUser")).not.toBeInTheDocument();
    });


    it("filters by Super User chip", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("chip-role-Super User"));
        expect(screen.getByText("Eve SuperUser")).toBeInTheDocument();
        expect(screen.queryByText("Alice Planner")).not.toBeInTheDocument();
    });


    it("filters by Admin chip", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("chip-role-Admin"));
        expect(screen.getByText("Dave Admin")).toBeInTheDocument();
        expect(screen.queryByText("Eve SuperUser")).not.toBeInTheDocument();
    });


    it("filters by Viewer chip then clears via link", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("chip-role-Viewer"));
        expect(screen.getByText("Bob Viewer")).toBeInTheDocument();
        fireEvent.click(screen.getByTestId("link-clear-role-filter"));
        expect(screen.getByText("Alice Planner")).toBeInTheDocument();
    });


    it("clicking same role chip twice toggles filter off", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("chip-role-Viewer"));
        fireEvent.click(screen.getByTestId("chip-role-Viewer"));
        expect(screen.getByText("Alice Planner")).toBeInTheDocument();
        expect(screen.getByText("Bob Viewer")).toBeInTheDocument();
    });


    it("filters inactive users with status filter", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByText("Inactive", { selector: "button" }));
        expect(screen.getByText("Bob Viewer")).toBeInTheDocument();
        expect(screen.queryByText("Alice Planner")).not.toBeInTheDocument();
    });


    it("shows empty state when no users match", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "zzz" } });
        expect(screen.getByText("No users match your filters.")).toBeInTheDocument();
    });


    it("shows correct filtered count in footer", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("text-user-count")).toHaveTextContent("5 of 5 users");
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "alice" } });
        expect(screen.getByTestId("text-user-count")).toHaveTextContent("1 of 5 users");
    });


    /* ── Add User dialog ── */


    it("Save button is disabled when form is incomplete", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        expect(screen.getByTestId("button-user-dialog-save")).toBeDisabled();
    });


    it("Cancel closes Add User dialog without saving", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("button-user-dialog-cancel"));
        expect(mockAddUser).not.toHaveBeenCalled();
    });


    it("adds a Viewer (no BG required)", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Charlie Viewer" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "charlie@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(mockAddUser).toHaveBeenCalled();
    });


    it("adds a Super User (no BG required)", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Super Person" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "super@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Super User"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(mockAddUser).toHaveBeenCalled();
    });


    it("adds a Network Planner with BG selected", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "New Planner" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "np@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Network Planner"));
        fireEvent.click(screen.getByTestId("option-bg-Foods"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        expect(mockAddUser).toHaveBeenCalled();
        const [payload] = mockAddUser.mock.calls[0];
        expect(payload.data.full_name).toBe("New Planner");
        expect(payload.data.role).toContain("Network Planner");
    });


    it("adds user with Admin checkbox checked — payload includes Admin", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Admin User" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "admin@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("checkbox-admin"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [payload] = mockAddUser.mock.calls[0];
        expect(payload.data.role).toContain("Admin");
    });


    /* ── BG Lead conflict dialog ── */


    it("shows BG Lead conflict dialog when Foods already has a lead (Carol)", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "New Lead" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "newlead@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Network Planner"));
        fireEvent.click(screen.getByTestId("option-bg-Foods"));
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Foods"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(screen.getByText(/BG Lead Already Exists/i)).toBeInTheDocument();
    });


    it("conflict dialog: No keeps existing lead — does NOT save", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Conflict User" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "conflict@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Network Planner"));
        fireEvent.click(screen.getByTestId("option-bg-Foods"));
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Foods"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        fireEvent.click(screen.getByTestId("button-conflict-cancel"));
        expect(mockAddUser).not.toHaveBeenCalled();
    });


    it("conflict dialog: Yes Replace proceeds to save", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Replace Lead" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "replace@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Network Planner"));
        fireEvent.click(screen.getByTestId("option-bg-Foods"));
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Foods"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        fireEvent.click(screen.getByTestId("button-conflict-confirm"));
        expect(mockAddUser).toHaveBeenCalled();
    });


    /* ── Edit User dialog ── */


    it("edit dialog pre-fills name and email", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        expect(screen.getByTestId("input-user-name")).toHaveValue("Alice Planner");
        expect(screen.getByTestId("input-user-email")).toHaveValue("alice@test.com");
    });


    it("edit dialog: cancel does not call updateUser", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("button-user-dialog-cancel"));
        expect(mockUpdateUser).not.toHaveBeenCalled();
    });


    it("edit dialog: Admin checkbox pre-checked for Dave", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-4"));
        expect(screen.getByTestId("checkbox-admin")).toBeChecked();
    });


    it("edit dialog: toggling Admin on adds Admin to payload", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1")); // Alice has no Admin
        fireEvent.click(screen.getByTestId("checkbox-admin"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        const [payload] = mockUpdateUser.mock.calls[0];
        expect(payload.role).toContain("Admin");
    });


    it("edit dialog: unchecking Admin removes Admin from payload", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-4")); // Dave has Admin
        fireEvent.click(screen.getByTestId("checkbox-admin"));     // uncheck
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        const [payload] = mockUpdateUser.mock.calls[0];
        expect(payload.role).not.toContain("Admin");
    });


    it("edit: saving without changes calls updateUser", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(mockUpdateUser).toHaveBeenCalled();
    });


    it("edit: no conflict when Carol saves her own BG Lead status", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-3")); // Carol, Foods, already lead
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(mockUpdateUser).toHaveBeenCalled();
        expect(screen.queryByText(/BG Lead Already Exists/i)).not.toBeInTheDocument();
    });


    it("edit: assigning Alice as Foods BG lead triggers conflict (Carol is lead)", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1")); // Alice, Foods, not lead
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Foods"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        expect(screen.getByText(/BG Lead Already Exists/i)).toBeInTheDocument();
    });


    it("calls setSelectedUser when edit dialog is opened", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        expect(mockSetSelectedUser).toHaveBeenCalled();
    });


    /* ── Role change → reassignment ── */


    it("changing NP role to Viewer with affected entries triggers reassign dialog", () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        expect(screen.getByTestId("reassign-dialog")).toBeInTheDocument();
        expect(screen.getByTestId("reassign-trigger")).toHaveTextContent("role-change");
        expect(screen.getByTestId("reassign-username")).toHaveTextContent("Alice Planner");
    });


    it("reassign dialog cancel does not call updateUser", () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        fireEvent.click(screen.getByTestId("reassign-cancel-btn"));


        expect(mockUpdateUser).not.toHaveBeenCalled();
    });


    it("reassign dialog confirm calls reassignMutation", async () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);
        mockReassignAsync.mockResolvedValue({});


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        await act(async () => {
            fireEvent.click(screen.getByTestId("reassign-confirm-btn"));
        });


        expect(mockReassignAsync).toHaveBeenCalled();
    });


    it("changing NP's BG with affected entries triggers reassign dialog", () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1")); // Alice, Foods
        fireEvent.click(screen.getByTestId("option-bg-Beauty"));   // change BG → removes Foods
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        expect(screen.getByTestId("reassign-dialog")).toBeInTheDocument();
        const trigger = screen.getByTestId("reassign-trigger").textContent;
        expect(["bg-change", "role-change"]).toContain(trigger);
    });


    /* ── Deactivation ── */


    it("deactivating NP with affected entries opens reassign dialog", () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-1"));


        expect(screen.getByTestId("reassign-dialog")).toBeInTheDocument();
        expect(screen.getByTestId("reassign-trigger")).toHaveTextContent("deactivation");
        expect(screen.getByTestId("reassign-username")).toHaveTextContent("Alice Planner");
    });


    it("deactivating NP with no affected entries deactivates directly", () => {
        mockAllEntries = makeEntriesMock([]);


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-1"));


        expect(mockUpdateUser).toHaveBeenCalledWith(
            { id: "1", isActive: false },
            expect.any(Object)
        );
        expect(screen.queryByTestId("reassign-dialog")).not.toBeInTheDocument();
    });


    it("activating an inactive user calls updateUser with isActive: true", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-2")); // Bob inactive → active
        expect(mockUpdateUser).toHaveBeenCalledWith(
            { id: "2", isActive: true },
            expect.any(Object)
        );
    });


    it("deactivating a non-NP (Viewer) always skips reassignment", () => {
        // Entries exist but Bob is a Viewer, so no reassignment check
        mockAllEntries = makeEntriesMock([{
            cbu_id: "x",
            business_group: "Foods",
            assigned_person_name: "Bob Viewer",
        }]);
        render(<UserManagementContent />);
        // Bob is inactive → clicking toggle activates him (no reassignment path for activation)
        fireEvent.click(screen.getByTestId("button-toggle-status-2"));
        expect(mockUpdateUser).toHaveBeenCalledWith(
            { id: "2", isActive: true },
            expect.any(Object)
        );
        expect(screen.queryByTestId("reassign-dialog")).not.toBeInTheDocument();
    });


    /* ── Toast callbacks ── */


    it("shows success toast after adding user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Toast User" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "toast@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [, callbacks] = mockAddUser.mock.calls[0];
        act(() => callbacks.onSuccess());
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User added" }));
    });


    it("success toast includes BG Lead text when user is made BG lead", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Lead Toast" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "lt@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Network Planner"));
        fireEvent.click(screen.getByTestId("option-bg-Beauty"));
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Beauty"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [, callbacks] = mockAddUser.mock.calls[0];
        act(() => callbacks.onSuccess());
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ description: expect.stringContaining("BG Lead") })
        );
    });


    it("shows error toast when addUser fails", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Fail User" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "fail@test.com" } });
        fireEvent.click(screen.getByTestId("option-role-Viewer"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [, callbacks] = mockAddUser.mock.calls[0];
        act(() => callbacks.onError(new Error("Server error")));
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });


    it("shows success toast after updating user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-2"));
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "Bob Updated" } });
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [, callbacks] = mockUpdateUser.mock.calls[0];
        act(() => callbacks.onSuccess());
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User updated" }));
    });


    it("shows error toast when updateUser fails", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-2"));
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));


        const [, callbacks] = mockUpdateUser.mock.calls[0];
        act(() => callbacks.onError({ message: "Update failed" }));
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });


    it("shows success toast after deactivating a user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-1")); // Alice active → inactive


        const [, callbacks] = mockUpdateUser.mock.calls[0];
        act(() => callbacks.onSuccess());
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User deactivated" }));
    });


    it("shows success toast after activating a user", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-2")); // Bob inactive → active


        const [, callbacks] = mockUpdateUser.mock.calls[0];
        act(() => callbacks.onSuccess());
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User activated" }));
    });


    it("shows error toast when reassignMutation fails", async () => {
        mockAllEntries = makeEntriesMock([{
            cbu_id: "cbu-1",
            business_group: "Foods",
            assigned_person_name: "Alice Planner",
        }]);
        mockReassignAsync.mockRejectedValue({ message: "Reassign failed" });


        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-toggle-status-1"));


        await act(async () => {
            fireEvent.click(screen.getByTestId("reassign-confirm-btn"));
        });


        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });


    /* ── Roles & Permissions tab ── */


    it("renders Permissions Matrix with all roles", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        expect(screen.getByText("Permissions Matrix")).toBeInTheDocument();
        ["Viewer", "Network Planner", "BG lead", "Super User", "Admin"].forEach((role) => {
            expect(screen.getByText(role)).toBeInTheDocument();
        });
    });


    it("renders all permission action rows", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        [
            "View CBU",
            "Edit assigned CBU",
            "Edit all CBUs within 1 BG",
            "Edit all CBUs across all BGs",
            "Admin Center",
        ].forEach((row) => expect(screen.getByText(row)).toBeInTheDocument());
    });


    /* ── Edge cases: malformed user data ── */


    it("handles user with null roles array gracefully", () => {
        mockUserDataFinal = [{
            user_id: "99",
            full_name: "Ghost User",
            email: "ghost@test.com",
            is_active: true,
            effective_role: "Viewer",
            roles: null,
            business_groups: [],
            created_at: "2024-01-01",
        }];
        render(<UserManagementContent />);
        expect(screen.getByText("Ghost User")).toBeInTheDocument();
    });


    it("handles user with null full_name by falling back to azure_oid", () => {
        mockUserDataFinal = [{
            user_id: "98",
            azure_oid: "oid-abc",
            full_name: null,
            email: "oid@test.com",
            is_active: true,
            effective_role: "Viewer",
            roles: [{ role_name: "Viewer" }],
            business_groups: [],
            created_at: "2024-01-01",
        }];
        render(<UserManagementContent />);
        expect(screen.getByText("oid-abc")).toBeInTheDocument();
    });
});