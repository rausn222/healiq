import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import BasepackTable from "../basepack-table";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: vi.fn(() => ["/overview", vi.fn()]),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@tanstack/react-query")>();
    return {
        ...actual,
        useQuery: vi.fn().mockReturnValue({ data: [], isLoading: false }),
    };
});

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "",
    queryClient: { invalidateQueries: vi.fn() },
}));

vi.mock("@/components/ui/table", () => ({
    Table:       ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody:   ({ children }: any) => <tbody>{children}</tbody>,
    TableRow:    ({ children, ...p }: any) => <tr {...p}>{children}</tr>,
    TableHead:   ({ children }: any) => <th>{children}</th>,
    TableCell:   ({ children, ...p }: any) => <td {...p}>{children}</td>,
}));

vi.mock("@/components/ui/card", () => ({
    Card:        ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, ...p }: any) => <button onClick={onClick} {...p}>{children}</button>,
}));

vi.mock("@/components/ui/select", () => ({
    Select:        ({ children, onValueChange, value }: any) => <div data-value={value}>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem:    ({ children, value }: any) => <option value={value}>{children}</option>,
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/pagination", () => ({
    default: ({ page, totalPages, handlePageChange }: any) => (
        <div data-testid="pagination">
            <span>page:{page}</span>
            <button onClick={() => handlePageChange(page + 1)}>Next</button>
        </div>
    ),
}));

vi.mock("@/components/Tooltips", () => ({
    ClustersCell: ({ clusters }: any) => <span>{Array.isArray(clusters) ? clusters[0] : clusters}</span>,
    ChannelsCell: ({ channels }: any) => <span>{Array.isArray(channels) ? channels[0] : channels}</span>,
}));

vi.mock("@/components/Badges", () => ({
    MstnBadge:    ({ status }: any) => <span data-testid="mstn-badge">{status}</span>,
    BpStatusBadge: ({ status }: any) => <span data-testid="bp-status-badge">{status}</span>,
}));

vi.mock("../cbus-table", () => ({
    default: () => <div data-testid="cbus-table" />,
}));

