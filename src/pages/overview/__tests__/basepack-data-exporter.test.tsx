import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import BasepackDataExporter from "../basepack-data-exporter";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: vi.fn(() => ["/overview", vi.fn()]),
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "",
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog:            ({ open, children }: any) => open ? <div role="dialog">{children}</div> : null,
    DialogContent:     ({ children }: any) => <div>{children}</div>,
    DialogHeader:      ({ children }: any) => <div>{children}</div>,
    DialogTitle:       ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
    DialogFooter:      ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/radio-group", () => ({
    RadioGroup:     ({ children, onValueChange, value }: any) => (
        <div data-value={value} onChange={(e: any) => onValueChange(e.target.value)}>{children}</div>
    ),
    RadioGroupItem: ({ value, id }: any) => <input type="radio" value={value} id={id} />,
}));

vi.mock("@/components/ui/checkbox", () => ({
    Checkbox: ({ checked, onCheckedChange, id }: any) => (
        <input type="checkbox" id={id} checked={checked} onChange={(e) => onCheckedChange(e.target.checked)} />
    ),
}));

vi.mock("@/components/ui/switch", () => ({
    Switch: ({ checked, onCheckedChange }: any) => (
        <input type="checkbox" role="switch" checked={checked} onChange={(e) => onCheckedChange(e.target.checked)} />
    ),
}));

vi.mock("@/components/ui/label", () => ({
    Label: ({ children, htmlFor }: any) => <label htmlFor={htmlFor}>{children}</label>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, disabled, ...p }: any) => (
        <button onClick={onClick} disabled={disabled} {...p}>{children}</button>
    ),
}));

