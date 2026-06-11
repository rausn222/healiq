import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import BasepackDataExporter from "../basepack-data-exporter";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: () => ["/overview", vi.fn()],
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
});
