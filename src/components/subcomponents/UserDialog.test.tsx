import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import UserDialog from "./UserDialog";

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

        (isFormValid as any).mockReturnValue(false);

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
        (isFormValid as any).mockReturnValue(true);

        // force conflict
        (checkBgLeadConflicts as any).mockReturnValue([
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
        (isFormValid as any).mockReturnValue(true);
        (checkBgLeadConflicts as any).mockReturnValue([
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
        (isFormValid as any).mockReturnValue(true);
        (checkBgLeadConflicts as any).mockReturnValue([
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
            .spyOn(window, "requestAnimationFrame")
            .mockImplementation((cb: any) => {
                cb(); // run immediately
                return 0;
            });

        // add fake overlay elements
        const overlay = document.createElement("div");
        overlay.setAttribute("data-radix-dialog-overlay", "");
        document.body.appendChild(overlay);

        const alertOverlay = document.createElement("div");
        alertOverlay.setAttribute("data-radix-alert-dialog-overlay", "");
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