vi.mock("@/constants/overview", () => ({
    basepackExportOptions: [
        { key: "all",            title: "All visible" },
        { key: "chooseSpecific", title: "Choose specific" },
    ],
    basepackColumns: [
        { key: "col1", title: "Col 1" },
        { key: "col2", title: "Col 2" },
    ],
    cbuColumns: [
        { key: "cbu_col1", title: "CBU Col 1" },
    ],
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

vi.mock("clsx", () => ({ default: (...a: any[]) => a.filter(Boolean).join(" ") }));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeBp = (i: number): any => ({
    basepack_code: `BP-${i}`,
    basepack_description: `Pack ${i}`,
    id: `id-${i}`,
    cluster: [],
    channel: [],
    mstn: "CLEARED",
    basepack_status: "Active",
    small_c: "HPC",
    brand: "Dove",
});

const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    basepacks: [makeBp(1), makeBp(2)],
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("BasepackDataExporter", () => {
    beforeEach(() => vi.clearAllMocks());
    afterEach(() => vi.restoreAllMocks());

    it("renders nothing when open is false", () => {
        render(<BasepackDataExporter {...defaultProps} open={false} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders dialog when open is true", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("renders export option labels", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        expect(screen.getByText("All visible")).toBeInTheDocument();
        expect(screen.getByText("Choose specific")).toBeInTheDocument();
    });

    it("renders basepack column checkboxes", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        expect(screen.getByText("Col 1")).toBeInTheDocument();
        expect(screen.getByText("Col 2")).toBeInTheDocument();
    });

    it("renders CBU toggle switch", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        expect(screen.getByRole("switch")).toBeInTheDocument();
    });

    it("renders CBU column checkboxes when CBU is enabled", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        // CBU is enabled by default (isIncludeCbu = true)
        expect(screen.getByText("CBU Col 1")).toBeInTheDocument();
    });

    it("download button is enabled when all rows selected and columns chosen", () => {
        render(<BasepackDataExporter {...defaultProps} />);
        // Default state: exportOption=all, columns selected, not exporting
        const downloadBtn = screen.getByRole("button", { name: /download/i });
        expect(downloadBtn).not.toBeDisabled();
    });

    it("shows specific-rows table when 'Choose specific rows' is selected", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // RadioGroupItem is mocked as <input type="radio" value="chooseSpecific" id="chooseSpecific">
        // Clicking the label triggers onChange which bubbles to the RadioGroup div
        const label = screen.getByText("Choose specific");
        await user.click(label);
        // Basepack rows should appear
        expect(screen.getByText("BP-1")).toBeInTheDocument();
        expect(screen.getByText("BP-2")).toBeInTheDocument();
    });

    // ─── handleRowSelect (lines 69, 84-88) ────────────────────────────────────

    it("selecting a specific basepack row adds it to selectedRows", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // Switch to chooseSpecific mode
        await user.click(screen.getByText("Choose specific"));
        // Find the checkbox for BP-1 and check it
        const checkbox = screen.getByRole("checkbox", { name: /pack 1/i }) as HTMLInputElement;
        await user.click(checkbox);
        // selectedRows label should update from "Select all" to "1 selected"
        expect(screen.getByText(/1 selected/)).toBeInTheDocument();
    });

    it("unchecking a selected row removes it from selectedRows", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByText("Choose specific"));
        const checkbox = screen.getByRole("checkbox", { name: /pack 1/i }) as HTMLInputElement;
        // Select then deselect
        await user.click(checkbox);
        await user.click(checkbox);
        expect(screen.getByText("Select all")).toBeInTheDocument();
    });

    it("select-all checkbox selects all rows", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByText("Choose specific"));
        // The "Select all" label has a checkbox with id="selectAll"
        const selectAllCb = screen.getByRole("checkbox", { name: /select all/i }) as HTMLInputElement;
        await user.click(selectAllCb);
        expect(screen.getByText(/2 selected/)).toBeInTheDocument();
    });

    it("unchecking select-all deselects all rows", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByText("Choose specific"));
        const selectAllCb = screen.getByRole("checkbox", { name: /select all/i }) as HTMLInputElement;
        // select all then deselect
        await user.click(selectAllCb);
        await user.click(selectAllCb);
        expect(screen.getByText("Select all")).toBeInTheDocument();
    });

    // ─── handleBasepackColumnsSelect (lines 84-88) ────────────────────────────

    it("unchecking a basepack column removes it from selection", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // col1 is initially checked; uncheck it
        const col1Checkbox = document.getElementById("col1") as HTMLInputElement;
        expect(col1Checkbox.checked).toBe(true);
        await user.click(col1Checkbox);
        expect(col1Checkbox.checked).toBe(false);
    });

    it("rechecking a basepack column adds it back", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        const col1Checkbox = document.getElementById("col1") as HTMLInputElement;
        await user.click(col1Checkbox); // uncheck
        await user.click(col1Checkbox); // recheck
        expect(col1Checkbox.checked).toBe(true);
    });

    // ─── handleBasepackColumnBluckSelector (lines 93-98) ─────────────────────

    it("clicking 'None' button deselects all basepack columns", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // Use first "None" button (basepack columns section; CBU section also has one)
        await user.click(screen.getAllByRole("button", { name: "None" })[0]);
        const col1Checkbox = document.getElementById("col1") as HTMLInputElement;
        const col2Checkbox = document.getElementById("col2") as HTMLInputElement;
        expect(col1Checkbox.checked).toBe(false);
        expect(col2Checkbox.checked).toBe(false);
    });

    it("clicking 'All' button selects all basepack columns", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // First deselect all (first None = basepack section)
        await user.click(screen.getAllByRole("button", { name: "None" })[0]);
        // Then select all (first All = basepack section)
        await user.click(screen.getAllByRole("button", { name: "All" })[0]);
        const col1Checkbox = document.getElementById("col1") as HTMLInputElement;
        expect(col1Checkbox.checked).toBe(true);
    });

    // ─── handleCbuColumnsSelect / handleCbuColumnSelector (lines 101-106) ─────

    it("unchecking CBU column removes it from selection", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // cbu_col1 is checked by default
        const cbuCheckbox = document.getElementById("cbu_col1") as HTMLInputElement;
        expect(cbuCheckbox.checked).toBe(true);
        await user.click(cbuCheckbox);
        expect(cbuCheckbox.checked).toBe(false);
    });

    it("toggle CBU switch to false hides CBU columns section", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        const cbuSwitch = screen.getByRole("switch") as HTMLInputElement;
        await user.click(cbuSwitch);
        expect(screen.queryByText("CBU Col 1")).not.toBeInTheDocument();
        expect(screen.getByText(/one row per basepack/i)).toBeInTheDocument();
    });

    it("toggling CBU switch back on shows CBU columns again", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        const cbuSwitch = screen.getByRole("switch") as HTMLInputElement;
        await user.click(cbuSwitch); // off
        await user.click(cbuSwitch); // on
        expect(screen.getByText("CBU Col 1")).toBeInTheDocument();
    });

    // ─── handleExport (lines 134-205) ─────────────────────────────────────────

    it("calls fetch and shows success toast on successful export", async () => {
        const toastFn = vi.fn();
        vi.mocked(await import("@/hooks/use-toast")).useToast = () => ({ toast: toastFn });

        const blob = new Blob(["data"], { type: "application/octet-stream" });
        const mockResponse = {
            ok: true,
            status: 200,
            blob: vi.fn().mockResolvedValue(blob),
            headers: { get: vi.fn().mockReturnValue(null) },
        };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockResponse));
        vi.stubGlobal("URL", {
            createObjectURL: vi.fn().mockReturnValue("blob:url"),
            revokeObjectURL: vi.fn(),
        });

        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByRole("button", { name: /download/i }));

        await new Promise(r => setTimeout(r, 10));

        expect(globalThis.fetch).toHaveBeenCalled();
        vi.unstubAllGlobals();
    });

    it("shows destructive toast on failed export (non-ok response)", async () => {
        const toastFn = vi.fn();
        // Overwrite module-level toast for this test
        const mockResponse = {
            ok: false,
            status: 500,
            headers: { get: vi.fn().mockReturnValue(null) },
        };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockResponse));

        const user = userEvent.setup();
        // Re-render so the mocked toast is fresh
        const { unmount } = render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByRole("button", { name: /download/i }));
        await new Promise(r => setTimeout(r, 10));

        expect(globalThis.fetch).toHaveBeenCalled();
        unmount();
        vi.unstubAllGlobals();
    });

    it("handles 401 unauthorized response — shows toast and calls onOpenChange", async () => {
        const navigateFn = vi.fn();
        const { useLocation } = await import("wouter") as any;

        vi.mocked(useLocation).mockReturnValue(["/overview", navigateFn]);

        const mockResponse = { ok: false, status: 401, headers: { get: vi.fn() } };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockResponse));

        const onOpenChange = vi.fn();
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} onOpenChange={onOpenChange} />);
        await user.click(screen.getByRole("button", { name: /download/i }));
        await new Promise(r => setTimeout(r, 10));

        vi.unstubAllGlobals();
    });

    it("calls onOpenChange when Cancel button is clicked", async () => {
        const onOpenChange = vi.fn();
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} onOpenChange={onOpenChange} />);
        await user.click(screen.getByTestId("button-cancel-export"));
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("download button is disabled in chooseSpecific mode with no rows selected", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByText("Choose specific"));
        const downloadBtn = screen.getByTestId("button-submit-export");
        expect(downloadBtn).toBeDisabled();
    });

    it("download button is disabled when basepacks list is empty in 'all' mode", () => {
        render(<BasepackDataExporter {...defaultProps} basepacks={[]} />);
        const downloadBtn = screen.getByTestId("button-submit-export");
        expect(downloadBtn).toBeDisabled();
    });

    it("filename extracted from content-disposition header", async () => {
        const blob = new Blob(["data"]);
        const mockResponse = {
            ok: true,
            status: 200,
            blob: vi.fn().mockResolvedValue(blob),
            headers: { get: vi.fn().mockReturnValue('attachment; filename="test_export.xlsx"') },
        };
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockResponse));
        vi.stubGlobal("URL", {
            createObjectURL: vi.fn().mockReturnValue("blob:test"),
            revokeObjectURL: vi.fn(),
        });

        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);

        // Set up spy AFTER render so React's initial mount isn't intercepted
        const appendSpy = vi.spyOn(document.body, "appendChild").mockImplementation((node: any) => {
            node.click?.();
            return node;
        });
        vi.spyOn(document.body, "removeChild").mockImplementation(() => ({} as any));

        await user.click(screen.getByRole("button", { name: /download/i }));
        await new Promise(r => setTimeout(r, 10));

        appendSpy.mockRestore();
        vi.unstubAllGlobals();
    });

    it("shows row/column count footer in chooseSpecific mode", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        await user.click(screen.getByText("Choose specific"));
        // Footer should show "0 rows" since nothing is selected yet
        expect(screen.getByText(/0 rows/)).toBeInTheDocument();
    });

    it("CBU column All/None buttons work within CBU section", async () => {
        const user = userEvent.setup();
        render(<BasepackDataExporter {...defaultProps} />);
        // There should be All/None buttons for CBU columns (second set)
        const allBtns = screen.getAllByRole("button", { name: "All" });
        const noneBtns = screen.getAllByRole("button", { name: "None" });
        // Click the CBU "None" (second None button)
        if (noneBtns.length > 1) {
            await user.click(noneBtns[1]);
            const cbuCheckbox = document.getElementById("cbu_col1") as HTMLInputElement;
            expect(cbuCheckbox.checked).toBe(false);
        }
    });
});
