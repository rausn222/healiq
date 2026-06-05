import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, beforeEach, expect, vi } from "vitest";
import Network from "../Network";

vi.mock("@/components/network-table", () => ({
    NetworkTable: () => <div data-testid="network-table" />,
}));

vi.mock("@/components/stats-cards", () => ({
    StatsCards: () => <div data-testid="stats-cards" />,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual: any = await importOriginal();

    return {
        ...actual,
        Download: () => <span />,
        Filter: () => <span />,
        Search: () => <span />,
        Users: () => <span />,
        X: () => <span />,
    };
});
vi.mock("@/components/ui/select", () => ({
  Select: ({ children, onValueChange }: any) => (
    <div data-testid="select" onClick={() => onValueChange("2024")}>
      {children}
    </div>
  ),
  SelectTrigger: ({ children }: any) => <div>{children}</div>,
  SelectContent: ({ children }: any) => <div>{children}</div>,
  SelectItem: ({ children }: any) => <div>{children}</div>,
  SelectValue: () => <div />,
}));

const mockHook = {
    entries: [],
    stats: {},
    searchQuery: "",
    setSearchQuery: vi.fn(),
    page: 0,
    setPage: vi.fn(),
    bgFilter: "all",
    setBgFilter: vi.fn(),
    showFilters: false,
    setShowFilters: vi.fn(),
    statusFilter: "all",
    setStatusFilter: vi.fn(),
    bgData: { data: [{ name: "Foods", short_description: "foods" }] },
    assigneeFilter: "all",
    setAssigneeFilter: vi.fn(),
    monthFilter: "all",
    setMonthFilter: vi.fn(),
    yearFilter: "all",
    setYearFilter: vi.fn(),
    dashboardMeta: {},
    userData: {},
};

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => mockHook,
}));
vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

describe("Network Component", () => {
    const props = {
        isCurrentUserSuperUser: true,
        isCurrentUserNetworkPlanner: true,
        bulkActionMode: false,
        setBulkActionMode: vi.fn(),
        selectedEntries: new Set<string>(),
        setSelectedEntries: vi.fn(),
        toggleBulkMode: vi.fn(),
        setShowBulkAssignDialog: vi.fn(),
        setShowExportDialog: vi.fn(),
        bgFilterDisabledByBulk: false,
        assigneeFilterDisabledByBulk: false,
        setAssigneeFilterDisabledByBulk: vi.fn(),
        setBgFilterDisabledByBulk: vi.fn(),
        assigneeOptions: ["John", "Jane"],
        handleEdit: vi.fn(),
        toggleEntrySelection: vi.fn(),
        toggleSelectAll: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders stats and table", () => {
        render(<Network {...props} />);

        expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
        expect(screen.getByTestId("network-table")).toBeInTheDocument();
    });

    it("handles search input change", () => {
        render(<Network {...props} />);

        const input = screen.getByTestId("input-table-search");

        fireEvent.change(input, { target: { value: "abc" } });

        expect(mockHook.setSearchQuery).toHaveBeenCalledWith("abc");
        expect(mockHook.setPage).toHaveBeenCalledWith(0);
    });

    it("clears search when clear button clicked", () => {
        mockHook.searchQuery = "abc";

        render(<Network {...props} />);

        const clearBtn = screen.getByTestId("button-clear-search");

        fireEvent.click(clearBtn);

        expect(mockHook.setSearchQuery).toHaveBeenCalledWith("");
        expect(mockHook.setPage).toHaveBeenCalledWith(0);
    });

    it("toggles filters panel", () => {
        render(<Network {...props} />);

        const btn = screen.getByTestId("button-toggle-filters");

        fireEvent.click(btn);

        expect(mockHook.setShowFilters).toHaveBeenCalledWith(true);
    });

    it("renders filters when enabled", () => {
        mockHook.showFilters = true;

        render(<Network {...props} />);

        expect(screen.getByTestId("filters-panel")).toBeInTheDocument();
    });

    it("triggers bulk action toggle", () => {
        mockHook.bgFilter = "foods";

        render(<Network {...props} />);

        fireEvent.click(screen.getByTestId("button-bulk-action"));

        expect(props.toggleBulkMode).toHaveBeenCalled();
    });
    it("shows bulk action bar when items selected", () => {
        render(
            <Network
                {...props}
                bulkActionMode={true}
                selectedEntries={new Set(["1", "2"])}
            />
        );

        expect(screen.getByTestId("bulk-action-bar")).toBeInTheDocument();
    });

    it("opens bulk assign dialog", () => {
        render(
            <Network
                {...props}
                bulkActionMode={true}
                selectedEntries={new Set(["1"])}
            />
        );

        fireEvent.click(screen.getByTestId("button-bulk-assign"));

        expect(props.setShowBulkAssignDialog).toHaveBeenCalledWith(true);
    });

    it("opens export dialog", () => {
        render(<Network {...props} />);

        fireEvent.click(screen.getByTestId("button-export"));

        expect(props.setShowExportDialog).toHaveBeenCalledWith(true);
    });

    it("clears all filters", () => {
        mockHook.showFilters = true;
        mockHook.statusFilter = "active";

        render(<Network {...props} />);

        fireEvent.click(screen.getByTestId("button-clear-filters"));

        expect(mockHook.setStatusFilter).toHaveBeenCalledWith("all");
        expect(mockHook.setBgFilter).toHaveBeenCalledWith("all");
        expect(mockHook.setAssigneeFilter).toHaveBeenCalledWith("all");
        expect(mockHook.setMonthFilter).toHaveBeenCalledWith("all");
        expect(mockHook.setYearFilter).toHaveBeenCalledWith("all");

        expect(props.setSelectedEntries).toHaveBeenCalledWith(new Set());
    });
});