import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import Overview from "../index";

const mocks = vi.hoisted(() => ({
    useOverview: vi.fn(),
    setQueryData: vi.fn(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@tanstack/react-query")>();

    return {
        ...actual,
        useQuery: vi.fn(),
        useMutation: vi.fn(),
        useQueryClient: () => ({
            setQueryData: mocks.setQueryData,
        }),
    };
});

vi.mock("@/controllers/useDebounce", () => ({
    default: (value: unknown) => value,
}));

vi.mock("@/controllers/useOverview", () => ({
    default: mocks.useOverview,
}));

vi.mock("lucide-react", () => ({
    X: () => <span data-testid="icon-x" />,
    FileText: () => <span data-testid="icon-file-text" />,
    Zap: () => <span data-testid="icon-zap" />,
    Activity: () => <span data-testid="icon-activity" />,
    Search: () => <span data-testid="icon-search" />,
    Filter: () => <span data-testid="icon-filter" />,
    Download: () => <span data-testid="icon-download" />,
    Ticket: () => <span data-testid="icon-ticket" />,
    Info: () => <span data-testid="icon-info" />,
    Package: () => <span data-testid="icon-package" />,
    Ruler: () => <span data-testid="icon-ruler" />,
    MapPin: () => <span data-testid="icon-map-pin" />,
    Boxes: () => <span data-testid="icon-boxes" />,
    Tag: () => <span data-testid="icon-tag" />,
    Network: () => <span data-testid="icon-network" />,
    BookOpen: () => <span data-testid="icon-book-open" />,
    Settings: () => <span data-testid="icon-settings" />,
    Bell: () => <span data-testid="icon-bell" />,
    Layers: () => <span data-testid="icon-layers" />,
    Mail: () => <span data-testid="icon-mail" />,
    UserCheck: () => <span data-testid="icon-user-check" />,
}));

vi.mock("clsx", () => ({
    default: (...args: unknown[]) => args.filter(Boolean).join(" "),
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    CardContent: ({ children, ...props }: any) => (
        <div {...props}>{children}</div>
    ),
}));

vi.mock("@/components/ui/input", () => ({
    Input: ({ className, ...props }: any) => (
        <input className={className} {...props} />
    ),
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...props }: any) => (
        <button type="button" {...props}>
            {children}
        </button>
    ),
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children, value }: any) => (
        <div data-value={value}>{children}</div>
    ),
    SelectTrigger: ({ children, ...props }: any) => (
        <button type="button" {...props}>
            {children}
        </button>
    ),
    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,
}));

