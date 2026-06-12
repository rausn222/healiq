import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, type Mock } from "vitest";
import UserDialog from "../UserDialog";
import {
    checkBgLeadConflicts,
    isFormValid,
} from "@/helpers/user-management/user-management-helper";

// mock helpers (important!)
vi.mock("@/helpers/user-management/user-management-helper", () => ({
    checkBgLeadConflicts: vi.fn(() => []),
    getBgLeadsRemovedByBgChange: vi.fn(() => []),
    getBgLeadsRemovedByRoleChange: vi.fn(() => []),
    isFormValid: vi.fn(() => true),
    shouldRemoveBgLeadsByRole: vi.fn(() => false),
}));
vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children, onOpenChange }: any) => (
        <div>
            <button
                data-testid="trigger-close"
                onClick={() => onOpenChange(false)}
            >
                Close Dialog
            </button>
            {children}
        </div>
    ),
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));


//minimal props
const defaultProps = {
    open: true,
    onClose: vi.fn(),
    onSave: vi.fn(),
    mode: "add" as const,
    existingBgLead: vi.fn(() => []),
    bgDatas: ["BG1", "BG2"],
    allUsers: [],
};

describe("UserDialog", () => {

    it("renders dialog when open", () => {
        render(<UserDialog {...defaultProps} />);

        expect(screen.getByText("Add New User")).toBeInTheDocument();
    });

    it("updates input fields", () => {
        render(<UserDialog {...defaultProps} />);

        const nameInput = screen.getByTestId("input-user-name");
        fireEvent.change(nameInput, { target: { value: "John Doe" } });

        expect(nameInput).toHaveValue("John Doe");
    });

    it("calls onClose when cancel clicked", () => {
        render(<UserDialog {...defaultProps} />);

        fireEvent.click(screen.getByTestId("button-user-dialog-cancel"));

        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it("calls onSave when valid and save clicked", () => {
        render(<UserDialog {...defaultProps} />);

        fireEvent.change(screen.getByTestId("input-user-name"), {
            target: { value: "John" },
        });

        fireEvent.change(screen.getByTestId("input-user-email"), {
            target: { value: "john@mail.com" },
        });

        fireEvent.click(screen.getByTestId("button-user-dialog-save"));

        expect(defaultProps.onSave).toHaveBeenCalled();
    });

    it("disables save when form is invalid", async () => {
        const { isFormValid } = await import(
            "@/helpers/user-management/user-management-helper"
        );

        (isFormValid).mockReturnValue(false);

        render(<UserDialog {...defaultProps} />);

        const saveBtn = screen.getByTestId("button-user-dialog-save");

        expect(saveBtn).toBeDisabled();
    });

    it("shows BG dropdown when role is not Viewer", () => {
        render(<UserDialog {...defaultProps} />);

        expect(screen.getByTestId("select-user-bg")).toBeInTheDocument();
    });

    it("hides BG dropdown when role is Viewer", async () => {
        render(
            <UserDialog
                {...defaultProps}
                initial={{ role: "Viewer", departments: [] }}
            />
        );

        expect(screen.queryByTestId("select-user-bg")).not.toBeInTheDocument();
    });

    it("shows conflict dialog when conflicts exist", async () => {
        const {
            checkBgLeadConflicts,
            isFormValid,
        } = await import(
            "@/helpers/user-management/user-management-helper"
        );

        // ensure form validation passes
        (isFormValid).mockReturnValue(true);

        // force conflict
        (checkBgLeadConflicts).mockReturnValue([
            { bg: "BG1", users: [{ name: "Alice", id: "1" }] },
        ]);

        render(<UserDialog {...defaultProps} />);

        // fill required inputs
        fireEvent.change(screen.getByTestId("input-user-name"), {
            target: { value: "John Doe" },
        });

        fireEvent.change(screen.getByTestId("input-user-email"), {
            target: { value: "john@mail.com" },
        });

        //  click save
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));

        // WAIT for dialog (CRITICAL)
        const dialog = await screen.findByTestId("dialog-bg-lead-conflict");

        expect(dialog).toBeInTheDocument();
    });


    it("confirms replacement and proceeds", async () => {
        const {
            checkBgLeadConflicts,
            isFormValid,
        } = await import(
            "@/helpers/user-management/user-management-helper"
        );
        (isFormValid).mockReturnValue(true);
        (checkBgLeadConflicts).mockReturnValue([
            { bg: "BG1", users: [{ name: "Alice", id: "1" }] },
        ]);

        render(<UserDialog {...defaultProps} />);

        fireEvent.change(screen.getByTestId("input-user-name"), {
            target: { value: "John Doe" },
        });

        fireEvent.change(screen.getByTestId("input-user-email"), {
            target: { value: "john@mail.com" },
        });

        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        const confirmBtn = await screen.findByTestId(
            "button-conflict-confirm"
        );

        expect(confirmBtn).toBeInTheDocument();
        fireEvent.click(confirmBtn);

        expect(defaultProps.onSave).toHaveBeenCalled();
    });
    it("calls onClose when dialog closes and confirmOpen is false", async () => {
        const onClose = vi.fn();

        render(
            <UserDialog
                open={true}
                onClose={onClose}
                onSave={vi.fn()}
                mode="add"
                existingBgLead={vi.fn(() => [])}
                bgDatas={[]}
                allUsers={[]}
            />
        );
        fireEvent.click(screen.getByTestId("trigger-close"));
        expect(onClose).toHaveBeenCalled();
    });
    it("does NOT call onClose when confirmOpen is true", async () => {
        const onClose = vi.fn();

        const {
            checkBgLeadConflicts,
            isFormValid,
        } = await import(
            "@/helpers/user-management/user-management-helper"
        );

        // ✅ trigger confirm dialog
        (isFormValid).mockReturnValue(true);
        (checkBgLeadConflicts).mockReturnValue([
            { bg: "BG1", users: [{ name: "Alice" }] },
        ]);

        render(
            <UserDialog
                open={true}
                onClose={onClose}
                onSave={vi.fn()}
                mode="add"
                existingBgLead={vi.fn(() => [])}
                bgDatas={[]}
                allUsers={[]}
            />
        );

        // fill required fields
        fireEvent.change(screen.getByTestId("input-user-name"), {
            target: { value: "John" },
        });

        fireEvent.change(screen.getByTestId("input-user-email"), {
            target: { value: "john@mail.com" },
        });

        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        await screen.findByTestId("dialog-bg-lead-conflict");
        fireEvent.click(screen.getByTestId("trigger-close"));

        expect(onClose).not.toHaveBeenCalled();
    });
});

