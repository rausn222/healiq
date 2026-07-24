import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import RelaunchTable from "../relaunch-table";

vi.mock("@mui/material", () => ({
    Skeleton: ({ variant, animation }: { variant?: string; animation?: string }) => (
        <span
            data-testid="skeleton"
            data-variant={variant}
            data-animation={animation}
        />
    ),
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({
        children,
        className,
    }: React.PropsWithChildren<{ className?: string }>) => (
        <table className={className}>{children}</table>
    ),
    TableHeader: ({
        children,
        className,
    }: React.PropsWithChildren<{ className?: string }>) => (
        <thead className={className}>{children}</thead>
    ),
    TableBody: ({
        children,
        className,
    }: React.PropsWithChildren<{ className?: string }>) => (
        <tbody className={className}>{children}</tbody>
    ),
    TableRow: ({
        children,
        className,
        ...props
    }: React.PropsWithChildren<React.HTMLAttributes<HTMLTableRowElement>>) => (
        <tr className={className} {...props}>
            {children}
        </tr>
    ),
    TableHead: ({
        children,
        className,
    }: React.PropsWithChildren<{ className?: string }>) => (
        <th className={className}>{children}</th>
    ),
    TableCell: ({
        children,
        className,
        colSpan,
        ...props
    }: React.PropsWithChildren<React.TdHTMLAttributes<HTMLTableCellElement>>) => (
        <td className={className} colSpan={colSpan} {...props}>
            {children}
        </td>
    ),
}));

vi.mock("@/components/ui/tooltip", () => ({
    TooltipProvider: ({ children }: React.PropsWithChildren) => (
        <div data-testid="tooltip-provider">{children}</div>
    ),
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: React.PropsWithChildren) => (
        <div data-testid="card">{children}</div>
    ),
    CardContent: ({
        children,
        className,
    }: React.PropsWithChildren<{ className?: string }>) => (
        <div data-testid="card-content" className={className}>
            {children}
        </div>
    ),
}));

vi.mock("@/components/Tooltips", () => ({
    ChangeCell: ({
        field,
        delta,
        mono,
    }: {
        field?: { changed?: boolean; from?: string | null; to?: string | null };
        delta?: boolean;
        mono?: boolean;
    }) => (
        <span
            data-testid="change-cell"
            data-delta={String(Boolean(delta))}
            data-mono={String(Boolean(mono))}
        >
            {field?.changed
                ? `${field.from ?? ""}->${field.to ?? ""}`
                : field?.to ?? field?.from ?? "-"}
        </span>
    ),
    ClustersCell: ({ clusters }: { clusters: string[] }) => (
        <span data-testid="clusters-cell">{clusters.join(", ")}</span>
    ),
    ChannelsCell: ({ channels }: { channels: string[] }) => (
        <span data-testid="channels-cell">{channels.join(", ")}</span>
    ),
}));

vi.mock("@/components/Badges", () => ({
    NwStatusBadge: ({ status }: { status?: string }) => (
        <span data-testid="network-status">{status}</span>
    ),
}));

vi.mock("@/components/ui/pagination", () => ({
    default: ({
        page,
        pageSize,
        totalPages,
        totalRecords,
        handlePageChange,
    }: {
        page: number;
        pageSize: number;
        totalPages: number;
        totalRecords: number;
        handlePageChange: (page: number) => void;
    }) => (
        <div data-testid="pagination">
            <span data-testid="pagination-page">{page}</span>
            <span data-testid="pagination-page-size">{pageSize}</span>
            <span data-testid="pagination-total-pages">{totalPages}</span>
            <span data-testid="pagination-total-records">{totalRecords}</span>
            <button type="button" onClick={() => handlePageChange(2)}>
                go to page 2
            </button>
        </div>
    ),
}));

vi.mock("@/utils/paidbible_utils", () => ({
    toChangedField: vi.fn((from?: string | null, to?: string | null) => ({
        changed: from !== to,
        from,
        to,
    })),
    formatMoneyINR: vi.fn((value?: string | number | null) =>
        value === null || value === undefined ? null : `₹${value}`,
    ),
    formatLastUpdate: vi.fn((value?: string) => `formatted-${value}`),
    formatPriceValid: vi.fn((value?: string | null) => value ?? "-"),
}));

vi.mock("clsx", () => {
    const clsxMock = (...classes: Array<any>) =>
        classes.flat(Infinity).filter(Boolean).join(" ");

    return {
        default: clsxMock,
        clsx: clsxMock,
    };
});

const mockRows = [
    {
        last_update: "2024-01-01",
        bg_category: "Foods",
        brand: "Brand A",
        basepack: "Basepack A",
        old_cbu: "OLD-CBU-001",
        new_cbu: "NEW-CBU-001",
        grammage_old: 100,
        grammage_new: 120,
        mrp: 50,
        old_case_cfg: "12 PCS",
        new_case_cfg: "24 PCS",
        old_ean: "1111111111111",
        new_ean: "2222222222222",
        artwork: "Artwork A",
        clusters: ["East", "West"],
        channels: ["GT", "MT"],
        network_status: "Active",
        price_valid: "2025-12-31",
    },
    {
        last_update: "2024-02-01",
        bg_category: "Beauty",
        brand: "Brand B",
        basepack: "Basepack B",
        old_cbu: null,
        new_cbu: "NEW-CBU-002",
        grammage_old: null,
        grammage_new: 200,
        mrp: 99,
        old_case_cfg: "6 PCS",
        new_case_cfg: "12 PCS",
        old_ean: "3333333333333",
        new_ean: "4444444444444",
        artwork: "",
        clusters: ["North"],
        channels: ["Ecom"],
        network_status: "Pending",
        price_valid: "9999-12-31",
    },
];

