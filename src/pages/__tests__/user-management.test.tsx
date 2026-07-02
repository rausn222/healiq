import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";

vi.mock("@/helpers/user-management/user-management-helper", async () => {
    return {
        userHasRole: (user: any, role: any) =>
            user.roles?.some((r: any) => r.role_name === role) ?? false,

        AvatarInitials: () => <div />,
        renderRoles: () => <div />,
        renderBusinessGroup: () => <div />,
        renderStatus: () => <div />,
        StatCard: ({ label, value, testId }: any) => (
            <div data-testid={testId}>
                <span>{label}</span>
                <span>{value}</span>
            </div>
        ),

        renderActions: (
            user: any,
            _email: any,
            openEdit: any,
            openDeactivate: any,
            openActivate: any
        ) => (
            <div>
                <button
                    data-testid={`button-edit-user-${user.id}`}
                    onClick={() => openEdit(user)}
                >
                    Edit
                </button>
                <button
                    data-testid={`button-deactivate-user-${user.id}`}
                    onClick={() => openDeactivate(user)}
                >
                    Deactivate
                </button>
                <button
                    data-testid={`button-activate-user-${user.id}`}
                    onClick={() => openActivate(user)}
                >
                    Activate
                </button>
            </div>
        ),
    };
});

import { UserManagementContent } from "../user-management";
import { applicationRole } from "@/lib/constants";

const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: mockToast }),
}));

vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

let mockUsers: any[] = [];
let mockEntries: any[] = [];
const mockSetSelectedUser = vi.fn();
const mockUpdateMutate = vi.fn();
const mockDeleteMutate = vi.fn();
const mockAddMutate = vi.fn();
const mockReassignMutateAsync = vi.fn();

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => ({
        bgData: { data: [
            { short_description: "B&W", parent_group: null },
            { short_description: "FOODS", parent_group: null },
            { short_description: "SUB-UNIT", parent_group: "B&W" }, // filtered out (non-null parent)
        ] },
        userData: { data: { email: "admin@test.com" } },
    }),
}));

vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: () => ({
        userDataFinal: mockUsers,
        updateUserMutation: { mutate: mockUpdateMutate },
        deleteUserMutation: { mutate: mockDeleteMutate },
        addUserMutation: { mutate: mockAddMutate },
        reassignMutation: {
            mutateAsync: mockReassignMutateAsync,
            isPending: false,
        },
        loading: false,
        allEntries: mockEntries,
        setSelectedUser: mockSetSelectedUser,
    }),
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        Check: () => <span data-testid="icon-check" />,
        Minus: () => <span data-testid="icon-minus" />,
    };
});

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

vi.mock("@/components/ui/input", () => ({
    Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children, onValueChange }: any) => (
        <div data-onvaluechange={onValueChange}>{children}</div>
    ),
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children, value, onClick }: any) => (
        <div data-value={value} onClick={onClick}>{children}</div>
    ),
    SelectValue: () => <div />,
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));

vi.mock("@/components/subcomponents/RolesPermissionTab", () => ({
    default: () => <div data-testid="roles-tab" />,
}));

let capturedPlanners: any[] = [];
let capturedReassignProps: any = {};

vi.mock("@/components/reassignment-dialog", () => ({
    ReassignmentDialog: (props: any) => {
        capturedPlanners = props.availablePlanners || [];
        capturedReassignProps = props;
        return (
            <div data-testid="reassign-dialog">
                {props.open && (
                    <>
                        <button
                            data-testid="reassign-confirm"
                            onClick={() => props.onConfirm({ "cbu-1": "Bob" })}
                        >
                            Confirm Reassign
                        </button>
                        <button
                            data-testid="reassign-cancel"
                            onClick={props.onCancel}
                        >
                            Cancel Reassign
                        </button>
                    </>
                )}
            </div>
        );
    },
    REASSIGN_TRIGGER: {
        deactivation: "deactivation",
        roleChange: "roleChange",
        bgChange: "bgChange",
    },
}));