describe("UserDialog useEffect cleanup", () => {
    it("runs cleanup when dialog closes (open becomes false)", () => {
        // mock RAF
        const rafSpy = vi
            .spyOn(globalThis, "requestAnimationFrame")
            .mockImplementation((cb: any) => {
                cb(); // run immediately
                return 0;
            });

        // add fake overlay elements
        const overlay = document.createElement("div");
        overlay.dataset.radixDialogOverlay = "";
        document.body.appendChild(overlay);

        const alertOverlay = document.createElement("div");
        alertOverlay.dataset.radixAlertDialogOverlay = "";
        document.body.appendChild(alertOverlay);

        const props = {
            open: true,
            onClose: vi.fn(),
            onSave: vi.fn(),
            mode: "add" as const,
            existingBgLead: vi.fn(() => []),
            bgDatas: [],
            allUsers: [],
        };

        const { rerender } = render(<UserDialog {...props} />);

        // trigger useEffect by changing open → false
        rerender(<UserDialog {...props} open={false} />);
        // assertions
        expect(document.body.style.pointerEvents).toBe("auto");
        expect(document.body.style.overflow).toBe("");
        expect(document.documentElement.style.pointerEvents).toBe("auto");
        expect(document.documentElement.style.overflow).toBe("");

        expect(overlay.style.pointerEvents).toBe("none");
        expect(overlay.style.display).toBe("none");

        expect(alertOverlay.style.pointerEvents).toBe("none");
        expect(alertOverlay.style.display).toBe("none");

        // cleanup
        rafSpy.mockRestore();
    });
});

// ─── Additional coverage ──────────────────────────────────────────────────────

describe("UserDialog — mode variants (lines 73, 83, 142, 154)", () => {
    it("shows 'Activate User' header and 'Activate' button in activate mode", () => {
        render(<UserDialog {...defaultProps} mode="activate" />);
        expect(screen.getByText("Activate User")).toBeInTheDocument();
        expect(screen.getByTestId("button-user-dialog-save")).toHaveTextContent("Activate");
    });

    it("shows 'Deactivate User' header and 'Deactivate' button in deactivate mode", () => {
        render(<UserDialog {...defaultProps} mode="deactivate" />);
        expect(screen.getByText("Deactivate User")).toBeInTheDocument();
        expect(screen.getByTestId("button-user-dialog-save")).toHaveTextContent("Deactivate");
    });

    it("shows 'Edit User' header and 'Save Changes' button in edit mode", () => {
        render(<UserDialog {...defaultProps} mode="edit" />);
        expect(screen.getByText("Edit User")).toBeInTheDocument();
        expect(screen.getByTestId("button-user-dialog-save")).toHaveTextContent("Save Changes");
    });

    it("hides role dropdown in deactivate mode", () => {
        render(<UserDialog {...defaultProps} mode="deactivate" />);
        expect(screen.queryByTestId("select-user-role")).not.toBeInTheDocument();
    });

    it("hides Admin checkbox in deactivate mode", () => {
        render(<UserDialog {...defaultProps} mode="deactivate" />);
        expect(screen.queryByTestId("checkbox-admin")).not.toBeInTheDocument();
    });

    it("disables name and email inputs in activate mode", () => {
        render(<UserDialog {...defaultProps} mode="activate" initial={{ name: "Alice", email: "alice@test.com", role: "Viewer", departments: [], bg_lead_for: [], admin: false }} />);
        expect(screen.getByTestId("input-user-name")).toBeDisabled();
        expect(screen.getByTestId("input-user-email")).toBeDisabled();
    });
});

