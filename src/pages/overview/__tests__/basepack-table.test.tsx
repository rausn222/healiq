import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import BasepackTable from "../basepack-table";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: () => ["/overview", vi.fn()],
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
});
