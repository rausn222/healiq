import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useNetworkEntries } from "./useNetworkEntries";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "../lib/queryClient";

/* ======================================================
   SHARED SPIES (must be stable across calls)
====================================================== */

const toastSpy = vi.fn();

/* ======================================================
   HOIST‑SAFE MODULE MOCKS
====================================================== */

// -------- React Query
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<any>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn(),
    useMutation: vi.fn(),
    keepPreviousData: {},
  };
});

// -------- Router
vi.mock("wouter", () => ({
  useLocation: () => ["/", vi.fn()],
}));

// -------- Toast
vi.mock("../hooks/use-toast", () => ({
  useToast: () => ({
    toast: toastSpy,
  }),
}));

// -------- Query Client
vi.mock("../lib/queryClient", () => ({
  API_BASE: "https://test-api",
  apiRequest: vi.fn(),
  queryClient: {
    invalidateQueries: vi.fn(),
  },
}));

/* ======================================================
   CAST MOCKED HOOKS
====================================================== */

const mockUseQuery = useQuery as unknown as Mock;
const mockUseMutation = useMutation as unknown as Mock;

/* ======================================================
   SAFE DEFAULT QUERY MOCK
   (prevents .find crashes everywhere)
====================================================== */

const mockAllQueriesSafe = () => {
  mockUseQuery.mockImplementation(({ queryKey }) => {
    // Main list
    if (Array.isArray(queryKey) && queryKey[0] === "cbu-listings") {
      return {
        data: {
          data: [
            {
              cbu_id: "1",
              cbu_code: "CBU1",
              assigned_person: "John",
              business_group: "BG1",
              cbu_created_date: "2024-01-01",
              material_description: "Mat",
              network_type_code: "N1",
              network_type_name: "Type 1",
              status: "Draft",
            },
          ],
          meta: { total: 1 },
        },
        isLoading: false,
      };
    }

    // Dashboard stats
    if (
      Array.isArray(queryKey) &&
      queryKey.includes("dashboard") &&
      queryKey.includes("stats")
    ) {
      return {
        data: {
          data: {
            total_entries: 1,
            by_status: [{ status: "Draft", count: 1 }],
          },
        },
        isLoading: false,
      };
    }

    // ALL remaining queries must return safe defaults
    return {
      data: {
        data: {
          total_entries: 0,
          by_status: [],
        },
      },
      isLoading: false,
    };
  });
};

/* ======================================================
   TESTS
====================================================== */

describe("useNetworkEntries – stable high‑coverage suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAllQueriesSafe();
  });

  it("returns entries and derived stats", () => {
    mockUseMutation.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });

    const { result } = renderHook(() => useNetworkEntries());

    // Raw API shape (queryFn mapping is skipped when mocking useQuery)
    expect(result.current.entries[0].cbu_code).toBe("CBU1");
    expect(result.current.entries[0].assigned_person).toBe("John");

    expect(result.current.stats.draft).toBe(1);
    expect(result.current.dashboardMeta?.total).toBe(1);
  });

  it("sets loadingData true when queries loading", () => {
    mockUseQuery.mockReturnValueOnce({
      data: {
        data: {
          total_entries: 0,
          by_status: [],
        },
      },
      isLoading: true,
    });

    mockUseMutation.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });

    const { result } = renderHook(() => useNetworkEntries());
    expect(result.current.loadingData).toBe(true);
  });

  it("disables loadingData when searchQuery is set", () => {
    mockUseMutation.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });

    const { result } = renderHook(() => useNetworkEntries());

    act(() => {
      result.current.setSearchQuery("CBU");
    });

    expect(result.current.loadingData).toBe(false);
  });

  it("invalidates cache and shows success toast on update", () => {
    let onSuccess!: () => void;

    mockUseMutation.mockImplementation(({ onSuccess: cb }) => {
      onSuccess = cb;
      return { mutate: vi.fn(), isPending: false };
    });

    renderHook(() => useNetworkEntries());

    act(() => {
      onSuccess();
    });

    expect(queryClient.invalidateQueries).toHaveBeenCalled();
    expect(toastSpy).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Entry updated successfully" })
    );
  });

  it("shows destructive toast on update error", () => {
    let onError!: (e: Error) => void;

    mockUseMutation.mockImplementation(({ onError: cb }) => {
      onError = cb;
      return { mutate: vi.fn(), isPending: false };
    });

    renderHook(() => useNetworkEntries());

    act(() => {
      onError(new Error("Boom"));
    });

    expect(toastSpy).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" })
    );
  });

  it("getEntryById returns entry or null", () => {
    mockUseMutation.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });

    const { result } = renderHook(() => useNetworkEntries());
    expect(result.current.getEntryById("X")).toBeNull();
  });
});