describe("UserDialog — deactivate mode with BG Lead (lines 267-305)", () => {
    it("shows BG Lead Removal Notice when deactivating a BG lead", () => {
        render(
            <UserDialog
                {...defaultProps}
                mode="deactivate"
                initial={{
                    name: "Carol",
                    email: "carol@test.com",
                    role: "Network Planner",
                    departments: ["Foods"],
                    bg_lead_for: ["Foods"],
                    admin: false,
                }}
                allUsers={[{ id: "2", name: "Bob", email: "bob@test.com", isActive: true, role: "Network Planner", department: "Foods", departments: ["Foods"], business_groups: [{ bg: "Foods", bg_lead: false }] } as any]}
                editingUserId="1"
            />
        );
        expect(screen.getByText(/BG Lead Removal Notice/i)).toBeInTheDocument();
    });
});

describe("UserDialog — BG Lead checkbox section (lines 348-356, 422-430)", () => {
    it("shows BG Lead checkbox when Network Planner role and BG selected", () => {
        render(
            <UserDialog
                {...defaultProps}
                mode="add"
                initial={{
                    name: "",
                    email: "",
                    role: "Network Planner",
                    departments: ["Foods"],
                    bg_lead_for: [],
                    admin: false,
                }}
            />
        );
        expect(screen.getByTestId("checkbox-bg-lead-Foods")).toBeInTheDocument();
    });

    it("shows BG Lead removal notice when BG lead is unchecked in edit mode", () => {
        (isFormValid as unknown as Mock).mockReturnValue(true);
        (checkBgLeadConflicts as unknown as Mock).mockReturnValue([]);

        render(
            <UserDialog
                {...defaultProps}
                mode="edit"
                initial={{
                    name: "Carol",
                    email: "carol@test.com",
                    role: "Network Planner",
                    departments: ["Foods"],
                    bg_lead_for: ["Foods"],
                    admin: false,
                }}
            />
        );
        // Uncheck the BG Lead checkbox
        fireEvent.click(screen.getByTestId("checkbox-bg-lead-Foods"));
        // BG Lead Removal Notice should appear
        expect(screen.getByText(/BG Lead Removal Notice/i)).toBeInTheDocument();
    });
});

describe("UserDialog — performSave (lines 180-181, 183-184)", () => {
    it("calls onSave with deactivate flag=true in deactivate mode", () => {
        const onSave = vi.fn();
        (isFormValid as unknown as Mock).mockReturnValue(true);

        render(
            <UserDialog
                {...defaultProps}
                mode="deactivate"
                onSave={onSave}
                initial={{ name: "Alice", email: "alice@test.com", role: "Viewer", departments: [], bg_lead_for: [], admin: false }}
            />
        );
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        // 5th argument should be true (isDeactivate)
        expect(onSave).toHaveBeenCalledWith(
            expect.any(Object),
            expect.any(Function),
            expect.any(Array),
            expect.any(Object),
            true
        );
    });

    it("calls onSave without deactivate flag in edit mode", () => {
        const onSave = vi.fn();
        (isFormValid as unknown as Mock).mockReturnValue(true);
        (checkBgLeadConflicts as unknown as Mock).mockReturnValue([]);

        render(
            <UserDialog
                {...defaultProps}
                mode="edit"
                onSave={onSave}
                initial={{ name: "Alice", email: "alice@test.com", role: "Viewer", departments: [], bg_lead_for: [], admin: false }}
            />
        );
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));
        // Should NOT have 5th arg as true
        const call = onSave.mock.calls[0];
        expect(call[4]).toBeUndefined();
    });
});

describe("UserDialog — confirmOpen cleanup (lines 490-492)", () => {
    it("runs cleanup when confirmOpen changes to false", async () => {
        const rafSpy = vi
            .spyOn(globalThis, "requestAnimationFrame")
            .mockImplementation((cb: any) => { cb(); return 0; });

        (isFormValid as unknown as Mock).mockReturnValue(true);
        (checkBgLeadConflicts as unknown as Mock).mockReturnValue([{ bg: "BG1", users: [{ name: "Alice", id: "1" }] }]);

        render(<UserDialog {...defaultProps} />);

        // Open conflict dialog
        fireEvent.change(screen.getByTestId("input-user-name"), { target: { value: "John" } });
        fireEvent.change(screen.getByTestId("input-user-email"), { target: { value: "john@test.com" } });
        fireEvent.click(screen.getByTestId("button-user-dialog-save"));

        await screen.findByTestId("dialog-bg-lead-conflict");

        // Cancel the conflict dialog - this sets confirmOpen to false → triggers cleanup
        fireEvent.click(screen.getByTestId("button-conflict-cancel"));

        expect(document.body.style.pointerEvents).toBe("auto");

        rafSpy.mockRestore();
    });
});