vi.mock("@/components/subcomponents/UserDialog", () => ({
    default: (props: any) => {
        return (
            <div role="dialog">
                User Dialog — {props.mode}

                {/* ADD */}
                {props.mode === "add" && (
                    <>
                        <button
                            data-testid="confirm-add-success"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "New User",
                                        email: "new@test.com",
                                        role: applicationRole.viewer,
                                        departments: ["B&W"],
                                        bg_lead_for: ["B&W"],
                                        admin: false,
                                    },
                                    vi.fn()
                                )
                            }
                        >
                            Confirm Add
                        </button>
                        <button
                            data-testid="confirm-add-error"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "Bad User",
                                        email: "bad@test.com",
                                        role: applicationRole.viewer,
                                        departments: [],
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn()
                                )
                            }
                        >
                            Confirm Add Error
                        </button>
                    </>
                )}

                {/* DEACTIVATE */}
                {props.mode === "deactivate" && (
                    <>
                        <button
                            data-testid="confirm-deactivate"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "Alice",
                                        email: "alice@test.com",
                                        role: applicationRole.viewer,
                                        departments: ["B&W"],
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn(),
                                    [],
                                    {},
                                    true
                                )
                            }
                        >
                            Confirm Deactivate
                        </button>
                        <button
                            data-testid="confirm-deactivate-with-bg-lead"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "Alice",
                                        email: "alice@test.com",
                                        role: applicationRole.viewer,
                                        departments: ["B&W"],
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn(),
                                    ["B&W"],
                                    { "B&W": "Bob" },
                                    true
                                )
                            }
                        >
                            Confirm Deactivate With BG Lead
                        </button>
                    </>
                )}

                {/* EDIT */}
                {props.mode === "edit" && (
                    <>
                        {/* Simple edit — no reassignment needed */}
                        <button
                            data-testid="confirm-edit-simple"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "Alice",
                                        email: "alice@test.com",
                                        role: applicationRole.viewer,
                                        departments: ["B&W"],
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn(),
                                    [],
                                    {},
                                    false
                                )
                            }
                        >
                            Confirm Edit Simple
                        </button>
                        {/* With BG lead replacement */}
                        <button
                            data-testid="confirm-edit-with-replacement"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "Alice",
                                        email: "alice@test.com",
                                        role: applicationRole.viewer,
                                        departments: [],
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn(),
                                    ["B&W"],
                                    { "B&W": "Bob" },
                                    false
                                )
                            }
                        >
                            Confirm Edit With Replacement
                        </button>
                        {/*
                         * NP role change — sends role=Viewer and departments=[]
                         * so that entry.business_group="FOODS" is NOT in departments,
                         * meaning affectedEntries.length > 0 → reassignment triggers.
                         */}
                        <button
                            data-testid="confirm-edit-np-role-change"
                            onClick={() =>
                                props.onSave(
                                    {
                                        name: "NPUser",
                                        email: "np@test.com",
                                        role: applicationRole.viewer,   // changed away from NP
                                        departments: [],                 // removed all BGs → entry in FOODS is affected
                                        bg_lead_for: [],
                                        admin: false,
                                    },
                                    vi.fn(),
                                    [],
                                    {},
                                    false
                                )
                            }
                        >
                            Confirm Edit NP Role Change
                        </button>
                    </>
                )}

                {/* ACTIVATE */}
                {props.mode === "activate" && (
                    <button
                        data-testid="confirm-activate"
                        onClick={() =>
                            props.onSave(
                                {
                                    name: "Alice",
                                    email: "alice@test.com",
                                    role: applicationRole.viewer,
                                    departments: ["B&W"],
                                    bg_lead_for: [],
                                    admin: false,
                                },
                                vi.fn(),
                                [],
                                {},
                                false
                            )
                        }
                    >
                        Confirm Activate
                    </button>
                )}

                <button data-testid="close-dialog" onClick={props.onClose}>
                    Close
                </button>
            </div>
        );
    },
}));

