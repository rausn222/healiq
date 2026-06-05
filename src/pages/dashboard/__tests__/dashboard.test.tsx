import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mockSetPage = vi.fn();
const mockSetSearchQuery = vi.fn();
const mockSetStatusFilter = vi.fn();
const mockSetBgFilter = vi.fn();
const mockSetAssigneeFilter = vi.fn();
const mockSetMonthFilter = vi.fn();
const mockSetYearFilter = vi.fn();
const mockSetShowFilters = vi.fn();
const mockToast = vi.fn();

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children }: any) => <div>{children}</div>,
    TabsList: ({ children }: any) => <div>{children}</div>,
    TabsTrigger: ({ value, children }: any) => (
        <button data-testid={`tab-${value}`}>{children}</button>
    ),
    TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children, open }: any) =>
        open ? <div data-testid="dialog-bulk-assign">{children}</div> : null,

    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <div>{children}</div>,
    DialogDescription: ({ children }: any) => <div>{children}</div>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/select", () => ({
    Select: ({ onValueChange, children }: any) => (
        <div>
            <button
                data-testid="select-assignee"
                onClick={() => onValueChange("Jane")}
            >
                select
            </button>
            {children}
        </div>
    ),
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children }: any) => <div>{children}</div>,
    SelectValue: () => <div />,
}));


vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: mockToast }),
}));

const mockApi = vi.fn();
const mockInvalidate = vi.fn();

vi.mock("@/lib/queryClient", () => {
    const mockApi = vi.fn();
    const mockInvalidate = vi.fn();

    return {
        apiRequest: mockApi,
        queryClient: {
            invalidateQueries: mockInvalidate,
        },
    };
});
vi.mock("lucide-react", async (importOriginal) => {
    const actual: any = await importOriginal();
    return {
        ...actual,
        LoaderCircle: () => <div data-testid="loader" />,
    };
});
vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <>{children}</>,
    TooltipTrigger: ({ children }: any) => <>{children}</>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));
vi.mock("@/components/export-dialog", () => ({
    ExportDialog: () => null,
}));

vi.mock("@/components/network-table", () => ({
    NetworkTable: ({ paged, onToggleEntrySelection }: any) => (
        <div data-testid="network-table">
            {paged.map((e: any) => (
                <button
                    key={e.id}
                    data-testid={`checkbox-${e.id}`}
                    onClick={() => onToggleEntrySelection?.(e.id)}
                />
            ))}
        </div>
    ),
}));
vi.mock("@/components/stats-cards", () => ({
    StatsCards: () => <div data-testid="stats" />,
}));

vi.mock("./Summary", () => () => <div data-testid="summary" />);

vi.mock("./Network", () => (props: any) => {
    return (
        <div data-testid="network">
            <button
                data-testid="button-bulk-action"
                onClick={props.toggleBulkMode}
            />
            <button
                data-testid="checkbox-1"
                onClick={() => props.onToggleEntrySelection?.("1")}
            />

            <button
                data-testid="button-bulk-assign"
                onClick={() => props.setShowBulkAssignDialog(true)}
            />
        </div>
    );
});

const BASE_HOOK = {
    entries: [{ id: "1", bg: "BG1" }],
    setPage: mockSetPage,
    loadingData: false,
    searchQuery: "",
    setSearchQuery: mockSetSearchQuery,
    statusFilter: "all",
    setStatusFilter: mockSetStatusFilter,
    bgFilter: "all",
    setBgFilter: mockSetBgFilter,
    assigneeFilter: "all",
    setAssigneeFilter: mockSetAssigneeFilter,
    monthFilter: "all",
    setMonthFilter: mockSetMonthFilter,
    yearFilter: "all",
    setYearFilter: mockSetYearFilter,
    showFilters: false,
    setShowFilters: mockSetShowFilters,
    userData: {
        data: {
            full_name: "John Doe",
            email: "john@example.com",
            business_groups: [{ bg: "BG1", bg_lead: false }],
        },
    },
    bgData: { data: [] },
};

const mockUseNetworkEntries = vi.fn();

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => mockUseNetworkEntries(),
}));

vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: () => ({
        userDataFinal: [
            {
                full_name: "John Doe",
                email: "john@example.com",
                roles: [{ role_name: "Network Planner" }],
                business_groups: [{ bg: "BG1", bg_lead: false }],
            },
            {
                full_name: "Jane",
                email: "jane@example.com",
                roles: [{ role_name: "Super User" }],
                business_groups: [{ bg: "BG1", bg_lead: false }],
            },
        ],
    }),
}));

import Dashboard from "../index";

const renderApp = () => {
    const qc = new QueryClient();
    return render(
        <QueryClientProvider client={qc}>
            <Dashboard />
        </QueryClientProvider>
    );
};

describe("Dashboard", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseNetworkEntries.mockReturnValue({ ...BASE_HOOK });
    });

    it("renders header", () => {
        renderApp();
        expect(screen.getByTestId("page-header")).toBeInTheDocument();
    });

    it("shows loader", () => {
        mockUseNetworkEntries.mockReturnValue({
            ...BASE_HOOK,
            loadingData: true,
        });

        renderApp();

        expect(screen.getByTestId("loader")).toBeInTheDocument();
    });
    it("bulk toggle", () => {
        renderApp();
        fireEvent.click(screen.getByTestId("button-bulk-action"));
        expect(mockSetPage).toHaveBeenCalledWith(0);
    });

    it("restores session filters", () => {
        sessionStorage.setItem("dashboardFilters", JSON.stringify({
            statusFilter: "Draft",
        }));
        renderApp();
        expect(mockSetStatusFilter).toHaveBeenCalledWith("Draft");
    });
});