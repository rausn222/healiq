import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Dashboard from "./dashboard";

// ===== MOCKS SETUP =====
vi.mock("wouter", () => ({
    useLocation: () => ["/dashboard", vi.fn()],
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/queryClient", () => ({
    apiRequest: vi.fn(),
    queryClient: { invalidateQueries: vi.fn() },
}));

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: vi.fn(() => ({
        entries: [
            { id: "1", cbuCode: "CBU001", materialDescription: "Material 1", networkStatus: "Draft", bg: "BG1", geography: ["APAC"], depot: ["SG"], channel: ["RETAIL"] },
            { id: "2", cbuCode: "CBU002", materialDescription: "Material 2", networkStatus: "Active", bg: "BG2", geography: ["EMEA"], depot: ["LON"], channel: ["ONLINE"] },
        ],
        page: 0,
        setPage: vi.fn(),
        loadingData: false,
        stats: { draft: 5, active: 10, pending: 3, completed: 20 },
        summary: { byStatus: { Draft: 5, Active: 10 }, byBG: { BG1: 8, BG2: 12 } },
        searchQuery: "",
        setSearchQuery: vi.fn(),
        statusFilter: "all",
        setStatusFilter: vi.fn(),
        bgFilter: "all",
        setBgFilter: vi.fn(),
        assigneeFilter: "all",
        setAssigneeFilter: vi.fn(),
        monthFilter: "all",
        setMonthFilter: vi.fn(),
        yearFilter: new Date().getFullYear(),
        setYearFilter: vi.fn(),
        showFilters: false,
        setShowFilters: vi.fn(),
        setCbuId: vi.fn(),
        cbuIdData: null,
        dashboardMeta: { total: 2 },
        userData: { data: { full_name: "Test User", email: "test@example.com", azure_oid: "user-123", business_groups: [{ bg: "BG1", bg_lead: true }] } },
        bgData: { data: [{ name: "BG1", short_description: "Business Group 1" }, { name: "BG2", short_description: "Business Group 2" }] },
    })),
}));

vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: vi.fn(() => ({
        userDataFinal: [
            { id: "u1", full_name: "John Doe", email: "john@example.com", azure_oid: "john-123", roles: [{ role_name: "Network Planner" }], business_groups: [{ bg: "BG1", bg_lead: false }] },
            { id: "u2", full_name: "Jane Smith", email: "jane@example.com", azure_oid: "jane-123", roles: [{ role_name: "Super User" }], business_groups: [{ bg: "BG2", bg_lead: true }] },
        ],
    })),
}));

vi.mock("@/components/unilever-header", () => ({
    UnileverHeader: () => <div data-testid="header">Header</div>,
}));

vi.mock("@/components/stats-cards", () => ({
    StatsCards: ({ stats }: any) => <div data-testid="stats-cards">Stats: {stats.draft} draft, {stats.active} active</div>,
}));

vi.mock("@/components/network-table", () => ({
    NetworkTable: ({ paged, onView, onEdit, onToggle, bulkActionMode, selectedEntries }: any) => (
        <div data-testid="network-table">
            {bulkActionMode && <input type="checkbox" data-testid="select-all-checkbox" onChange={() => onToggle?.()} checked={selectedEntries?.size === paged?.length} />}
            {paged?.map((entry: any) => (
                <div key={entry.id} data-testid={`entry-${entry.id}`}>
                    <button onClick={() => onView?.(entry)} data-testid={`view-${entry.id}`}>View</button>
                    <button onClick={() => onEdit?.(entry)} data-testid={`edit-${entry.id}`}>Edit</button>
                    {bulkActionMode && <input type="checkbox" data-testid={`checkbox-${entry.id}`} onChange={() => onToggle?.(entry.id)} checked={selectedEntries?.has(entry.id)} />}
                </div>
            ))}
        </div>
    ),
}));

vi.mock("@/components/entry-detail-dialog", () => ({
    EntryDetailDialog: ({ open, entry, onOpenChange }: any) =>
        open && (
            <div data-testid="entry-detail-dialog">
                <h2>{entry?.materialDescription}</h2>
                <button onClick={() => onOpenChange?.(false)} data-testid="close-dialog">Close</button>
            </div>
        ),
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, ...props }: any) => <button onClick={onClick} {...props}>{children}</button>,
}));