/* ── Shared user fixtures ─────────────────────────────────────── */

const makeAlice = (overrides: any = {}) => ({
    user_id: 1,
    full_name: "Alice",
    email: "alice@test.com",
    roles: [{ role_name: applicationRole.viewer }],
    business_groups: [{ bg: "B&W", bg_lead: false }],
    is_active: true,
    created_at: new Date().toISOString(),
    ...overrides,
});

const makeNPUser = (overrides: any = {}) => ({
    user_id: 2,
    full_name: "NPUser",
    email: "np@test.com",
    roles: [{ role_name: applicationRole.networkPlanner }],
    business_groups: [{ bg: "B&W", bg_lead: false }],
    is_active: true,
    created_at: new Date().toISOString(),
    ...overrides,
});

const makeBob = (overrides: any = {}) => ({
    user_id: 3,
    full_name: "Bob",
    email: "bob@test.com",
    roles: [{ role_name: applicationRole.networkPlanner }],
    business_groups: [{ bg: "B&W", bg_lead: false }],
    is_active: true,
    created_at: new Date().toISOString(),
    ...overrides,
});

/* ══════════════════════════════════════════════════════════════ */

describe("UserManagementContent", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        capturedPlanners = [];
        capturedReassignProps = {};
        mockUsers = [makeAlice()];
        mockEntries = [];
    });

    /* ── Rendering ─────────────────────────────────────────────── */

    it("renders header", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("User Management")).toBeInTheDocument();
    });

    it("renders subtitle", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Manage users and assign roles")).toBeInTheDocument();
    });

    it("renders user row name and email", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Alice")).toBeInTheDocument();
        expect(screen.getByText("alice@test.com")).toBeInTheDocument();
    });

    it("renders add user button", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("button-add-user")).toBeInTheDocument();
    });

    it("renders stat cards", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("stat-total-users")).toBeInTheDocument();
        expect(screen.getByTestId("stat-active-users")).toBeInTheDocument();
        expect(screen.getByTestId("stat-inactive-users")).toBeInTheDocument();
        expect(screen.getByTestId("stat-roles-count")).toBeInTheDocument();
    });

    it("shows correct total user count in stat card", () => {
        mockUsers = [makeAlice(), makeBob()];
        render(<UserManagementContent />);
        expect(screen.getByTestId("stat-total-users")).toHaveTextContent("2");
    });

    it("shows correct active/inactive counts", () => {
        mockUsers = [
            makeAlice(),
            makeAlice({ user_id: 99, is_active: false, full_name: "Inactive User", email: "inactive@test.com" }),
        ];
        render(<UserManagementContent />);
        expect(screen.getByTestId("stat-active-users")).toHaveTextContent("1");
        expect(screen.getByTestId("stat-inactive-users")).toHaveTextContent("1");
    });

    it("renders user count text", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("text-user-count")).toHaveTextContent("1 of 1 users");
    });

    it("renders empty state when no users", () => {
        mockUsers = [];
        render(<UserManagementContent />);
        expect(screen.getByText("No users match your filters.")).toBeInTheDocument();
    });

    /* ── Tab navigation ────────────────────────────────────────── */

    it("switches to roles & permissions tab", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        expect(screen.getByTestId("roles-tab")).toBeInTheDocument();
    });

    it("hides add user button when on roles tab", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        expect(screen.queryByTestId("button-add-user")).not.toBeInTheDocument();
    });

    it("switches back to users tab from roles tab", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        fireEvent.click(screen.getByTestId("tab-users"));
        expect(screen.getByTestId("button-add-user")).toBeInTheDocument();
    });

    /* ── Search ────────────────────────────────────────────────── */

    it("filters users by name search", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "Alice" } });
        expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    it("filters users by email search", () => {
        mockUsers = [makeAlice(), makeBob()];
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "alice@test.com" } });
        expect(screen.getByTestId("text-user-count")).toHaveTextContent("1 of 2 users");
    });

    it("filters users by department search", () => {
        mockUsers = [
            makeAlice(),
            makeBob({ business_groups: [{ bg: "FOODS", bg_lead: false }] }),
        ];
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "foods" } });
        expect(screen.getByTestId("text-user-count")).toHaveTextContent("1 of 2 users");
    });

    it("shows empty state when search does not match", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "ZZZ" } });
        expect(screen.getByText("No users match your filters.")).toBeInTheDocument();
    });

    it("shows all users when search is cleared", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "ZZZ" } });
        fireEvent.change(screen.getByTestId("input-user-search"), { target: { value: "" } });
        expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    /* ── Role filter chips ─────────────────────────────────────── */

    it("renders role filter chips", () => {
        render(<UserManagementContent />);
        // Multiple chips exist — use getAllByTestId with regex
        const chips = screen.getAllByTestId(/chip-role-/);
        expect(chips.length).toBeGreaterThan(0);
    });

    it("shows clear filter link when a role chip is active", () => {
        render(<UserManagementContent />);
        const chips = screen.getAllByTestId(/chip-role-/);
        fireEvent.click(chips[0]);
        expect(screen.getByTestId("link-clear-role-filter")).toBeInTheDocument();
    });

    it("clears role filter when clear link is clicked", () => {
        render(<UserManagementContent />);
        const chips = screen.getAllByTestId(/chip-role-/);
        fireEvent.click(chips[0]);
        fireEvent.click(screen.getByTestId("link-clear-role-filter"));
        expect(screen.queryByTestId("link-clear-role-filter")).not.toBeInTheDocument();
    });

    it("toggles role chip off when clicked again", () => {
        render(<UserManagementContent />);
        const chips = screen.getAllByTestId(/chip-role-/);
        fireEvent.click(chips[0]);
        fireEvent.click(chips[0]);
        expect(screen.queryByTestId("link-clear-role-filter")).not.toBeInTheDocument();
    });

    /* ── Dialog open/close ─────────────────────────────────────── */

    it("opens add dialog on add button click", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("closes add dialog when close button clicked", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("close-dialog"));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("opens edit dialog and calls setSelectedUser", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        expect(mockSetSelectedUser).toHaveBeenCalledWith(expect.objectContaining({ name: "Alice" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("closes edit dialog when close button clicked", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("close-dialog"));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("opens activate dialog and calls setSelectedUser", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-activate-user-1"));
        expect(mockSetSelectedUser).toHaveBeenCalledWith(expect.objectContaining({ name: "Alice" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("opens deactivate dialog and calls setSelectedUser", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        expect(mockSetSelectedUser).toHaveBeenCalledWith(expect.objectContaining({ name: "Alice" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    /* ── handleAdd ─────────────────────────────────────────────── */

    it("calls addUserMutation.mutate with correct payload on add", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("confirm-add-success"));
        expect(mockAddMutate).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    email: "new@test.com",
                    full_name: "New User",
                }),
            }),
            expect.any(Object)
        );
    });

    it("shows toast and closes dialog on add success", () => {
        mockAddMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("confirm-add-success"));
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User added" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("includes BG lead text in add success toast when bg_lead_for is set", () => {
        mockAddMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("confirm-add-success"));
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                description: expect.stringContaining("BG Lead for B&W"),
            })
        );
    });

    it("shows error toast on add failure", () => {
        mockAddMutate.mockImplementation((_payload: any, { onError }: any) =>
            onError(new Error("Network error"))
        );
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        fireEvent.click(screen.getByTestId("confirm-add-error"));
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Error adding user", variant: "destructive" })
        );
    });

    /* ── handleEdit — simple (no reassignment) ─────────────────── */

    it("calls updateUserMutation.mutate on simple edit", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("confirm-edit-simple"));
        expect(mockUpdateMutate).toHaveBeenCalled();
    });

    it("shows update toast and closes dialog on edit success", () => {
        mockUpdateMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("confirm-edit-simple"));
        expect(mockToast).toHaveBeenCalledWith(expect.objectContaining({ title: "User updated" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows error toast on edit failure", () => {
        mockUpdateMutate.mockImplementation((_payload: any, { onError }: any) =>
            onError({ message: "Server error" })
        );
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("confirm-edit-simple"));
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Error updating user", variant: "destructive" })
        );
    });

    /* ── handleEdit — with BG lead replacement ─────────────────── */

    it("calls updateUserMutation for BG lead replacement on edit", async () => {
        mockUsers = [makeAlice(), makeBob()];
        mockUpdateMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("confirm-edit-with-replacement"));
        await waitFor(() => {
            expect(mockUpdateMutate).toHaveBeenCalled();
        });
    });

    it("shows warning toast when replacement update fails", async () => {
        mockUsers = [makeAlice(), makeBob()];
        mockUpdateMutate
            .mockImplementationOnce((_payload: any, { onSuccess }: any) => onSuccess())
            .mockImplementationOnce((_payload: any, { onError }: any) =>
                onError(new Error("replacement failed"))
            );
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(screen.getByTestId("confirm-edit-with-replacement"));
        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Warning" })
            );
        });
    });

    /* ── handleEdit (deactivate) — no entries ───────────────────── */

    it("calls deleteUserMutation on deactivate with no entries", async () => {
        mockEntries = [];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        expect(mockDeleteMutate).toHaveBeenCalled();
    });

    it("shows deactivated toast on deactivate success", async () => {
        mockEntries = [];
        mockDeleteMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "User deactivated" })
        );
    });

    it("shows error toast on deactivate failure", async () => {
        mockEntries = [];
        mockDeleteMutate.mockImplementation((_payload: any, { onError }: any) =>
            onError({ message: "Delete failed" })
        );
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Error deactivating user", variant: "destructive" })
        );
    });

    /* ── handleEdit (deactivate) — with entries → reassign ──────── */

    it("opens reassignment dialog when deactivating user with entries", async () => {
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await waitFor(() => {
            expect(capturedReassignProps.open).toBe(true);
        });
    });

    /* ── handleEdit (deactivate) — with BG lead replacement ──────── */

    it("calls createReplacementPromise during deactivate with bg lead", async () => {
        mockUsers = [makeAlice(), makeBob()];
        mockEntries = [];
        mockUpdateMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess?.());
        mockDeleteMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess?.());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate-with-bg-lead"));
        await waitFor(() => {
            expect(mockUpdateMutate).toHaveBeenCalled();
        });
    });

    /* ── Reassignment dialog handlers ───────────────────────────── */

    it("closes reassignment dialog on cancel without applying action", async () => {
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await waitFor(() => expect(capturedReassignProps.open).toBe(true));

        fireEvent.click(screen.getByTestId("reassign-cancel"));
        await waitFor(() => expect(capturedReassignProps.open).toBe(false));
        expect(mockDeleteMutate).not.toHaveBeenCalled();
    });

    it("calls reassignMutation.mutateAsync on reassign confirm", async () => {
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        mockUsers = [makeAlice(), makeBob()];
        mockReassignMutateAsync.mockResolvedValue({});
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await waitFor(() => expect(capturedReassignProps.open).toBe(true));

        fireEvent.click(screen.getByTestId("reassign-confirm"));
        await waitFor(() => expect(mockReassignMutateAsync).toHaveBeenCalled());
    });

    it("shows error toast when reassign confirm fails", async () => {
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        mockUsers = [makeAlice(), makeBob()];
        mockReassignMutateAsync.mockRejectedValue(new Error("Reassign failed"));
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await waitFor(() => expect(capturedReassignProps.open).toBe(true));

        fireEvent.click(screen.getByTestId("reassign-confirm"));
        await waitFor(() =>
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Error reassigning entries", variant: "destructive" })
            )
        );
    });

    it("shows no valid assignments toast when payload is empty", async () => {
        // cbu_id "cbu-99" won't match the confirm button's assignment key "cbu-1"
        mockEntries = [{ cbu_id: "cbu-99", business_group: "B&W" }];
        mockUsers = [makeAlice(), makeBob()];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await waitFor(() => expect(capturedReassignProps.open).toBe(true));

        fireEvent.click(screen.getByTestId("reassign-confirm"));
        await waitFor(() =>
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "No valid assignments", variant: "destructive" })
            )
        );
    });

    /* ── getAvailablePlanners ───────────────────────────────────── */

    it("excludes the user being deactivated from available planners", async () => {
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await screen.findByTestId("reassign-dialog");
        expect(capturedPlanners.map((u) => u.name)).not.toContain("Alice");
    });

    it("includes active NP users in same BG as available planners", async () => {
        mockUsers = [makeAlice(), makeBob()];
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await screen.findByTestId("reassign-dialog");
        expect(capturedPlanners.map((u) => u.name)).toContain("Bob");
    });

    it("excludes inactive users from available planners", async () => {
        const inactiveBob = makeBob({ user_id: 3, is_active: false });
        mockUsers = [makeAlice(), inactiveBob];
        mockEntries = [{ cbu_id: "cbu-1", business_group: "B&W" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await screen.findByTestId("reassign-dialog");
        expect(capturedPlanners.map((u) => u.name)).not.toContain("Bob");
    });

    /* ── NP edit — role change triggers reassignment ───────────── */

    it("triggers reassignment dialog when NP user changes role and has entries", async () => {
        mockUsers = [makeNPUser()];
        /*
         * Entry must be in a BG NOT in form.departments (which is []).
         * Using "FOODS" ensures the filter `!form.departments.includes(entry.business_group)`
         * returns true → affectedEntries.length > 0 → reassignment is triggered.
         */
        mockEntries = [{ cbu_id: "cbu-1", business_group: "FOODS" }];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-2"));
        fireEvent.click(await screen.findByTestId("confirm-edit-np-role-change"));
        await waitFor(() => {
            expect(capturedReassignProps.open).toBe(true);
        });
    });

    it("skips reassignment when NP edit has no affected entries", async () => {
        mockUsers = [makeNPUser()];
        mockEntries = [];
        mockUpdateMutate.mockImplementation((_payload: any, { onSuccess }: any) => onSuccess());
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-2"));
        fireEvent.click(await screen.findByTestId("confirm-edit-np-role-change"));
        await waitFor(() => {
            expect(mockUpdateMutate).toHaveBeenCalled();
        });
        expect(capturedReassignProps.open).toBeFalsy();
    });

    /* ── getExistingBgLead ──────────────────────────────────────── */

    it("does not crash when getExistingBgLead is called via edit dialog", () => {
        mockUsers = [
            makeAlice(),
            makeBob({ business_groups: [{ bg: "B&W", bg_lead: true }] }),
        ];
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    /* ── finalUsers memoisation edge cases ─────────────────────── */

    it("falls back to 'Unknown User' when full_name and azure_oid are missing", () => {
        mockUsers = [{
            user_id: 5,
            full_name: null,
            azure_oid: null,
            email: "unknown@test.com",
            roles: [],
            business_groups: [],
            is_active: true,
            created_at: new Date().toISOString(),
        }];
        render(<UserManagementContent />);
        expect(screen.getByText("Unknown User")).toBeInTheDocument();
    });

    it("renders email as '—' when email is null", () => {
        mockUsers = [{
            user_id: 6,
            full_name: "No Email",
            email: null,
            roles: [],
            business_groups: [],
            is_active: true,
            created_at: new Date().toISOString(),
        }];
        render(<UserManagementContent />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });
});

