import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
vi.mock("@/helpers/user-management/user-management-helper", async () => {
    return {
        userHasRole: () => true,

        AvatarInitials: () => <div />,
        renderRoles: () => <div />,
        renderBusinessGroup: () => <div />,
        renderStatus: () => <div />,
        StatCard: () => <div />,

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

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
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
vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => ({
        bgData: { data: [] },
        userData: { data: { email: "admin@test.com" } },
    }),
}));
vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: () => ({
        userDataFinal: mockUsers,

        updateUserMutation: {
            mutate: mockUpdateMutate,
        },
        deleteUserMutation: {
            mutate: mockDeleteMutate,
        },
        addUserMutation: {
            mutate: mockAddMutate,
        },

        reassignMutation: {
            mutateAsync: vi.fn(),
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
    Select: ({ children }: any) => <div>{children}</div>,
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children }: any) => <div>{children}</div>,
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
let hasCalledOnSave = false;
vi.mock("@/components/subcomponents/UserDialog", () => ({
    default: (props: any) => {
        return (
            <div role="dialog">
                User Dialog
                {props.mode === "deactivate" && (
                    <button
                        data-testid="confirm-deactivate"
                        onClick={() =>
                            props.onSave(
                                {
                                    name: "Alice",
                                    email: "alice@test.com",
                                    role: "Viewer",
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
                )}
                {props.mode === "edit" && (
                    <button
                        data-testid="confirm-edit"
                        onClick={() =>
                            props.onSave(
                                {
                                    name: "Alice",
                                    email: "alice@test.com",
                                    role: "Viewer",
                                    departments: [], // triggers replacement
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
                        Confirm Edit
                    </button>
                )}
            </div>
        );
    },
}));
beforeEach(() => {
    vi.clearAllMocks();
    capturedPlanners = [];
    hasCalledOnSave = false;
    mockUsers = [
        {
            user_id: 1,
            full_name: "Alice",
            email: "alice@test.com",
            roles: [{ role_name: applicationRole.viewer }],
            business_groups: [{ bg: "B&W", bg_lead: false }],
            is_active: true,
            created_at: new Date().toISOString(),
        },
    ];

    mockEntries = [];
});
vi.mock("@/components/subcomponents/RolesPermissionTab", () => ({
    default: () => <div data-testid="roles-tab" />,
}));

let capturedPlanners: any[] = [];

vi.mock("@/components/reassignment-dialog", () => ({
    ReassignmentDialog: ({ availablePlanners }: any) => {
        capturedPlanners = availablePlanners || [];
        return <div data-testid="reassign-dialog" />;
    },
    REASSIGN_TRIGGER: {
        deactivation: "deactivation",
        roleChange: "roleChange",
        bgChange: "bgChange",
    },
}));
describe("UserManagementContent", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders header", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("User Management")).toBeInTheDocument();
    });

    it("renders user row", () => {
        render(<UserManagementContent />);
        expect(screen.getByText("Alice")).toBeInTheDocument();
        expect(screen.getByText("alice@test.com")).toBeInTheDocument();
    });

    it("renders add user button", () => {
        render(<UserManagementContent />);
        expect(screen.getByTestId("button-add-user")).toBeInTheDocument();
    });

    it("opens dialog on add button click", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-add-user"));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("filters users by search", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), {
            target: { value: "Alice" },
        });
        expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    it("shows empty state when search does not match", () => {
        render(<UserManagementContent />);
        fireEvent.change(screen.getByTestId("input-user-search"), {
            target: { value: "ZZZ" },
        });
        expect(
            screen.getByText("No users match your filters.")
        ).toBeInTheDocument();
    });

    it("switches to roles tab", () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("tab-roles"));
        expect(screen.getByTestId("roles-tab")).toBeInTheDocument();
    });
    it("opens edit dialog and sets selected user on edit click", () => {
        render(<UserManagementContent />);
        const editBtn = screen.getByTestId("button-edit-user-1");
        fireEvent.click(editBtn);
        expect(mockSetSelectedUser).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "Alice",
            })
        );
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
    it("opens activate dialog and sets selected user on activate click", () => {
        render(<UserManagementContent />);
        const activateBtn = screen.getByTestId("button-activate-user-1");
        fireEvent.click(activateBtn);
        expect(mockSetSelectedUser).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "Alice",
                email: "alice@test.com",
            })
        );
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
    it("opens deactivate dialog and sets selected user on deactivate click", () => {
        render(<UserManagementContent />);
        const deactivateBtn = screen.getByTestId("button-deactivate-user-1");
        fireEvent.click(deactivateBtn);
        expect(mockSetSelectedUser).toHaveBeenCalledWith(
            expect.objectContaining({
                name: "Alice",
                email: "alice@test.com",
            })
        );
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
    it("filters available planners correctly using getAvailablePlanners", async () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-deactivate-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-deactivate"));
        await screen.findByTestId("reassign-dialog");
        const names = capturedPlanners.map((u) => u.name);
        expect(names).not.toContain("Charlie");
        expect(names).not.toContain("Alice");
    });
    it("calls createReplacementPromise", async () => {
        render(<UserManagementContent />);
        fireEvent.click(screen.getByTestId("button-edit-user-1"));
        fireEvent.click(await screen.findByTestId("confirm-edit"));

        await waitFor(() => {
            expect(mockUpdateMutate).toHaveBeenCalled();
        });
    });
});