vi.mock("@/components/ui/input", () => ({
    Input: (props: any) => <input {...props} />,
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children }: any) => <div data-testid="select">{children}</div>,
    SelectTrigger: ({ children }: any) => <button>{children}</button>,
    SelectValue: (props: any) => <span>{props.placeholder}</span>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardHeader: ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/skeleton", () => ({
    Skeleton: (props: any) => <div data-testid="skeleton" {...props} />,
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, onOpenChange, children }: any) =>
        open ? (
            <button
                type="button"
                data-testid="dialog"
                onClick={() => onOpenChange?.(false)}
                style={{ all: "unset" }}
            >
                {children}
            </button>
        ) : null,

    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <h1>{children}</h1>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ value, onValueChange, children }: any) => (
        <div data-testid="tabs" data-value={value}>
            {children}
        </div>
    ),
    TabsList: ({ children }: any) => <div>{children}</div>,
    TabsTrigger: ({ children, value, ...props }: any) => <button data-tab={value} data-testid={`tab-${value}`} {...props}>{children}</button>,
    TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children }: any) => <span data-testid="badge">{children}</span>,
}));

vi.mock("lucide-react", () => ({
    Filter: () => <span>Filter</span>,
    Search: () => <span>Search</span>,
    X: () => <span>X</span>,
    BarChart3: () => <span>BarChart</span>,
    LayoutList: () => <span>List</span>,
    PieChart: () => <span>Pie</span>,
    LoaderCircle: () => <span>Loader</span>,
    Users: () => <span>Users</span>,
}));

