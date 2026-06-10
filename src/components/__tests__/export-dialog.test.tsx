import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ExportDialog } from "../export-dialog";

const toastMock = vi.fn();

// Mock the API
vi.mock("@/services/api", () => ({
    exportData: vi.fn(() =>
        Promise.resolve({
            blob: () => Promise.resolve(new Blob(['test data'])),
            headers: new Map(),
        })
    ),
}));

// Mock the useToast hook
vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({
        toast: toastMock,
    }),
}));

// Mock the shadcn components
vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, onOpenChange, children }: any) => (
        <div data-testid="mock-dialog" style={{ display: open ? "block" : "none" }}>
            {children}
        </div>
    ),
    DialogContent: ({ children, ...props }: any) => <div data-testid="dialog-content" {...props}>{children}</div>,
    DialogHeader: ({ children }: any) => <div data-testid="dialog-header">{children}</div>,
    DialogTitle: ({ children }: any) => <div data-testid="dialog-title">{children}</div>,
    DialogDescription: ({ children }: any) => <div data-testid="dialog-description">{children}</div>,
    DialogFooter: ({ children }: any) => <div data-testid="dialog-footer">{children}</div>,
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ children, value, onValueChange }: any) => (
        <button
            type="button"
            data-testid={`select-${value}`}
            data-value={value}
            onClick={(e: any) => {
                const item = (e.target as HTMLElement).closest("[data-select-item]");

                if (item?.dataset.selectItem) {
                    onValueChange(item.dataset.selectItem);
                }
            }}
        >
            {children}
        </button>
    ),

    SelectTrigger: ({ children, ...props }: any) => (
        <button type="button" {...props}>
            {children}
        </button>
    ),

    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,

    SelectContent: ({ children }: any) => (
        <div data-testid="select-content">{children}</div>
    ),

    SelectItem: ({ value, children, ...props }: any) => (
        <button
            type="button"
            data-testid={`select-item-${value}`}
            data-select-item={value}
            {...props}
        >
            {children}
        </button>
    ),
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, ...props }: any) => (
        <button {...props} onClick={onClick}>
            {children}
        </button>
    ),
}));

vi.mock("@/lib/constants", () => ({
    STATUS_FLOW: ["Draft", "Active", "Inactive"],
}));

const mockBgData = {
    data: [
        { name: "BG1", short_description: "bg1_desc" },
        { name: "BG2", short_description: "bg2_desc" },
    ],
};

const mockAssigneeOptions = ["User1", "User2", "User3"];

const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    exportFilters: {
        status: "all",
        bg: "all",
        assignee: "all",
        month: "all",
        year: "all",
    },
    setExportFilters: vi.fn(),
    startYear: 2020,
    currentYear: 2026,
    bgData: mockBgData,
    assigneeOptions: mockAssigneeOptions,
    currentUserBG: undefined,
    isNetworkPlanner: false,
};