const renderComponent = (
    props: Partial<React.ComponentProps<typeof RelaunchTable>> = {},
) => {
    return render(
        <RelaunchTable
            tableData={mockRows as any}
            isLoading={false}
            page={1}
            setPage={vi.fn()}
            pageSize={10}
            total={20}
            {...props}
        />,
    );
};

describe("RelaunchTable", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders all table headers", () => {
        renderComponent();

        const headers = [
            "Last Update",
            "BG / Category",
            "Brand",
            "Basepack",
            "Old CBU",
            "New CBU",
            "Grammage",
            "MRP",
            "Case Cfg",
            "EAN",
            "Artwork",
            "Geography (Clusters)",
            "Channels",
            "Network Status",
            "Price Valid Till",
        ];

        headers.forEach((header) => {
            expect(
                screen.getByRole("columnheader", { name: header }),
            ).toBeInTheDocument();
        });
    });

    it("shows skeleton cells when loading", () => {
        renderComponent({
            tableData: [],
            isLoading: true,
            total: 0,
        });

        expect(screen.getAllByTestId("skeleton")).toHaveLength(15);
        expect(screen.queryByText(/no data found/i)).not.toBeInTheDocument();
    });

    it("shows empty state when tableData is empty and not loading", () => {
        renderComponent({
            tableData: [],
            isLoading: false,
            total: 0,
        });

        expect(screen.getByText(/no data found/i)).toBeInTheDocument();
        expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    });

    it("sorts rows by last_update descending", () => {
        renderComponent();

        const rows = screen.getAllByTestId(/relaunch-row-/);

        expect(within(rows[0]).getByText("NEW-CBU-002")).toBeInTheDocument();
        expect(within(rows[1]).getByText("NEW-CBU-001")).toBeInTheDocument();
    });

    it("renders mapped and formatted values for the latest row", () => {
        renderComponent();

        const rows = screen.getAllByTestId(/relaunch-row-/);
        const firstRow = rows[0];

        expect(
            within(firstRow).getByText("formatted-2024-02-01"),
        ).toBeInTheDocument();

        expect(within(firstRow).getByText("Beauty")).toBeInTheDocument();
        expect(within(firstRow).getByText("Brand B")).toBeInTheDocument();
        expect(within(firstRow).getByText("Basepack B")).toBeInTheDocument();

        expect(within(firstRow).getByText("—")).toBeInTheDocument();
        expect(within(firstRow).getByText("NEW-CBU-002")).toBeInTheDocument();

        expect(within(firstRow).getByText("->200g")).toBeInTheDocument();
        expect(within(firstRow).getByText("->₹99")).toBeInTheDocument();
        expect(within(firstRow).getByText("6 PCS->12 PCS")).toBeInTheDocument();
        expect(
            within(firstRow).getByText("3333333333333->4444444444444"),
        ).toBeInTheDocument();

        expect(within(firstRow).getByText("North")).toBeInTheDocument();
        expect(within(firstRow).getByText("Ecom")).toBeInTheDocument();
        expect(within(firstRow).getByText("Pending")).toBeInTheDocument();
        expect(within(firstRow).getByText("9999-12-31")).toBeInTheDocument();
    });

    it("renders changed cells for grammage, mrp, case config, ean and artwork", () => {
        renderComponent();

        const rows = screen.getAllByTestId(/relaunch-row-/);
        const secondRow = rows[1];

        expect(within(secondRow).getByText("100g->120g")).toBeInTheDocument();
        expect(within(secondRow).getByText("->₹50")).toBeInTheDocument();
        expect(within(secondRow).getByText("12 PCS->24 PCS")).toBeInTheDocument();
        expect(
            within(secondRow).getByText("1111111111111->2222222222222"),
        ).toBeInTheDocument();
        expect(within(secondRow).getByText("->Artwork A")).toBeInTheDocument();
    });

    
    it("passes delta and mono flags to ChangeCell where expected", () => {
        renderComponent();

        const changeCells = screen.getAllByTestId("change-cell");

        expect(changeCells.length).toBeGreaterThanOrEqual(10);

        const deltaCells = changeCells.filter(
            (cell) => cell.dataset.delta === "true",
        );

        const monoCells = changeCells.filter(
            (cell) => cell.dataset.mono === "true",
        );

        expect(deltaCells.length).toBeGreaterThanOrEqual(4);
        expect(monoCells.length).toBeGreaterThanOrEqual(2);
    });


    it("renders pagination when tableData has rows", () => {
        renderComponent({
            total: 25,
        });

        expect(screen.getByTestId("pagination")).toBeInTheDocument();
        expect(screen.getByTestId("pagination-page")).toHaveTextContent("1");
        expect(screen.getByTestId("pagination-page-size")).toHaveTextContent("10");
        expect(screen.getByTestId("pagination-total-pages")).toHaveTextContent("3");
        expect(screen.getByTestId("pagination-total-records")).toHaveTextContent("25");
    });

    it("calls setPage when pagination requests page change", () => {
        const setPage = vi.fn();

        renderComponent({
            setPage,
            total: 25,
        });

        fireEvent.click(screen.getByRole("button", { name: /go to page 2/i }));

        expect(setPage).toHaveBeenCalledTimes(1);
        expect(setPage).toHaveBeenCalledWith(2);
    });
});