// ===== TESTS =====
describe("Dashboard Component", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("Core Rendering", () => {
        it("renders header component", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("header")).toBeInTheDocument();
        });

        it("renders stats cards component", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
        });

        it("renders network table component", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("network-table")).toBeInTheDocument();
        });

        it("renders tabs component", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("tabs")).toBeInTheDocument();
        });
    });

    describe("Entry Rendering", () => {
        it("renders entry 1", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("entry-1")).toBeInTheDocument();
        });

        it("renders entry 2", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("entry-2")).toBeInTheDocument();
        });

        it("renders view button for entry 1", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("view-1")).toBeInTheDocument();
        });

        it("renders edit button for entry 1", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("edit-1")).toBeInTheDocument();
        });

        it("renders view button for entry 2", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("view-2")).toBeInTheDocument();
        });

        it("renders edit button for entry 2", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("edit-2")).toBeInTheDocument();
        });
    });

    describe("Stats Display", () => {
        it("shows correct draft number", () => {
            render(<Dashboard />);
            expect(screen.getByText(/5 draft/)).toBeInTheDocument();
        });

        it("shows correct active number", () => {
            render(<Dashboard />);
            expect(screen.getByText(/10 active/)).toBeInTheDocument();
        });
    });

    describe("Tab Elements", () => {
        it("renders tab summary trigger", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("tab-summary")).toBeInTheDocument();
        });

        it("renders tab entries trigger", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("tab-entries")).toBeInTheDocument();
        });
    });

    describe("Button Elements", () => {
        it("has multiple buttons", () => {
            render(<Dashboard />);
            const buttons = screen.getAllByRole("button");
            expect(buttons.length).toBeGreaterThan(0);
        });

        it("view buttons are button type", () => {
            render(<Dashboard />);
            const viewBtn1 = screen.getByTestId("view-1");
            expect(viewBtn1.tagName).toBe("BUTTON");
        });

        it("edit buttons are button type", () => {
            render(<Dashboard />);
            const editBtn1 = screen.getByTestId("edit-1");
            expect(editBtn1.tagName).toBe("BUTTON");
        });
    });

    describe("Component Structure", () => {
        it("renders without throwing", () => {
            expect(() => {
                render(<Dashboard />);
            }).not.toThrow();
        });

        it("all main components render", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("header")).toBeInTheDocument();
            expect(screen.getByTestId("stats-cards")).toBeInTheDocument();
            expect(screen.getByTestId("network-table")).toBeInTheDocument();
            expect(screen.getByTestId("tabs")).toBeInTheDocument();
        });
    });

    describe("Data Presence", () => {
        it("contains both entries", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("entry-1")).toBeInTheDocument();
            expect(screen.getByTestId("entry-2")).toBeInTheDocument();
        });

        it("entries in correct container", () => {
            render(<Dashboard />);
            const table = screen.getByTestId("network-table");
            const entry1 = screen.getByTestId("entry-1");
            const entry2 = screen.getByTestId("entry-2");
            expect(table.contains(entry1)).toBe(true);
            expect(table.contains(entry2)).toBe(true);
        });
    });

    describe("Entry Actions", () => {
        it("entry 1 has view button", () => {
            render(<Dashboard />);
            const entry1 = screen.getByTestId("entry-1");
            const viewBtn = screen.getByTestId("view-1");
            expect(entry1.contains(viewBtn)).toBe(true);
        });

        it("entry 1 has edit button", () => {
            render(<Dashboard />);
            const entry1 = screen.getByTestId("entry-1");
            const editBtn = screen.getByTestId("edit-1");
            expect(entry1.contains(editBtn)).toBe(true);
        });

        it("entry 2 has view button", () => {
            render(<Dashboard />);
            const entry2 = screen.getByTestId("entry-2");
            const viewBtn = screen.getByTestId("view-2");
            expect(entry2.contains(viewBtn)).toBe(true);
        });

        it("entry 2 has edit button", () => {
            render(<Dashboard />);
            const entry2 = screen.getByTestId("entry-2");
            const editBtn = screen.getByTestId("edit-2");
            expect(entry2.contains(editBtn)).toBe(true);
        });
    });

    describe("Visibility", () => {
        it("header is visible", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("header")).toBeVisible();
        });

        it("stats cards visible", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("stats-cards")).toBeVisible();
        });

        it("network table visible", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("network-table")).toBeVisible();
        });

        it("tabs visible", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("tabs")).toBeVisible();
        });
    });

    describe("Multiple Renders", () => {
        it("consistent first render", () => {
            const { rerender } = render(<Dashboard />);
            expect(screen.getByTestId("header")).toBeInTheDocument();
        });

        it("consistent across rerender", () => {
            const { rerender } = render(<Dashboard />);
            expect(screen.getByTestId("entry-1")).toBeInTheDocument();
            rerender(<Dashboard />);
            expect(screen.getByTestId("entry-1")).toBeInTheDocument();
        });

        it("stats consistent across rerenders", () => {
            const { rerender } = render(<Dashboard />);
            expect(screen.getByText(/5 draft/)).toBeInTheDocument();
            rerender(<Dashboard />);
            expect(screen.getByText(/5 draft/)).toBeInTheDocument();
        });
    });

    describe("DOM Structure", () => {
        it("entries are divs", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("entry-1").tagName).toBe("DIV");
            expect(screen.getByTestId("entry-2").tagName).toBe("DIV");
        });

        it("header is div", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("header").tagName).toBe("DIV");
        });

        it("tabs is div", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("tabs").tagName).toBe("DIV");
        });
    });

    describe("Tab Triggers", () => {
        it("summary tab exists", () => {
            render(<Dashboard />);
            const summaryTab = screen.getByTestId("tab-summary");
            expect(summaryTab).toBeInTheDocument();
        });

        it("entries tab exists", () => {
            render(<Dashboard />);
            const entriesTab = screen.getByTestId("tab-entries");
            expect(entriesTab).toBeInTheDocument();
        });

        it("summary tab is button", () => {
            render(<Dashboard />);
            const summaryTab = screen.getByTestId("tab-summary");
            expect((summaryTab as HTMLButtonElement).tagName).toBe("BUTTON");
        });

        it("entries tab is button", () => {
            render(<Dashboard />);
            const entriesTab = screen.getByTestId("tab-entries");
            expect((entriesTab as HTMLButtonElement).tagName).toBe("BUTTON");
        });
    });

    describe("Stats Content", () => {
        it("stats have draft text", () => {
            render(<Dashboard />);
            const stats = screen.getByTestId("stats-cards");
            expect(stats.textContent).toContain("draft");
        });

        it("stats have active text", () => {
            render(<Dashboard />);
            const stats = screen.getByTestId("stats-cards");
            expect(stats.textContent).toContain("active");
        });
    });

    describe("Table Content", () => {
        it("table contains entry divs", () => {
            render(<Dashboard />);
            const table = screen.getByTestId("network-table");
            expect(table.querySelector("[data-testid='entry-1']")).toBeInTheDocument();
            expect(table.querySelector("[data-testid='entry-2']")).toBeInTheDocument();
        });
    });

    describe("Integration", () => {
        it("all components present together", () => {
            render(<Dashboard />);
            const header = screen.getByTestId("header");
            const stats = screen.getByTestId("stats-cards");
            const table = screen.getByTestId("network-table");
            const tabs = screen.getByTestId("tabs");
            expect(header).toBeInTheDocument();
            expect(stats).toBeInTheDocument();
            expect(table).toBeInTheDocument();
            expect(tabs).toBeInTheDocument();
        });

        it("entries and buttons together", () => {
            render(<Dashboard />);
            expect(screen.getByTestId("entry-1")).toBeInTheDocument();
            expect(screen.getByTestId("view-1")).toBeInTheDocument();
            expect(screen.getByTestId("edit-1")).toBeInTheDocument();
            expect(screen.getByTestId("entry-2")).toBeInTheDocument();
            expect(screen.getByTestId("view-2")).toBeInTheDocument();
            expect(screen.getByTestId("edit-2")).toBeInTheDocument();
        });
    });
});
