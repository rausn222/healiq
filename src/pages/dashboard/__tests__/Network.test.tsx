import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, beforeEach, expect, vi } from "vitest";
import Network from "../Network";

// ─── Static mocks ────────────────────────────────────────────────────────────

const mockNavigate = vi.fn();
vi.mock("wouter", () => ({
    useLocation: () => ["", mockNavigate],
}));

vi.mock("@/components/network-table", () => ({
    NetworkTable: ({ onEdit, bulkActionMode, onToggleEntrySelection, onToggleSelectAll }: any) => (
        <div data-testid="network-table">
            <button data-testid="trigger-edit" onClick={() => onEdit({ id: "entry-1" })} />
            <button data-testid="trigger-toggle-entry" onClick={() => onToggleEntrySelection("entry-1")} />
            <button data-testid="trigger-toggle-all" onClick={() => onToggleSelectAll()} />
            {bulkActionMode && <span data-testid="bulk-mode-active" />}
        </div>
    ),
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

vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

const { mockMultiSelect } = vi.hoisted(() => ({
    mockMultiSelect: vi.fn((props: any) => (
        <div
            data-testid={`multiselect-${props.name}`}
            data-searchable={props.isSearchable ? "true" : "false"}
        />
    )),
}));

vi.mock("@/components/ui/multi-select", () => ({
    MultiSelect: (props: any) => mockMultiSelect(props),
}));

// ─── Hook mock (mutable) ──────────────────────────────────────────────────────

const mockHook = {
    entries: [] as any[],
    stats: {},
    searchQuery: "",
    setSearchQuery: vi.fn(),
    page: 0,
    setPage: vi.fn(),
    bgFilter: [] as string[],
    setBgFilter: vi.fn(),
    networkTypeFilter: [] as string[],
    setNetworkTypeFilter: vi.fn(),
    networkTypeData: { data: [{ network_type_code: "REL-PC" }] },
    showFilters: false,
    setShowFilters: vi.fn(),
    statusFilter: [] as string[],
    setStatusFilter: vi.fn(),
    bgData: { data: [{ name: "Foods", short_description: "foods" }] },
    assigneeFilter: [] as string[],
    setAssigneeFilter: vi.fn(),
    monthFilter: [] as string[],
    setMonthFilter: vi.fn(),
    yearFilter: [] as string[],
    setYearFilter: vi.fn(),
    dashboardMeta: {},
    userData: {},
};

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => mockHook,
}));

// ─── Base props ───────────────────────────────────────────────────────────────

