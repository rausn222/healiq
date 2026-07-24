import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MyQueue from "../my-queue";

/* ======================================================
   SHARED MOCK FUNCTIONS
====================================================== */

const setCbuId = vi.fn();
const setBgFilter = vi.fn();
const setStatusFilter = vi.fn();
const setMonthFilter = vi.fn();
const setYearFilter = vi.fn();
const setPage = vi.fn();

/* ======================================================
   HOOK MOCKS
====================================================== */

vi.mock("wouter", () => ({
  useLocation: () => ["/my-queue", vi.fn()],
}));

vi.mock("@/controllers/useUserManagementEntries", () => ({
  useUserManagementEntries: () => ({ userDataFinal: [] }),
}));

// ✅ IMPORTANT: showFilters MUST be false
// ✅ at least one filter must be non-"all"
vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: () => ({
    entries: [{ id: "1", cbuCode: "CBU1" }],
    page: 0,
    setPage,
    loadingData: false,
    searchQuery: "",
    setSearchQuery: vi.fn(),

    showFilters: false, // ✅ REQUIRED
    setShowFilters: vi.fn(),

    statusFilter: ["Draft"], // ✅ non-default
    setStatusFilter,

    bgFilter: ["BG1"], // ✅ non-default
    setBgFilter,

    monthFilter: ["5"], // ✅ non-default
    setMonthFilter,

    yearFilter: ["2025"], // ✅ non-default
    setYearFilter,

    setCbuId,
    cbuIdData: null,
    dashboardMeta: { total: 1 },
    userData: { data: { full_name: "John Doe" } },
    bgData: { data: [{ name: "BG1", short_description: "BG1" }] },
    userStatsData: {
      data: {
        total_entries: 1,
        by_status: [{ status: "Draft", count: 1 }],
      },
    },
    setAssigneeFilter: vi.fn(),
  }),
}));

/* ======================================================
   UI MOCKS (lightweight)
====================================================== */

vi.mock("@/components/unilever-header", () => ({
  UnileverHeader: () => <div />,
}));

vi.mock("@/components/network-table", () => ({
  NetworkTable: () => <div />,
}));

vi.mock("@/components/stats-cards", () => ({
  StatsCards: () => <div />,
}));

vi.mock("@/components/ui/tabs", () => ({
  Tabs: ({ children }: any) => <div>{children}</div>,
  TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/input", () => ({
  Input: (p: any) => <input {...p} />,
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, ...p }: any) => <button {...p}>{children}</button>,
}));

vi.mock("@/components/ui/multi-select", () => ({
  MultiSelect: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/select", () => ({
  Select: ({ children }: any) => <div>{children}</div>,
  SelectTrigger: ({ children, ...p }: any) => <button {...p}>{children}</button>,
  SelectContent: ({ children }: any) => <div>{children}</div>,
  SelectValue: () => <span />,
  SelectItem: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children }: any) => <div>{children}</div>,
  CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: () => <div />,
}));

vi.mock("lucide-react", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    Filter: () => <span />,
    Search: () => <span />,
    X: () => <span />,
    LayoutList: () => <span />,
    Download: () => <span />,
    LoaderCircle: () => <span />,
  };
});

vi.mock("@/components/export-dialog", () => ({
  ExportDialog: () => <div />,
}));

/* ======================================================
   TEST
====================================================== */

describe("MyQueue – clear filters branch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders clear filters button and resets filters", () => {
    render(<MyQueue />);

    const clearBtn = screen.getByTestId("button-clear-filters");
    fireEvent.click(clearBtn);

    expect(setStatusFilter).toHaveBeenCalledWith([]);
    expect(setMonthFilter).toHaveBeenCalledWith([]);
    expect(setYearFilter).toHaveBeenCalledWith([]);
    expect(setBgFilter).toHaveBeenCalledWith([]);
    expect(setPage).toHaveBeenCalledWith(0);
  });
});