import { render, screen, fireEvent, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";

import NewLaunchTable from "../new-launch-table";

vi.mock("@/components/ui/button", () => ({
    Button: ({
        children,
        onClick,
        className,
        ...props
    }: React.PropsWithChildren<{
        onClick?: () => void;
        className?: string;
    }>) => (
        <button type="button" onClick={onClick} className={className} {...props}>
            {children}
        </button>
    ),
}));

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

vi.mock("@/utils/paidbible_utils", () => ({
    decodeHtml: vi.fn((value: string) => value.replaceAll("&amp;amp;", "&amp;")),
    formatGrammage: vi.fn((grammage?: string | number | null) =>
        grammage ? `${grammage}g` : null,
    ),
    formatMoneyINR: vi.fn((mrp?: string | number | null) =>
        mrp ? `₹${mrp}` : null,
    ),
    formatPriceValid: vi.fn((value?: string | null) => value ?? "-"),
    formatLastUpdate: vi.fn((value?: string) => `formatted-${value}`),
}));

vi.mock("@/components/Tooltips", () => ({
    TitleCell: ({ title }: { title: string }) => (
        <span data-testid="title-cell">{title}</span>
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

vi.mock("lucide-react", () => ({
    FileText: () => <svg data-testid="file-text-icon" />,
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
        bg_category: "Foods &amp; Refreshment",
        brand: "Brand A",
        basepack: "Basepack A",
        material_code: "MAT-001",
        description: "Product &amp; Description A",
        grammage: 100,
        mrp: 50,
        case_cfg: "24 PCS",
        ean: "1111111111111",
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
        material_code: "MAT-002",
        description: "Product B",
        grammage: 200,
        mrp: 99,
        case_cfg: "12 PCS",
        ean: "2222222222222",
        clusters: ["North"],
        channels: ["Ecom"],
        network_status: "Pending",
        price_valid: "9999-12-31",
    },
];

const renderComponent = (
    props: Partial<React.ComponentProps<typeof NewLaunchTable>> = {},
) => {
    return render(
        <NewLaunchTable
            tableData={mockRows as any}
            isLoading={false}
            page={1}
            setPage={vi.fn()}
            pageSize={10}
            total={20}
            viewFTRHandler={vi.fn()}
            {...props}
        />,
    );
};

describe("NewLaunchTable", () => {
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
            "Material Code",
            "Description",
            "Grammage",
            "MRP",
            "Case Config",
            "EAN",
            "Artwork / FTR",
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
        expect(screen.queryByText(/no basepacks found/i)).not.toBeInTheDocument();
    });

    it("shows empty state when tableData is empty and not loading", () => {
        renderComponent({
            tableData: [],
            isLoading: false,
            total: 0,
        });

        expect(
            screen.getByText(/no basepacks found — try adjusting your filters/i),
        ).toBeInTheDocument();

        expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    });

    it("sorts rows by last_update descending", () => {
        renderComponent();

        const rows = screen.getAllByTestId(/newlaunch-row-/);

        expect(within(rows[0]).getByText("MAT-002")).toBeInTheDocument();
        expect(within(rows[1]).getByText("MAT-001")).toBeInTheDocument();
    });

    it("renders formatted row values and nested cell components", () => {
        renderComponent();

        const rows = screen.getAllByTestId(/newlaunch-row-/);
        const firstRow = rows[0];

        expect(within(firstRow).getByText("formatted-2024-02-01")).toBeInTheDocument();
        expect(within(firstRow).getByText("Beauty")).toBeInTheDocument();
        expect(within(firstRow).getByText("Brand B")).toBeInTheDocument();
        expect(within(firstRow).getByText("Basepack B")).toBeInTheDocument();
        expect(within(firstRow).getByText("MAT-002")).toBeInTheDocument();
        expect(within(firstRow).getByText("Product B")).toBeInTheDocument();
        expect(within(firstRow).getByText("200g")).toBeInTheDocument();
        expect(within(firstRow).getByText("₹99")).toBeInTheDocument();
        expect(within(firstRow).getByText("12 PCS")).toBeInTheDocument();
        expect(within(firstRow).getByText("2222222222222")).toBeInTheDocument();
        expect(within(firstRow).getByRole("button", { name: /view ftr/i })).toBeInTheDocument();
        expect(within(firstRow).getByTestId("file-text-icon")).toBeInTheDocument();
        expect(within(firstRow).getByText("North")).toBeInTheDocument();
        expect(within(firstRow).getByText("Ecom")).toBeInTheDocument();
        expect(within(firstRow).getByText("Pending")).toBeInTheDocument();
        expect(within(firstRow).getByText("9999-12-31")).toBeInTheDocument();
    });

    it("renders fallback dash values when optional fields are missing", () => {
        const rowWithMissingValues = [
            {
                last_update: "2024-03-01",
                bg_category: "",
                brand: "Brand C",
                basepack: "Basepack C",
                material_code: "MAT-003",
                description: "",
                grammage: null,
                mrp: null,
                case_cfg: null,
                ean: null,
                clusters: null,
                channels: null,
                network_status: "Inactive",
                price_valid: null,
            },
        ];

        renderComponent({
            tableData: rowWithMissingValues as any,
            total: 1,
        });

        expect(screen.getByText("Brand C")).toBeInTheDocument();
        expect(screen.getByText("MAT-003")).toBeInTheDocument();
        expect(screen.getByText("Inactive")).toBeInTheDocument();

        expect(screen.getAllByText("—").length).toBeGreaterThanOrEqual(4);
        expect(screen.getByText("-")).toBeInTheDocument();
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