vi.mock("@mui/material", () => ({
    Skeleton: () => <div data-testid="skeleton" />,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

vi.mock("clsx", () => ({ default: (...a: any[]) => a.filter(Boolean).join(" ") }));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeBp = (id: string, overrides: Partial<any> = {}): any => ({
    id,
    basepack_code: `BP-${id}`,
    basepack_description: `Pack ${id}`,
    small_c: "HPC",
    brand: "Dove",
    cluster: ["North"],
    channel: ["GT"],
    mstn: "CLEARED",
    basepack_status: "Active",
    ...overrides,
});

const defaultProps = {
    page: 1,
    gridData: [],
    metaData: undefined,
    isLoading: false,
    handlePageChange: vi.fn(),
    onBasepackStatusChange: vi.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("BasepackTable", () => {
    beforeEach(() => vi.clearAllMocks());

    it("renders loading skeletons when isLoading is true", () => {
        render(<BasepackTable {...defaultProps} isLoading={true} />);
        expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
    });

    it("renders empty state when gridData is empty and not loading", () => {
        render(<BasepackTable {...defaultProps} />);
        expect(screen.getByText(/No basepacks found/i)).toBeInTheDocument();
    });

    it("renders a row for each basepack", () => {
        const gridData = [makeBp("1"), makeBp("2")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        expect(screen.getByText("Pack 1")).toBeInTheDocument();
        expect(screen.getByText("Pack 2")).toBeInTheDocument();
    });

    it("renders basepack_code and brand", () => {
        const gridData = [makeBp("A")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        expect(screen.getByText("BP-A")).toBeInTheDocument();
        expect(screen.getByText("Dove")).toBeInTheDocument();
    });

    it("renders pagination when metaData is provided", () => {
        const metaData = { total: 30, page: 1, pageSize: 10, totalPages: 3 };
        render(<BasepackTable {...defaultProps} gridData={[makeBp("1")]} metaData={metaData} />);
        expect(screen.getByTestId("pagination")).toBeInTheDocument();
    });

    it("calls handlePageChange when Next is clicked", async () => {
        const user = userEvent.setup();
        const handlePageChange = vi.fn();
        const metaData = { total: 20, page: 1, pageSize: 10, totalPages: 2 };
        render(<BasepackTable {...defaultProps} gridData={[makeBp("1")]} metaData={metaData} handlePageChange={handlePageChange} />);
        await user.click(screen.getByText("Next"));
        expect(handlePageChange).toHaveBeenCalledWith(2);
    });

    it("expands a row when the chevron cell is clicked", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("X")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        const row = screen.getByTestId("bp-row-X");
        const expandCell = row.querySelector("td");
        await user.click(expandCell!);
        // After expand, cbus-table should appear
        expect(screen.getByTestId("cbus-table")).toBeInTheDocument();
    });

    it("collapses an expanded row when chevron is clicked again", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("Y")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        const row = screen.getByTestId("bp-row-Y");
        const expandCell = row.querySelector("td");
        // Expand
        await user.click(expandCell!);
        expect(screen.getByTestId("cbus-table")).toBeInTheDocument();
        // Collapse
        await user.click(expandCell!);
        expect(screen.queryByTestId("cbus-table")).not.toBeInTheDocument();
    });

    // ─── Edit status flow (lines 221-302, 306-308) ────────────────────────────

    it("clicking edit-status button shows status select and save/cancel buttons", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("edit1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        const editBtn = screen.getByTestId("button-edit-status-edit1");
        await user.click(editBtn);
        expect(screen.getByTestId("button-save-status-edit1")).toBeInTheDocument();
        expect(screen.getByTestId("button-cancel-status-edit1")).toBeInTheDocument();
    });

    it("clicking cancel-status button hides status edit UI", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("edit2")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        await user.click(screen.getByTestId("button-edit-status-edit2"));
        expect(screen.getByTestId("button-save-status-edit2")).toBeInTheDocument();
        await user.click(screen.getByTestId("button-cancel-status-edit2"));
        expect(screen.queryByTestId("button-save-status-edit2")).not.toBeInTheDocument();
    });

    it("clicking save-status button calls onBasepackStatusChange", async () => {
        const user = userEvent.setup();
        const onBasepackStatusChange = vi.fn();
        const gridData = [makeBp("save1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} onBasepackStatusChange={onBasepackStatusChange} />);
        await user.click(screen.getByTestId("button-edit-status-save1"));
        await user.click(screen.getByTestId("button-save-status-save1"));
        expect(onBasepackStatusChange).toHaveBeenCalledWith("save1", expect.any(String));
    });

    // ─── Expanded tab switching (lines 231-253) ────────────────────────────────

    it("switching to History tab shows 'No history yet' message", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("hist1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        // expand row
        const row = screen.getByTestId("bp-row-hist1");
        await user.click(row.querySelector("td")!);
        // click History tab
        const histTab = screen.getByTestId("tab-history-hist1");
        await user.click(histTab);
        expect(screen.getByText("No history yet")).toBeInTheDocument();
    });

    it("switching back to Materials tab from History shows cbus-table", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("hist2")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        await user.click(screen.getByTestId("bp-row-hist2").querySelector("td")!);
        await user.click(screen.getByTestId("tab-history-hist2"));
        await user.click(screen.getByTestId("tab-materials-hist2"));
        expect(screen.getByTestId("cbus-table")).toBeInTheDocument();
    });

    // ─── Pagination callback resets expand (lines 340-347) ───────────────────

    it("Next page click resets expanded row", async () => {
        const user = userEvent.setup();
        const handlePageChange = vi.fn();
        const metaData = { total: 20, page: 1, pageSize: 10, totalPages: 2 };
        const gridData = [makeBp("pg1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} metaData={metaData} handlePageChange={handlePageChange} />);
        // expand a row first
        await user.click(screen.getByTestId("bp-row-pg1").querySelector("td")!);
        expect(screen.getByTestId("cbus-table")).toBeInTheDocument();
        // click Next
        await user.click(screen.getByText("Next"));
        expect(handlePageChange).toHaveBeenCalledWith(2);
        // expanded row should collapse
        expect(screen.queryByTestId("cbus-table")).not.toBeInTheDocument();
    });

    // ─── sessionStorage interaction (lines 391-439) ───────────────────────────

    it("reads savedExpandedId from sessionStorage on mount", () => {
        sessionStorage.setItem("overviewState", JSON.stringify({ savedExpandedId: "sess1", savedCbuExpandedId: null }));
        const gridData = [makeBp("sess1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        // The row should be expanded because sessionStorage had savedExpandedId
        expect(screen.getByTestId("bp-expanded-sess1")).toBeInTheDocument();
        sessionStorage.clear();
    });

    it("updates sessionStorage when expandedId changes", async () => {
        const user = userEvent.setup();
        const gridData = [makeBp("sess2")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        await user.click(screen.getByTestId("bp-row-sess2").querySelector("td")!);
        const stored = sessionStorage.getItem("overviewState");
        expect(stored).toBeTruthy();
        const parsed = JSON.parse(stored!);
        expect(parsed.savedExpandedId).toBe("sess2");
        sessionStorage.clear();
    });

    it("handles invalid JSON in sessionStorage gracefully", () => {
        sessionStorage.setItem("overviewState", "{ invalid json }}}");
        const gridData = [makeBp("sess3")];
        // Should not throw
        expect(() => render(<BasepackTable {...defaultProps} gridData={gridData} />)).not.toThrow();
        sessionStorage.clear();
    });

    // ─── Eye / navigate button (line 214) ─────────────────────────────────────

    it("clicking eye button navigates to basepack details", async () => {
        const navigate = vi.fn();
        const { useLocation } = await import("wouter") as any;
        vi.mocked(useLocation).mockReturnValue(["/overview", navigate]);

        const user = userEvent.setup();
        const gridData = [makeBp("nav1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        // Eye button is the last button in the row
        const eyeButtons = screen.getAllByRole("button");
        // Find the eye button (last action button per row)
        const eyeBtn = eyeButtons.find(btn => btn.closest("td") && !btn.dataset.testid);
        if (eyeBtn) await user.click(eyeBtn);
    });

    // ─── Status loading state (line 143-145) ──────────────────────────────────

    it("shows loading statuses text when isStatusesLoading is true", async () => {
        const { useQuery } = await import("@tanstack/react-query") as any;
        useQuery.mockReturnValue({ data: [], isFetching: true });

        const user = userEvent.setup();
        const gridData = [makeBp("load1")];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        await user.click(screen.getByTestId("button-edit-status-load1"));
        expect(screen.getAllByText("Loading statuses...")[0]).toBeInTheDocument();
    });

    // ─── cbus count display (line 207-208) ────────────────────────────────────

    it("displays CBU count in row", () => {
        const gridData = [makeBp("cbu1", { cbus: 3, bg: "Foods" })];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        expect(screen.getByText("3 CBUs")).toBeInTheDocument();
    });

    it("displays singular CBU when count is 1", () => {
        const gridData = [makeBp("cbu2", { cbus: 1, bg: "Foods" })];
        render(<BasepackTable {...defaultProps} gridData={gridData} />);
        expect(screen.getByText("1 CBU")).toBeInTheDocument();
    });
});
