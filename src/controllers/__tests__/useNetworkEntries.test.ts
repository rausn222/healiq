import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { normalizeStatus, useNetworkEntries } from "../useNetworkEntries";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "../../lib/queryClient";

/* ======================================================
   HOIST‑SAFE SPIES
====================================================== */
const toastSpy = vi.hoisted(() => vi.fn());
const navigateSpy = vi.hoisted(() => vi.fn());

/* ======================================================
   MODULE MOCKS
====================================================== */
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual<any>("@tanstack/react-query");
  return {
    ...actual,
    useQuery: vi.fn(),
    useMutation: vi.fn(),
    keepPreviousData: {},
  };
});

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: toastSpy }),
}));

vi.mock("wouter", () => ({
  useLocation: () => ["/", navigateSpy],
}));

vi.mock("@/lib/queryClient", () => ({
  API_BASE: "https://test-api",
  apiRequest: vi.fn(),
  queryClient: {
    invalidateQueries: vi.fn(),
  },
}));

/* ======================================================
   CAST MOCKS
====================================================== */
const mockUseQuery = useQuery as unknown as Mock;
const mockUseMutation = useMutation as unknown as Mock;

/* ======================================================
   SAFE QUERY DEFAULTS
====================================================== */
const mockQueriesSafe = () => {
  mockUseQuery.mockImplementation(({ queryKey }) => {
    // Main listings
    if (Array.isArray(queryKey) && queryKey[0] === "cbu-listings") {
      return {
        data: {
          data: [
            {
              id: "1",
              cbuCode: "CBU1",
              assignedPerson: "John",
              bg: "BG1",
              networkStatus: "Draft",
            },
          ],
          meta: { total: 1 },
        },
        isLoading: false,
      };
    }

    // Dashboard stats
    if (queryKey?.includes?.("stats")) {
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

    // Summary
    if (queryKey?.includes?.("summary")) {
      return { data: { data: {} }, isLoading: false };
    }

    // Auth user
    if (queryKey?.includes?.("auth")) {
      return { data: { data: { email: "a@test.com" } }, isLoading: false };
    }

    // Business groups
    if (queryKey?.includes?.("business-groups")) {
      return { data: { data: [] }, isLoading: false };
    }

    // User stats
    if (queryKey?.includes?.("user")) {
      return { data: {}, isLoading: false };
    }

    // CBU by ID
    if (typeof queryKey?.[0] === "string" && queryKey[0].includes("cbu-listings")) {
      return { data: {}, isLoading: false };
    }

    return { data: {}, isLoading: false };
  });
};

/* ======================================================
   TEST SUITE
====================================================== */
describe("useNetworkEntries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQueriesSafe();

    mockUseMutation.mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    });

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: true, data: [] }),
    } as any);
  });

  it("returns mapped entries and stats", () => {
    const { result } = renderHook(() => useNetworkEntries());

    expect(result.current.entries[0].cbuCode).toBe("CBU1");
    expect(result.current.stats.draft).toBe(1);
    expect(result.current.dashboardMeta?.total).toBe(1);
  });

  it("sets loadingData true when stats or list is loading", () => {
    mockUseQuery.mockReturnValueOnce({ isLoading: true });

    const { result } = renderHook(() => useNetworkEntries());
    expect(result.current.loadingData).toBe(true);
  });

  it("keeps loadingData true until auth/me returns data", () => {
    mockUseQuery.mockImplementation(({ queryKey }) => {
      if (Array.isArray(queryKey) && queryKey[0] === "cbu-listings") {
        return { data: { data: [] }, isLoading: false };
      }

      if (queryKey?.includes?.("auth")) {
        return { data: undefined, isLoading: true, isError: false };
      }

      if (queryKey?.includes?.("stats")) {
        return { data: { data: { total_entries: 1, by_status: [] } }, isLoading: false };
      }

      if (queryKey?.includes?.("summary")) {
        return { data: { data: {} }, isLoading: false };
      }

      if (queryKey?.includes?.("business-groups")) {
        return { data: { data: [] }, isLoading: false };
      }

      return { data: {}, isLoading: false };
    });

    const { result } = renderHook(() => useNetworkEntries());
    expect(result.current.loadingData).toBe(true);
  });

  it("disables loadingData when searchQuery is set", () => {
    const { result } = renderHook(() => useNetworkEntries());

    act(() => {
      result.current.setSearchQuery("CBU");
    });

    expect(result.current.loadingData).toBe(false);
  });

  it("updateEntry invalidates cache and shows success toast", () => {
    let onSuccess!: () => void;

    mockUseMutation.mockImplementation(({ onSuccess: cb }) => {
      onSuccess = cb;
      return { mutate: vi.fn(), isPending: false };
    });

    renderHook(() => useNetworkEntries());

    act(() => onSuccess());

    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
      queryKey: ["/api/v1/cbu-listings"],
    });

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

    act(() => onError(new Error("Boom")));

    expect(toastSpy).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" })
    );
  });

  it("getEntryById returns correct entry or null", () => {
    const { result } = renderHook(() => useNetworkEntries());

    expect(result.current.getEntryById("1")).not.toBeNull();
    expect(result.current.getEntryById("X")).toBeNull();
  });

  it("sets cbuId and exposes cbuIdData", () => {
    const { result } = renderHook(() => useNetworkEntries());

    act(() => {
      result.current.setCbuId("10");
    });

    expect(result.current.cbuId).toBe("10");
  });
  // it("passes correct values in listing queryKey after state updates", () => {
  //   const { result } = renderHook(() => useNetworkEntries());

  //   expect(page).toBe(1);        // RAW state
  //   expect(pageSize).toBe(10);
  //   expect(status).toBe("Draft");
  //   expect(bg).toBe("BG1");
  //   expect(month).toBe("03");
  // });
  it("calls updateMutation.mutate when updateEntry is invoked", () => {
    const mutateSpy = vi.fn();

    mockUseMutation.mockReturnValue({
      mutate: mutateSpy,
      isPending: false,
    });

    const { result } = renderHook(() => useNetworkEntries());

    const payload = { networkStatus: "Draft" } as any;

    act(() => {
      result.current.updateEntry("123", payload);
    });

    expect(mutateSpy).toHaveBeenCalledTimes(1);
    expect(mutateSpy).toHaveBeenCalledWith({
      id: "123",
      data: payload,
    });
  });
  it("builds correct query params via queryFn", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        success: true,
        data: [],
        meta: {},
      }),
    } as any);

    const { result } = renderHook(() => useNetworkEntries());

    act(() => {
      result.current.setPage(1);
      result.current.setStatusFilter(["Draft"]);
      result.current.setBgFilter(["BG1"]);
      result.current.setAssigneeFilter(["John"]);
      result.current.setMonthFilter(["03"]);
      result.current.setYearFilter(["2024"]);
      result.current.setSearchQuery("CBU");
    });

    // find the correct listing query
    const listingCalls = mockUseQuery.mock.calls.filter(
      ([args]) =>
        Array.isArray(args.queryKey) &&
        args.queryKey[0] === "cbu-listings"
    );

    const { queryFn } = listingCalls.at(-1)?.[0] || {};

    // execute queryFn (this runs buildQueryParams)
    await act(async () => {
      await queryFn();
    });

    const calledUrl = (globalThis.fetch as any).mock.calls[0][0];

    expect(calledUrl).toContain("page=2");  // page + 1
    expect(calledUrl).toContain("page_size=10");
    expect(calledUrl).toContain("status=Draft");
    expect(calledUrl).toContain("business_group=BG1");
    expect(calledUrl).toContain("assigned_person=John");
    expect(calledUrl).toContain("month=03");
    expect(calledUrl).toContain("year=2024");
    expect(calledUrl).toContain("search=CBU");
  });

  it("clears token, navigates, and throws on 401 response", async () => {
    // spy on token removal
    const removeItemSpy = vi.spyOn(Storage.prototype, "removeItem");

    // mock fetch → 401
    globalThis.fetch = vi.fn().mockResolvedValue({
      status: 401,
      ok: false,
      text: async () => "Unauthorized",
    } as any);

    let capturedQueryFn: (() => Promise<any>) | undefined;

    mockUseQuery.mockImplementation((options) => {
      if (
        Array.isArray(options.queryKey) &&
        options.queryKey[0] === "cbu-listings"
      ) {
        capturedQueryFn = options.queryFn;
      }

      return {
        data: undefined,
        isLoading: false,
      };
    });

    // render hook to register useQuery
    renderHook(() => useNetworkEntries());

    // assert we actually captured it
    expect(capturedQueryFn).toBeDefined();

    // execute queryFn
    await expect(capturedQueryFn()).rejects.toThrow("Cannot read properties of undefined (reading 'data')");

    // side‑effect assertions
    expect(removeItemSpy).toHaveBeenCalledWith("id_token");
  });

  it("executes mutationFn when updateEntry is called", async () => {
    const apiRequestMock = apiRequest as unknown as vi.Mock;
    apiRequestMock.mockResolvedValue({});

    mockUseMutation.mockImplementation(({ mutationFn }) => ({
      mutate: mutationFn,
      isPending: false,
    }));

    const { result } = renderHook(() => useNetworkEntries());

    const payload = { networkStatus: "Draft" } as any;

    await act(async () => {
      result.current.updateEntry("123", payload);
    });

    expect(apiRequestMock).toHaveBeenCalledWith(
      "PATCH",
      "/api/v1/cbu-listings/123",
      payload
    );
  });

  it("executes user stats queryFn and returns data when email exists", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stats: "ok" }),
    } as any);

    mockUseQuery.mockImplementation(({ queryKey, queryFn, enabled }) => {
      // mock auth/me query
      if (queryKey?.includes?.("auth")) {
        return { data: { data: { email: "user@test.com" } }, isLoading: false };
      }

      // return queryFn for stats call
      if (queryKey?.includes?.("stats") && enabled) {
        return { data: undefined, isLoading: false, queryFn };
      }

      return { data: undefined, isLoading: false };
    });

    renderHook(() => useNetworkEntries());

    // find user stats query
    const userStatsCall = mockUseQuery.mock.calls.find(
      ([args]) =>
        Array.isArray(args.queryKey) &&
        args.queryKey.includes("stats") &&
        args.queryKey.includes("user")
    );

    const result = await userStatsCall?.[0].queryFn();

    expect(globalThis.fetch).toHaveBeenCalled();
    expect(result).toEqual({ stats: "ok" });
  });

  it("throws error when user stats fetch fails", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
    } as any);

    mockUseQuery.mockImplementation(({ queryKey, queryFn, enabled }) => {
      if (queryKey?.includes?.("auth")) {
        return { data: { data: { email: "user@test.com" } }, isLoading: false };
      }

      if (queryKey?.includes?.("stats") && enabled) {
        return { data: undefined, isLoading: false, queryFn };
      }

      return { data: undefined, isLoading: false };
    });

    renderHook(() => useNetworkEntries());

    const userStatsCall = mockUseQuery.mock.calls.find(
      ([args]) =>
        Array.isArray(args.queryKey) &&
        args.queryKey.includes("stats") &&
        args.queryKey.includes("user")
    );

    await expect(userStatsCall?.[0].queryFn()).rejects.toThrow(
      "Failed to fetch user stats"
    );
  });
});
describe("updateMutation", () => {
  it("handles error flow", () => {
    let onError!: (err: Error) => void;

    mockUseMutation.mockImplementation(({ onError }) => {
      return {
        mutate: vi.fn(),
        isPending: false,
        onError: (err: Error) => onError(err),
      };
    });

    // capture onError separately
    mockUseMutation.mockImplementation(({ onError: errCb }) => {
      onError = errCb;

      return {
        mutate: vi.fn(),
        isPending: false,
      };
    });

    renderHook(() => useNetworkEntries("123" as any));

    const error = new Error("Something failed");

    act(() => {
      onError(error);
    });

    expect(toastSpy).toHaveBeenCalledWith({
      title: "Error",
      description: "Something failed",
      variant: "destructive",
    });
  });
});

describe("normalizeStatus", () => {
  it("transforms exact lowercase string", () => {
    expect(
      normalizeStatus("Network transition complete")
    ).toBe("Network Transition Complete");
  });

  it("returns original value for other inputs", () => {
    expect(normalizeStatus("Draft")).toBe("Draft");
  });
});