vi.mock("@/components/ui/multi-select", () => ({
    MultiSelect: ({
        name,
        label,
        options,
        value = [],
        onValueChange,
    }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>

            <select
                id={name}
                data-testid={`multiselect-${name}`}
                value=""
                onChange={(event) => onValueChange([...value, event.target.value])}
            >
                <option value="">Select</option>

                {options.map((option: any) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            <div data-testid={`multiselect-${name}-value`}>
                {Array.isArray(value) ? value.join(",") : ""}
            </div>
        </div>
    ),
}));

vi.mock("@/utils/multiSelect_utils", () => ({
    multiSelectptionsMapper: (
        items: any[],
        valueKey: string,
        labelKey: string
    ) =>
        items.map((item) => ({
            value: item[valueKey],
            label: item[labelKey],
        })),
}));

vi.mock("@/components/PaidBibleContextHeader", () => ({
    default: ({ mocInfo }: { mocInfo: string }) => (
        <div data-testid="paid-bible-header">MOC: {mocInfo}</div>
    ),
}));

vi.mock("@/constants/overview", () => ({
    pageState: {
        savedFilters: {
            statuses: [],
            channels: [],
            material: "",
            clusters: [],
            mstn: "",
            business_groups: [],
        },
        savedPage: 1,
        savedShowFilters: false,
        savedExpandedId: null,
        savedCbuExpandedId: null,
    },

    kpiCards: [
        {
            title: "Total Active",
            key: "totalActive",
            backgroundClass: "bg-blue-500",
        },
        {
            title: "Total Draft",
            key: "totalDraft",
            backgroundClass: "bg-yellow-500",
        },
        {
            title: "Total Inactive",
            key: "totalInactive",
            backgroundClass: "bg-gray-500",
        },
    ],

    shadcnCards: [
        {
            title: "Price Inactive",
            key: "priceInactive",
            border: "border-red-500",
            badge: "bg-red-100",
            rule: "Price inactive rule",
            stakeholder: "Pricing Team",
        },
        {
            title: "SLOB Risk",
            key: "slobRisk",
            border: "border-orange-500",
            badge: "bg-orange-100",
            rule: "SLOB risk rule",
            stakeholder: "Supply Team",
        },
        {
            title: "MSTN Clearance Pending",
            key: "mstnClearancePending",
            border: "border-blue-500",
            badge: "bg-blue-100",
            rule: "MSTN rule",
            stakeholder: "MSTN Team",
        },
    ],

    overviewFilters: [
        {
            type: "input",
            key: "material",
            label: "Material",
            placeholder: "Search material",
            width: "w-48",
        },
        {
            type: "multiselect",
            key: "statuses",
            label: "Status",
            placeholder: "Select status",
            width: "w-48",
        },
        {
            type: "multiselect",
            key: "channels",
            label: "Channel",
            placeholder: "Select channel",
            width: "w-48",
        },
        {
            type: "multiselect",
            key: "clusters",
            label: "Cluster",
            placeholder: "Select cluster",
            width: "w-48",
        },
        {
            type: "multiselect",
            key: "business_groups",
            label: "Business Group",
            placeholder: "Select business group",
            width: "w-48",
        },
        {
            type: "select",
            key: "mstn",
            label: "MSTN",
            placeholder: "Select MSTN",
            width: "w-48",
        },
        {
            label: "Format",
            type: "multiselect",
            key: "format",
            width: "w-50",
            placeholder: "All Formats",
        },
        {
            label: "Sales Category",
            type: "multiselect",
            key: "sales_categories",
            width: "w-50",
            placeholder: "All Sales Categories",
        },
        {
            label: "Small C",
            type: "multiselect",
            key: "small_c",
            width: "w-50",
            placeholder: "All Small Cs",
        },
        {
            label: "Customer",
            type: "multiselect",
            key: "customer_chain",
            width: "w-45",
            placeholder: "All Small Customer",
        },
    ],
}));

vi.mock("../price-inactive-popup", () => ({
    default: ({ open, total, items }: any) =>
        open ? (
            <dialog
                open
                data-testid="price-inactive-popup"
                aria-label="Price inactive popup"
            >
                Price Inactive Popup - total {total} - items {items.length}
            </dialog>
        ) : null,
}));

vi.mock("../slob-risk-popup", () => ({
    default: ({ open, total, items }: any) =>
        open ? (
            <dialog open data-testid="slob-risk-popup" aria-label="slob-risk-popup">
                SLOB Risk Popup - total {total} - items {items.length}
            </dialog>
        ) : null,
}));

vi.mock("../mstn-clearance-pending-popup", () => ({
    default: ({ open, total, items }: any) =>
        open ? (
            <dialog open data-testid="mstn-popup" aria-label="mstn-popup">
                MSTN Popup - total {total} - items {items.length}
            </dialog>
        ) : null,
}));

vi.mock("../basepack-data-exporter", () => ({
    default: ({ open, basepacks }: any) =>
        open ? (
            <dialog
                open
                data-testid="basepack-exporter"
                aria-label="basepack-exporter"
            >
                Exporter opened - {basepacks.length} rows
            </dialog>
        ) : null,
}));

vi.mock("../activation-check-dialog", () => ({
    default: ({ bpId, onOpenChange }: any) => (
        <dialog
            open
            data-testid="activation-check-dialog"
            aria-label="activation-check-dialog"
        >
            Activation check for {bpId}

            <button type="button" onClick={onOpenChange}>
                Close activation dialog
            </button>
        </dialog>
    ),
}));

vi.mock("../basepack-table", () => ({
    default: React.forwardRef(
        (
            {
                page,
                gridData,
                metaData,
                isLoading,
                handlePageChange,
                onBasepackStatusChange,
            }: any,
            ref: any
        ) => {
            React.useImperativeHandle(ref, () => ({
                resetExpand: vi.fn(),
            }));

            return (
                <div data-testid="basepack-table">
                    <div>page: {page}</div>
                    <div>rows: {gridData.length}</div>
                    <div>loading: {String(isLoading)}</div>
                    <div>total_pages: {metaData?.total_pages}</div>

                    {gridData.map((row: any) => (
                        <div key={row.id} data-testid={`row-${row.id}`}>
                            {row.basepack_code} - {row.basepack_status} - {row.small_c} -{" "}
                            {row.brand}
                        </div>
                    ))}

                    <button type="button" onClick={() => handlePageChange(2)}>
                        Go page 2
                    </button>

                    <button
                        type="button"
                        onClick={() => onBasepackStatusChange("BP1", "Active")}
                    >
                        Make BP1 Active
                    </button>

                    <button
                        type="button"
                        onClick={() => onBasepackStatusChange("BP1", "Inactive")}
                    >
                        Make BP1 Inactive
                    </button>
                </div>
            );
        }
    ),
}));

const getOverviewMockData = () => ({
    combineFilters: {
        statuses: [{ status_name: "Draft" }, { status_name: "Active" }],
        channels: [{ channel_code: "GT" }, { channel_code: "MT" }],
        clusters: [{ cluster_name: "East" }, { cluster_name: "West" }],
        business_groups: [
            {
                name: "BG1",
                short_description: "Business Group 1",
            },
        ],
    },

    basepackStatus: {
        currentMoc: "MOC-2026-06",
        totalActive: 12,
        totalDraft: 4,
        totalInactive: 2,
    },

    basepacks: [
        {
            basepack_code: "BP1",
            basepack_status: "Draft",
            cbus: true,
            cbu_data: [
                {
                    small_c: "Small C 1",
                    brand: "Brand 1",
                },
            ],
        },
        {
            basepack_code: "BP2",
            basepack_status: "Active",
            cbus: true,
            cbu_data: [
                {
                    small_c: "Small C 2",
                    brand: "Brand 2",
                },
            ],
        },
    ],

    allBasepack: [
        {
            basepack_code: "BP1",
            basepack_status: "Draft",
            cbus: true,
            cbu_data: [
                {
                    small_c: "Small C 1",
                    brand: "Brand 1",
                },
            ],
        },
        {
            basepack_code: "BP2",
            basepack_status: "Active",
            cbus: true,
            cbu_data: [
                {
                    small_c: "Small C 2",
                    brand: "Brand 2",
                },
            ],
        },
    ],

    meta: {
        page: 1,
        total_pages: 5,
    },

    isLoading: false,

    triggerImprovements: {
        priceInactive: {
            total: 2,
            page_size: 10,
            items: [{ id: 1 }, { id: 2 }],
        },
        slobRisk: {
            total: 0,
            page_size: 10,
            items: [],
        },
        mstnClearancePending: {
            total: 1,
            page_size: 10,
            items: [{ id: 3 }],
        },
    },
});

describe("Overview", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        sessionStorage.clear();

        mocks.useOverview.mockReturnValue(getOverviewMockData());
    });

    it("renders KPI cards, header and basepack table", () => {
        render(<Overview />);

        expect(screen.getByTestId("paid-bible-header")).toHaveTextContent(
            "MOC-2026-06"
        );

        expect(screen.getByText("Total Active")).toBeInTheDocument();
        expect(screen.getByText("Total Draft")).toBeInTheDocument();
        expect(screen.getByText("Total Inactive")).toBeInTheDocument();

        expect(screen.getByText("12")).toBeInTheDocument();
        expect(screen.getByText("4")).toBeInTheDocument();
        expect(screen.getByText("2")).toBeInTheDocument();

        expect(screen.getByText("Triggers for Improvement")).toBeInTheDocument();

        expect(screen.getByTestId("basepack-table")).toBeInTheDocument();
        expect(screen.getByText("rows: 2")).toBeInTheDocument();

        expect(screen.getByTestId("row-BP1")).toHaveTextContent("BP1");
        expect(screen.getByTestId("row-BP1")).toHaveTextContent("Small C 1");
        expect(screen.getByTestId("row-BP1")).toHaveTextContent("Brand 1");
    });

    it("updates and clears basepack search input", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        const searchInput = screen.getByTestId("input-bp-search");

        await user.type(searchInput, "BP1");

        expect(searchInput).toHaveValue("BP1");

        await user.click(screen.getByLabelText("Clear search"));

        expect(searchInput).toHaveValue("");
    });

    it("opens filters, applies filters and clears all filters", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByTestId("button-toggle-filters"));

        expect(screen.getByLabelText("Material")).toBeInTheDocument();
        expect(screen.getByTestId("multiselect-statuses")).toBeInTheDocument();

        await user.type(screen.getByLabelText("Material"), "MAT-001");
        await user.selectOptions(screen.getByTestId("multiselect-statuses"), "Draft");

        expect(screen.getByLabelText("Material")).toHaveValue("MAT-001");
        expect(screen.getByTestId("multiselect-statuses-value")).toHaveTextContent(
            "Draft"
        );

        expect(screen.getByTestId("button-clear-filters")).toBeInTheDocument();

        await user.click(screen.getByTestId("button-clear-filters"));

        expect(screen.getByLabelText("Material")).toHaveValue("");
        expect(screen.queryByTestId("button-clear-filters")).not.toBeInTheDocument();
    });

    it("opens trigger improvement popup when card has items", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByText("Price Inactive"));

        expect(screen.getByTestId("price-inactive-popup")).toBeInTheDocument();
        expect(screen.getByTestId("price-inactive-popup")).toHaveTextContent(
            "total 2"
        );
    });

    it("does not open trigger improvement popup when total is zero", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByText("SLOB Risk"));

        expect(screen.queryByTestId("slob-risk-popup")).not.toBeInTheDocument();
    });

    it("opens MSTN clearance pending popup when card has items", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByText("MSTN Clearance Pending"));

        expect(screen.getByTestId("mstn-popup")).toBeInTheDocument();
        expect(screen.getByTestId("mstn-popup")).toHaveTextContent("total 1");
    });

    it("opens exporter dialog on export button click", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByTestId("button-export"));

        expect(screen.getByTestId("basepack-exporter")).toBeInTheDocument();
        expect(screen.getByTestId("basepack-exporter")).toHaveTextContent("2 rows");
    });

    it("changes page when table pagination callback is triggered", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        expect(screen.getByText("page: 1")).toBeInTheDocument();

        await user.click(screen.getByText("Go page 2"));

        expect(screen.getByText("page: 2")).toBeInTheDocument();
    });

    it("opens activation check dialog and updates query cache when status changes to Active", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByText("Make BP1 Active"));

        expect(screen.getByTestId("activation-check-dialog")).toBeInTheDocument();
        expect(screen.getByTestId("activation-check-dialog")).toHaveTextContent(
            "Activation check for BP1"
        );

        expect(mocks.setQueryData).toHaveBeenCalledTimes(1);

        const [queryKey, updater] = mocks.setQueryData.mock.calls[0];

        expect(queryKey[0]).toBe("basepacks");
        expect(queryKey[1]).toEqual(
            expect.objectContaining({
                page: 1,
                page_size: 20,
            })
        );

        const updatedData = updater({
            basepacks: [
                {
                    basepack_code: "BP1",
                    basepack_status: "Draft",
                },
                {
                    basepack_code: "BP2",
                    basepack_status: "Active",
                },
            ],
        });

        expect(updatedData.basepacks[0].basepack_status).toBe("Active");
        expect(updatedData.basepacks[1].basepack_status).toBe("Active");
    });

    it("updates query cache without opening activation dialog for non-active status", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.click(screen.getByText("Make BP1 Inactive"));

        expect(
            screen.queryByTestId("activation-check-dialog")
        ).not.toBeInTheDocument();

        expect(mocks.setQueryData).toHaveBeenCalledTimes(1);

        const updater = mocks.setQueryData.mock.calls[0][1];

        const updatedData = updater({
            basepacks: [
                {
                    basepack_code: "BP1",
                    basepack_status: "Draft",
                },
            ],
        });

        expect(updatedData.basepacks[0].basepack_status).toBe("Inactive");
    });

    it("restores filters, page and filter panel state from session storage", async () => {
        sessionStorage.setItem(
            "overviewState",
            JSON.stringify({
                savedFilters: {
                    statuses: ["Draft"],
                    channels: [],
                    material: "MAT-RESTORED",
                    clusters: [],
                    mstn: "",
                    business_groups: [],
                },
                savedPage: 3,
                savedShowFilters: true,
                savedExpandedId: null,
                savedCbuExpandedId: null,
            })
        );

        render(<Overview />);

        expect(await screen.findByText("page: 3")).toBeInTheDocument();

        expect(screen.getByLabelText("Material")).toHaveValue("MAT-RESTORED");

        expect(screen.getByTestId("multiselect-statuses-value")).toHaveTextContent(
            "Draft"
        );
    });

    it("passes searched and filtered params to useOverview", async () => {
        const user = userEvent.setup();

        render(<Overview />);

        await user.type(screen.getByTestId("input-bp-search"), "brand");

        await user.click(screen.getByTestId("button-toggle-filters"));

        await user.type(screen.getByLabelText("Material"), "CBU001");

        await user.selectOptions(screen.getByTestId("multiselect-statuses"), "Draft");

        expect(mocks.useOverview).toHaveBeenLastCalledWith(
            expect.objectContaining({
                params: expect.objectContaining({
                    page_size: 20,
                    page: 1,
                    search: "brand",
                    cbu_code: "CBU001",
                    basepack_status: ["Draft"],
                }),
            })
        );
    });
});