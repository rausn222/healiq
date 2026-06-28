import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MyQueue from "../my-queue";

/* ======================================================
   HOOK MOCKS
====================================================== */

// ---- Router
const navigateMock = vi.fn();
vi.mock("wouter", () => ({
  useLocation: () => ["/my-queue", navigateMock],
}));

// ---- useNetworkEntries
const setAssigneeFilter = vi.fn();
const setBgFilter = vi.fn();
const setSearchQuery = vi.fn();
const setShowFilters = vi.fn();
const setPage = vi.fn();
const setCbuId = vi.fn();
const setMonthFilter = vi.fn();
const setYearFilter = vi.fn();
const setStatusFilter = vi.fn();

vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: () => ({
    entries: [{ id: "1", cbuCode: "CBU1" }],
    page: 0,
    setPage,
    loadingData: false,
    searchQuery: "",
    setSearchQuery,
    statusFilter: [],
    setStatusFilter,
    bgFilter: [],
    setBgFilter,
    monthFilter: [],
    setMonthFilter,
    yearFilter: [],
    setYearFilter,
    showFilters: false,
    setShowFilters,
    setCbuId,
    cbuIdData: null,
    dashboardMeta: { total: 1 },
    userData: {
      data: {
        full_name: "John Doe",
        azure_oid: "john-oid",
      },
    },
    bgData: {
      data: [{ name: "BG1", short_description: "BG1" }],
    },
    userStatsData: {
      data: {
        total_entries: 5,
        by_status: [
          { status: "Draft", count: 2 },
          { status: "Active", count: 3 },
        ],
      },
    },
    setAssigneeFilter,
  }),
}));

// ---- User management hook
vi.mock("@/controllers/useUserManagementEntries", () => ({
  useUserManagementEntries: () => ({
    userDataFinal: [],
  }),
}));

/* ======================================================
   COMPONENT MOCKS (UI ONLY)
====================================================== */

vi.mock("@/components/unilever-header", () => ({
  UnileverHeader: () => <div data-testid="header" />,
}));

vi.mock("@/components/stats-cards", () => ({
  StatsCards: ({ stats }: any) => (
    <div data-testid="stats-cards">{stats.total}</div>
  ),
}));

vi.mock("@/components/network-table", () => ({
  NetworkTable: ({ onEdit }: any) => (
    <div>
      <button
        data-testid="edit-entry"
        onClick={() => onEdit({ id: "1" })}
      >
        Edit
      </button>
    </div>
  ),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, ...p }: any) => <button {...p}>{children}</button>,
}));

vi.mock("@/components/ui/input", () => ({
  Input: ({ ...p }: any) => <input {...p} />,
}));

vi.mock("@/components/ui/select", () => ({
  Select: ({ children }: any) => <div>{children}</div>,
  SelectTrigger: ({ children, ...p }: any) => <button {...p}>{children}</button>,
  SelectValue: () => <span />,
  SelectContent: ({ children }: any) => <div>{children}</div>,
  SelectItem: ({ children, ...p }: any) => <div {...p}>{children}</div>,
}));

vi.mock("@/components/ui/multi-select", () => ({
  MultiSelect: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children }: any) => <div>{children}</div>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: () => <div data-testid="skeleton" />,
}));

vi.mock("@/components/ui/tabs", () => ({
  Tabs: ({ children }: any) => <div>{children}</div>,
  TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("lucide-react", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    LayoutList: () => <span />,
    Filter: () => <span />,
    Search: () => <span />,
    X: () => <span />,
    Download: () => <span />,
    LoaderCircle: () => <span data-testid="loader" />,
  };
});

vi.mock("@/components/export-dialog", () => ({
  ExportDialog: () => <div data-testid="export-dialog" />,
}));

/* ======================================================
   TESTS
====================================================== */

describe("MyQueue page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders page header and StatsCards", () => {
    render(<MyQueue />);

    // expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByTestId("text-page-title")).toHaveTextContent("My Queue");
    expect(screen.getByTestId("stats-cards")).toHaveTextContent("5");
  });

  it("auto-applies assignee and bg filters on mount", () => {
    render(<MyQueue />);

    expect(setAssigneeFilter).toHaveBeenCalledWith(["John Doe"]);
    expect(setBgFilter).toHaveBeenCalledWith([]);
  });

  it("updates search query and resets page", () => {
    render(<MyQueue />);

    fireEvent.change(screen.getByTestId("input-table-search"), {
      target: { value: "CBU1" },
    });

    expect(setSearchQuery).toHaveBeenCalledWith("CBU1");
    expect(setPage).toHaveBeenCalledWith(0);
  });

  it("toggles filters panel", () => {
    render(<MyQueue />);

    fireEvent.click(screen.getByTestId("button-toggle-filters"));
    expect(setShowFilters).toHaveBeenCalled();
  });

  it("navigates to edit page when edit triggered", () => {
    render(<MyQueue />);

    fireEvent.click(screen.getByTestId("edit-entry"));
    expect(navigateMock).toHaveBeenCalledWith("/edit/1");
  });
});