const baseProps = {
    isCurrentUserSuperUser: false,
    isCurrentUserNetworkPlanner: true,
    bulkActionMode: false,
    bgFilterValue: "food",
    currentUserName: "John",
    isBGLead: false,
    setBulkActionMode: vi.fn(),
    selectedEntries: new Set<string>(),
    setSelectedEntries: vi.fn(),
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
    networkTypeFilter: [] as string[],
    setNetworkTypeFilter: vi.fn(),
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function renderNetwork(propsOverride = {}, hookOverride = {}) {
    Object.assign(mockHook, hookOverride);
    return render(<Network {...baseProps} {...mockHook} {...propsOverride} />);
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("Network Component", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Reset mutable hook fields to defaults
        mockHook.searchQuery = "";
        mockHook.showFilters = false;
        mockHook.bgFilter = [];
        mockHook.statusFilter = [];
        mockHook.networkTypeFilter = [];
        mockHook.assigneeFilter = [];
        mockHook.monthFilter = [];
        mockHook.yearFilter = [];
        mockHook.entries = [];
    });

    // ── Basic rendering ──────────────────────────────────────────────────────

    it("renders stats and table", () => {
        renderNetwork();
        expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
        expect(screen.getByTestId("network-table")).toBeInTheDocument();
    });

    it("does not render bulk-action button for non-planner, non-superuser", () => {
        renderNetwork({ isCurrentUserSuperUser: false, isCurrentUserNetworkPlanner: false });
        expect(screen.queryByTestId("button-bulk-action")).not.toBeInTheDocument();
    });

    // ── Search ───────────────────────────────────────────────────────────────

    it("handles search input change", () => {
        renderNetwork();
        fireEvent.change(screen.getByTestId("input-table-search"), { target: { value: "abc" } });
        expect(mockHook.setSearchQuery).toHaveBeenCalledWith("abc");
        expect(mockHook.setPage).toHaveBeenCalledWith(0);
    });

    it("clears search when clear button clicked", () => {
        mockHook.searchQuery = "abc";
        renderNetwork();
        fireEvent.click(screen.getByTestId("button-clear-search"));
        expect(mockHook.setSearchQuery).toHaveBeenCalledWith("");
        expect(mockHook.setPage).toHaveBeenCalledWith(0);
    });

    it("does not render clear-search button when search is empty", () => {
        renderNetwork();
        expect(screen.queryByTestId("button-clear-search")).not.toBeInTheDocument();
    });

    // ── Filters panel ────────────────────────────────────────────────────────

    it("toggles filters panel on", () => {
        renderNetwork();
        fireEvent.click(screen.getByTestId("button-toggle-filters"));
        expect(mockHook.setShowFilters).toHaveBeenCalledWith(true);
    });

    it("toggles filters panel off when already showing", () => {
        mockHook.showFilters = true;
        renderNetwork();
        fireEvent.click(screen.getByTestId("button-toggle-filters"));
        expect(mockHook.setShowFilters).toHaveBeenCalledWith(false);
    });

    it("renders filters panel when showFilters is true", () => {
        mockHook.showFilters = true;
        renderNetwork();
        expect(screen.getByTestId("filters-panel")).toBeInTheDocument();
    });

    it("renders the assignee multiselect as searchable when filters are shown", () => {
        mockHook.showFilters = true;
        renderNetwork();

        expect(screen.getByTestId("multiselect-assignee")).toHaveAttribute("data-searchable", "true");
    });

    it("does not show clear-filters button when no filters are active", () => {
        mockHook.showFilters = true;
        renderNetwork();
        expect(screen.queryByTestId("button-clear-filters")).not.toBeInTheDocument();
    });

    it("shows clear-filters button when at least one filter is active", () => {
        mockHook.showFilters = true;
        mockHook.statusFilter = ["active"];
        renderNetwork();
        expect(screen.getByTestId("button-clear-filters")).toBeInTheDocument();
    });

    it("clears all filters and resets bulk state", () => {
        mockHook.showFilters = true;
        mockHook.statusFilter = ["active"];
        renderNetwork();
        fireEvent.click(screen.getByTestId("button-clear-filters"));

        expect(mockHook.setStatusFilter).toHaveBeenCalledWith([]);
        expect(mockHook.setBgFilter).toHaveBeenCalledWith([]);
        expect(mockHook.setNetworkTypeFilter).toHaveBeenCalledWith([]);
        expect(mockHook.setAssigneeFilter).toHaveBeenCalledWith([]);
        expect(mockHook.setMonthFilter).toHaveBeenCalledWith([]);
        expect(mockHook.setYearFilter).toHaveBeenCalledWith([]);
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(false);
        expect(baseProps.setSelectedEntries).toHaveBeenCalledWith(new Set());
        expect(baseProps.setBgFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setAssigneeFilterDisabledByBulk).toHaveBeenCalledWith(false);
    });

    // The export button is rendered by the dashboard wrapper, not the Network sub-component.

    // ── Bulk action bar ──────────────────────────────────────────────────────

    it("shows bulk action bar when items are selected in bulk mode", () => {
        renderNetwork({ bulkActionMode: true, selectedEntries: new Set(["1", "2"]) });
        expect(screen.getByTestId("bulk-action-bar")).toBeInTheDocument();
        expect(screen.getByText("2 items selected")).toBeInTheDocument();
    });

    it("shows singular label for one selected item", () => {
        renderNetwork({ bulkActionMode: true, selectedEntries: new Set(["1"]) });
        expect(screen.getByText("1 item selected")).toBeInTheDocument();
    });

    it("does not show bulk action bar when no items are selected", () => {
        renderNetwork({ bulkActionMode: true, selectedEntries: new Set() });
        expect(screen.queryByTestId("bulk-action-bar")).not.toBeInTheDocument();
    });

    it("opens bulk assign dialog when assign button is clicked", () => {
        renderNetwork({ bulkActionMode: true, selectedEntries: new Set(["1"]) });
        fireEvent.click(screen.getByTestId("button-bulk-assign"));
        expect(baseProps.setShowBulkAssignDialog).toHaveBeenCalledWith(true);
    });

    // ── toggleBulkMode — enabling ─────────────────────────────────────────────

    it("enabling bulk mode as SuperUser: does not disable either filter", () => {
        // SuperUser bulk button is disabled when bgFilter is empty, so seed it first
        mockHook.bgFilter = ["food"];
        renderNetwork({ isCurrentUserSuperUser: true, isCurrentUserNetworkPlanner: true });
        fireEvent.click(screen.getByTestId("button-bulk-action"));

        expect(mockHook.setShowFilters).toHaveBeenCalledWith(true);
        expect(baseProps.setBgFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setAssigneeFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(true);
    });

    it("enabling bulk mode as BGLead: sets & disables bgFilter, leaves assignee free", () => {
        renderNetwork({
            isCurrentUserSuperUser: false,
            isCurrentUserNetworkPlanner: true,
            isBGLead: true,
            bgFilterValue: "food",
        });
        fireEvent.click(screen.getByTestId("button-bulk-action"));

        expect(mockHook.setBgFilter).toHaveBeenCalledWith(["food"]);
        expect(baseProps.setBgFilterDisabledByBulk).toHaveBeenCalledWith(true);
        expect(baseProps.setAssigneeFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(true);
    });

    it("enabling bulk mode as regular NetworkPlanner: sets & disables both filters", () => {
        renderNetwork({
            isCurrentUserSuperUser: false,
            isCurrentUserNetworkPlanner: true,
            isBGLead: false,
            bgFilterValue: "food",
            currentUserName: "John",
        });
        fireEvent.click(screen.getByTestId("button-bulk-action"));

        expect(mockHook.setBgFilter).toHaveBeenCalledWith(["food"]);
        expect(mockHook.setAssigneeFilter).toHaveBeenCalledWith(["John"]);
        expect(baseProps.setBgFilterDisabledByBulk).toHaveBeenCalledWith(true);
        expect(baseProps.setAssigneeFilterDisabledByBulk).toHaveBeenCalledWith(true);
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(true);
    });

    // ── toggleBulkMode — disabling ────────────────────────────────────────────

    it("disabling bulk mode clears disabled states and resets selections", () => {
        renderNetwork({
            isCurrentUserNetworkPlanner: true,
            bulkActionMode: true,          // currently ON
            selectedEntries: new Set(["1"]),
        });
        fireEvent.click(screen.getByTestId("button-bulk-action"));

        expect(baseProps.setBgFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setAssigneeFilterDisabledByBulk).toHaveBeenCalledWith(false);
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(false);
        expect(baseProps.setSelectedEntries).toHaveBeenCalledWith(new Set());
    });

    // ── SuperUser bulk button disabled when no BG selected ───────────────────

    it("bulk button is disabled for SuperUser when bgFilter is empty", () => {
        mockHook.bgFilter = [];
        renderNetwork({ isCurrentUserSuperUser: true, isCurrentUserNetworkPlanner: true });
        const btn = screen.getByTestId("button-bulk-action");
        expect(btn).toBeDisabled();
    });

    it("bulk button is enabled for SuperUser when bgFilter has a value", () => {
        mockHook.bgFilter = ["food"];
        renderNetwork({ isCurrentUserSuperUser: true, isCurrentUserNetworkPlanner: true });
        const btn = screen.getByTestId("button-bulk-action");
        expect(btn).not.toBeDisabled();
    });

    // ── BG filter change while bulk mode is on ────────────────────────────────

    it("changing BG filter while bulk mode is on turns off bulk mode", () => {
        // Need showFilters=true AND an active filter so button-clear-filters renders
        mockHook.showFilters = true;
        mockHook.statusFilter = ["active"];
        renderNetwork({ bulkActionMode: true });

        fireEvent.click(screen.getByTestId("button-clear-filters"));
        expect(baseProps.setBulkActionMode).toHaveBeenCalledWith(false);
        expect(baseProps.setSelectedEntries).toHaveBeenCalledWith(new Set());
    });

    // ── handleEdit / navigation ───────────────────────────────────────────────

    it("navigates to edit page when onEdit is called from NetworkTable", () => {
        renderNetwork();
        fireEvent.click(screen.getByTestId("trigger-edit"));
        expect(mockNavigate).toHaveBeenCalledWith("/edit/entry-1");
    });

    // ── toggleEntrySelection ─────────────────────────────────────────────────

    it("adds an entry to selection when it is not already selected", () => {
        const setSelectedEntries = vi.fn();
        renderNetwork({ setSelectedEntries, selectedEntries: new Set<string>() });
        fireEvent.click(screen.getByTestId("trigger-toggle-entry"));

        const updater = setSelectedEntries.mock.calls[0][0];
        const result = updater(new Set<string>());
        expect(result.has("entry-1")).toBe(true);
    });

    it("removes an entry from selection when it is already selected", () => {
        const setSelectedEntries = vi.fn();
        renderNetwork({ setSelectedEntries, selectedEntries: new Set(["entry-1"]) });
        fireEvent.click(screen.getByTestId("trigger-toggle-entry"));

        const updater = setSelectedEntries.mock.calls[0][0];
        const result = updater(new Set(["entry-1"]));
        expect(result.has("entry-1")).toBe(false);
    });

    // ── toggleSelectAll ──────────────────────────────────────────────────────

    it("selects all current-page entries when none are selected", () => {
        mockHook.entries = [{ id: "a" }, { id: "b" }];
        const setSelectedEntries = vi.fn();
        // selectedEntries is empty → not all selected → should ADD a and b
        renderNetwork({ setSelectedEntries, selectedEntries: new Set<string>() });
        fireEvent.click(screen.getByTestId("trigger-toggle-all"));

        const result: Set<string> = setSelectedEntries.mock.calls[0][0];
        expect(result.has("a")).toBe(true);
        expect(result.has("b")).toBe(true);
    });

    it("deselects current-page entries when all are already selected, preserving others", () => {
        mockHook.entries = [{ id: "a" }, { id: "b" }];
        const setSelectedEntries = vi.fn();
        // All current-page entries are selected → should REMOVE a and b, keep c
        renderNetwork({ setSelectedEntries, selectedEntries: new Set(["a", "b", "c"]) });
        fireEvent.click(screen.getByTestId("trigger-toggle-all"));

        const result: Set<string> = setSelectedEntries.mock.calls[0][0];
        expect(result.has("a")).toBe(false);
        expect(result.has("b")).toBe(false);
        expect(result.has("c")).toBe(true);
    });

    it("selects current-page entries while preserving pre-existing other-page selections", () => {
        mockHook.entries = [{ id: "a" }, { id: "b" }];
        const setSelectedEntries = vi.fn();
        // Only "c" (other page) is selected; a and b are not → should ADD a and b, keep c
        renderNetwork({ setSelectedEntries, selectedEntries: new Set(["c"]) });
        fireEvent.click(screen.getByTestId("trigger-toggle-all"));

        const result: Set<string> = setSelectedEntries.mock.calls[0][0];
        expect(result.has("a")).toBe(true);
        expect(result.has("b")).toBe(true);
        expect(result.has("c")).toBe(true);
    });
});