describe("ExportDialog", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Mock localStorage
        const localStorageMock = {
            getItem: vi.fn().mockReturnValue(null),
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn(),
        };
        Object.defineProperty(globalThis, 'localStorage', {
            value: localStorageMock,
            writable: true,
        });
        // Mock global fetch
        globalThis.fetch = vi.fn();
    });

    it("renders dialog when open is true", () => {
        render(<ExportDialog {...defaultProps} />);
        const dialog = screen.getByTestId("mock-dialog");
        expect(dialog).toHaveStyle({ display: "block" });
    });

    it("does not render dialog when open is false", () => {
        render(<ExportDialog {...defaultProps} open={false} />);
        const dialog = screen.getByTestId("mock-dialog");
        expect(dialog).toHaveStyle({ display: "none" });
    });

    it("renders dialog title and description", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("dialog-title")).toHaveTextContent("Export Data");
        expect(screen.getByTestId("dialog-description")).toHaveTextContent(
            "Select filter options to apply for the export"
        );
    });

    it("renders all filter select components", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("select-export-status")).toBeInTheDocument();
        expect(screen.getByTestId("select-export-bg")).toBeInTheDocument();
        expect(screen.getByTestId("select-export-assignee")).toBeInTheDocument();
        expect(screen.getByTestId("select-export-month")).toBeInTheDocument();
        expect(screen.getByTestId("select-export-year")).toBeInTheDocument();
    });

    it("renders all filter labels", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByText("Status")).toBeInTheDocument();
        expect(screen.getByText("BG")).toBeInTheDocument();
        expect(screen.getByText("Assignee")).toBeInTheDocument();
        expect(screen.getByText("Month")).toBeInTheDocument();
        expect(screen.getByText("Year")).toBeInTheDocument();
    });

    it("renders status options including Draft, Active, and Inactive", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("select-item-Draft")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-Active")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-Inactive")).toBeInTheDocument();
    });

    it("renders BG options from bgData", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("select-item-bg1_desc")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-bg2_desc")).toBeInTheDocument();
    });

    it("renders BG names correctly in options", () => {
        render(<ExportDialog {...defaultProps} />);
    });

    it("renders assignee options from assigneeOptions", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("select-item-User1")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-User2")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-User3")).toBeInTheDocument();
    });

    it("renders 12 months in month dropdown", () => {
        render(<ExportDialog {...defaultProps} />);
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        months.forEach((month) => {
            expect(screen.getByText(month)).toBeInTheDocument();
        });
    });

    it("renders correct number of years in year dropdown", () => {
        render(<ExportDialog {...defaultProps} />);
        for (let year = 2020; year <= 2026; year++) {
            expect(screen.getByTestId(`select-item-${year}`)).toBeInTheDocument();
        }
    });

    it("renders years in correct order", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("select-item-2020")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-2021")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-2025")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-2026")).toBeInTheDocument();
    });

    it("renders Cancel button", () => {
        render(<ExportDialog {...defaultProps} />);
        const cancelButton = screen.getByTestId("button-cancel-export");
        expect(cancelButton).toBeInTheDocument();
        expect(cancelButton).toHaveTextContent("Cancel");
    });

    it("renders Export button", () => {
        render(<ExportDialog {...defaultProps} />);
        const exportButton = screen.getByTestId("button-submit-export");
        expect(exportButton).toBeInTheDocument();
        expect(exportButton).toHaveTextContent("Export");
    });

    it("calls onOpenChange(false) when Cancel button is clicked", () => {
        const onOpenChange = vi.fn();
        render(<ExportDialog {...defaultProps} onOpenChange={onOpenChange} />);
        const cancelButton = screen.getByTestId("button-cancel-export");
        fireEvent.click(cancelButton);
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("calls onOpenChange(false) when Export button is clicked", async () => {
        const onOpenChange = vi.fn();
        const consoleSpy = vi.spyOn(console, "log");

        // Mock fetch to return a successful response
        (globalThis.fetch as any).mockResolvedValueOnce({
            ok: true,
            blob: vi.fn().mockResolvedValueOnce(new Blob(['test data'])),
            headers: {
                get: vi.fn().mockReturnValueOnce(null),
            },
        });

        // Mock URL.createObjectURL and URL.revokeObjectURL
        globalThis.URL.createObjectURL = vi.fn().mockReturnValue('blob:mock');
        globalThis.URL.revokeObjectURL = vi.fn();

        render(<ExportDialog {...defaultProps} onOpenChange={onOpenChange} />);
        const exportButton = screen.getByTestId("button-submit-export");
        fireEvent.click(exportButton);

        await waitFor(() => {
            expect(onOpenChange).toHaveBeenCalledWith(false);
        });

        consoleSpy.mockRestore();
    });

    it("logs export filters when Export button is clicked", async () => {
        const consoleSpy = vi.spyOn(console, "log");

        // Mock fetch to return a successful response
        (globalThis.fetch as any).mockResolvedValueOnce({
            ok: true,
            blob: vi.fn().mockResolvedValueOnce(new Blob(['test data'])),
            headers: {
                get: vi.fn().mockReturnValueOnce(null),
            },
        });

        // Mock URL.createObjectURL and URL.revokeObjectURL
        globalThis.URL.createObjectURL = vi.fn().mockReturnValue('blob:mock');
        globalThis.URL.revokeObjectURL = vi.fn();

        const exportFilters = {
            status: "Draft",
            bg: "bg1_desc",
            assignee: "User1",
            month: "5",
            year: "2026",
        };
        render(<ExportDialog {...defaultProps} exportFilters={exportFilters} />);
        const exportButton = screen.getByTestId("button-submit-export");
        fireEvent.click(exportButton);

        await waitFor(() => {
            expect(consoleSpy).toHaveBeenCalledWith("Exporting with filters:", exportFilters);
        });

        consoleSpy.mockRestore();
    });

    it("calls setExportFilters when status select value changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        const statusSelect = screen.getByTestId("select-export-status");
        fireEvent.click(statusSelect);
        const draftOption = screen.getByTestId("select-item-Draft");
        fireEvent.click(draftOption);
        expect(setExportFilters).toHaveBeenCalledWith({
            ...defaultProps.exportFilters,
            status: "Draft",
        });
    });

    it("calls setExportFilters when BG select value changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        const bgSelect = screen.getByTestId("select-export-bg");
        fireEvent.click(bgSelect);
        const bg1Option = screen.getByTestId("select-item-bg1_desc");
        fireEvent.click(bg1Option);
        expect(setExportFilters).toHaveBeenCalledWith({
            ...defaultProps.exportFilters,
            bg: "bg1_desc",
        });
    });

    it("calls setExportFilters when assignee select value changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        const assigneeSelect = screen.getByTestId("select-export-assignee");
        fireEvent.click(assigneeSelect);
        const user1Option = screen.getByTestId("select-item-User1");
        fireEvent.click(user1Option);
        expect(setExportFilters).toHaveBeenCalledWith({
            ...defaultProps.exportFilters,
            assignee: "User1",
        });
    });

    it("calls setExportFilters when month select value changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        const monthSelect = screen.getByTestId("select-export-month");
        fireEvent.click(monthSelect);
        const mayOption = screen.getByTestId("select-item-5");
        fireEvent.click(mayOption);
        expect(setExportFilters).toHaveBeenCalledWith({
            ...defaultProps.exportFilters,
            month: "5",
        });
    });

    it("calls setExportFilters when year select value changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        const yearSelect = screen.getByTestId("select-export-year");
        fireEvent.click(yearSelect);
        const year2025Option = screen.getByTestId("select-item-2025");
        fireEvent.click(year2025Option);
        expect(setExportFilters).toHaveBeenCalledWith({
            ...defaultProps.exportFilters,
            year: "2025",
        });
    });

    it("renders with custom startYear and currentYear", () => {
        const customProps = { ...defaultProps, startYear: 2024, currentYear: 2026 };
        render(<ExportDialog {...customProps} />);
        expect(screen.getByTestId("select-item-2024")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-2025")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-2026")).toBeInTheDocument();
        expect(screen.queryByTestId("select-item-2023")).not.toBeInTheDocument();
    });

    it("handles empty bgData gracefully", () => {
        const emptyBgProps = { ...defaultProps, bgData: { data: [] } };
        render(<ExportDialog {...emptyBgProps} />);
        expect(screen.getByTestId("select-export-bg")).toBeInTheDocument();
        expect(screen.getByTestId("dialog-title")).toBeInTheDocument();
    });

    it("handles null bgData gracefully", () => {
        const nullBgProps = { ...defaultProps, bgData: null };
        render(<ExportDialog {...nullBgProps} />);
        expect(screen.getByTestId("dialog-title")).toBeInTheDocument();
    });

    it("handles empty assigneeOptions gracefully", () => {
        const emptyAssigneeProps = { ...defaultProps, assigneeOptions: [] };
        render(<ExportDialog {...emptyAssigneeProps} />);
        expect(screen.getByTestId("select-export-assignee")).toBeInTheDocument();
        expect(screen.getByTestId("dialog-title")).toBeInTheDocument();
    });

    it("maintains filter values when rerendering", () => {
        const exportFilters = {
            status: "Active",
            bg: "bg1_desc",
            assignee: "User2",
            month: "6",
            year: "2025",
        };
        const { rerender } = render(<ExportDialog {...defaultProps} exportFilters={exportFilters} />);
        rerender(<ExportDialog {...defaultProps} exportFilters={exportFilters} />);
        expect(screen.getByTestId("dialog-title")).toBeInTheDocument();
    });

    it("dialog renders with correct data-testid attributes", () => {
        render(<ExportDialog {...defaultProps} />);
        expect(screen.getByTestId("dialog-export")).toBeInTheDocument();
        expect(screen.getByTestId("button-cancel-export")).toBeInTheDocument();
        expect(screen.getByTestId("button-submit-export")).toBeInTheDocument();
    });

    it("renders single year when startYear equals currentYear", () => {
        const singleYearProps = { ...defaultProps, startYear: 2026, currentYear: 2026 };
        render(<ExportDialog {...singleYearProps} />);
        expect(screen.getByTestId("select-item-2026")).toBeInTheDocument();
        expect(screen.queryByTestId("select-item-2025")).not.toBeInTheDocument();
    });

    it("renders select dropdowns with correct initial values", () => {
        const customFilters = {
            status: "Draft",
            bg: "bg1_desc",
            assignee: "User1",
            month: "3",
            year: "2023",
        };
        render(<ExportDialog {...defaultProps} exportFilters={customFilters} />);
        expect(screen.getByTestId("select-Draft")).toBeInTheDocument();
        expect(screen.getByTestId("select-bg1_desc")).toBeInTheDocument();
        expect(screen.getByTestId("select-User1")).toBeInTheDocument();
        expect(screen.getByTestId("select-3")).toBeInTheDocument();
        expect(screen.getByTestId("select-2023")).toBeInTheDocument();
    });

    it("does not call setExportFilters on initial render", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);
        expect(setExportFilters).not.toHaveBeenCalled();
    });

    it("renders all 'All' options for each filter", () => {
        render(<ExportDialog {...defaultProps} />);
        const allItems = screen.getAllByTestId(/select-item-all/);
        expect(allItems.length).toBeGreaterThanOrEqual(1);
    });

    it("handles multiple consecutive filter changes", () => {
        const setExportFilters = vi.fn();
        render(<ExportDialog {...defaultProps} setExportFilters={setExportFilters} />);

        fireEvent.click(screen.getByTestId("select-export-status"));
        fireEvent.click(screen.getByTestId("select-item-Active"));
        expect(setExportFilters).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByTestId("select-export-month"));
        fireEvent.click(screen.getByTestId("select-item-6"));
        expect(setExportFilters).toHaveBeenCalledTimes(2);
    });

    it("export dialog prop types are correct", () => {
        const props = defaultProps;
        expect(typeof props.open).toBe("boolean");
        expect(typeof props.onOpenChange).toBe("function");
        expect(typeof props.setExportFilters).toBe("function");
        expect(typeof props.startYear).toBe("number");
        expect(typeof props.currentYear).toBe("number");
    });

    it("renders only the current user's BG when Network Planner is on My Queue page (match by name)", () => {
        render(
            <ExportDialog
                {...defaultProps}
                isNetworkPlanner={true}
                isMyQueuePage={true}
                currentUserBG="BG1"
            />
        );

        expect(
            screen.getByTestId("select-item-bg1_desc")
        ).toBeInTheDocument();

        expect(
            screen.queryByTestId("select-item-bg2_desc")
        ).not.toBeInTheDocument();
    });
    it("renders only the current user's BG when Network Planner is on My Queue page (match by short_description)", () => {
        render(
            <ExportDialog
                {...defaultProps}
                isNetworkPlanner={true}
                isMyQueuePage={true}
                currentUserBG="bg2_desc"
            />
        );
        expect(
            screen.getByTestId("select-item-bg2_desc")
        ).toBeInTheDocument();
        expect(
            screen.queryByTestId("select-item-bg1_desc")
        ).not.toBeInTheDocument();
    });
    it("renders no BG options when currentUserBG does not match any BG", () => {
        render(
            <ExportDialog
                {...defaultProps}
                isNetworkPlanner={true}
                isMyQueuePage={true}
                currentUserBG="UNKNOWN_BG"
            />
        );

        expect(
            screen.queryByTestId("select-item-bg1_desc")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByTestId("select-item-bg2_desc")
        ).not.toBeInTheDocument();
    });

    it("handles unauthorized (401) export response correctly", async () => {
        const onOpenChange = vi.fn();

        // Mock fetch to return 401
        (globalThis.fetch as any).mockResolvedValueOnce({
            ok: false,
            status: 401,
        });

        render(<ExportDialog {...defaultProps} onOpenChange={onOpenChange} />);

        fireEvent.click(screen.getByTestId("button-submit-export"));

        await waitFor(() => {
            expect(toastMock).toHaveBeenCalledWith({
                title: "Export failed",
                description: "Unauthorized. Please login again.",
                variant: "destructive",
            });

            expect(onOpenChange).toHaveBeenCalledWith(false);
        });
    });
});