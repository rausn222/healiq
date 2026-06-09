import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useIntegrationMonitoring } from "../useIntegrationMonitoring";
import { useQuery } from "@tanstack/react-query";

// ✅ Mock react-query
vi.mock("@tanstack/react-query", () => ({
  useQuery: vi.fn(),
}));

describe("useIntegrationMonitoring", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls API with correct query params", () => {
    (useQuery as any).mockReturnValue({
      data: {},
      isLoading: false,
    });

    renderHook(() =>
      useIntegrationMonitoring({
        date: "2025-01-10",
        status: "SUCCESS",
        page: 2,
        pageSize: 10,
      })
    );

    expect(useQuery).toHaveBeenCalledWith({
      queryKey: [
        "api/v1/monitoring?run_date=2025-01-10&run_status=SUCCESS&page=2&limit=10",
      ],
    });
  });

  it("excludes 'all' filters from query", () => {
    (useQuery as any).mockReturnValue({
      data: {},
      isLoading: false,
    });

    renderHook(() =>
      useIntegrationMonitoring({
        date: "all",
        status: "all",
        page: 1,
        pageSize: 10,
      })
    );

    expect(useQuery).toHaveBeenCalledWith({
      queryKey: ["api/v1/monitoring?page=1&limit=10"],
    });
  });

  it("returns API response correctly", () => {
    const mockApiResponse = {
      data: [{ id: 1 }, { id: 2 }],
    };

    (useQuery as any).mockReturnValue({
      data: mockApiResponse,
      isLoading: false,
    });

    const { result } = renderHook(() =>
      useIntegrationMonitoring({
        page: 1,
        pageSize: 10,
      })
    );

    expect(result.current.allEntries).toEqual(mockApiResponse);
    expect(result.current.isLoading).toBe(false);
  });

  it("handles undefined API response", () => {
    (useQuery as any).mockReturnValue({
      data: undefined,
      isLoading: false,
    });

    const { result } = renderHook(() =>
      useIntegrationMonitoring({
        page: 1,
        pageSize: 10,
      })
    );

    // ✅ because of default `= []`
    expect(result.current.allEntries).toEqual([]);
  });

  it("handles empty params (no pagination)", () => {
    (useQuery as any).mockReturnValue({
      data: {},
      isLoading: false,
    });

    renderHook(() =>
      useIntegrationMonitoring({})
    );

    expect(useQuery).toHaveBeenCalledWith({
      queryKey: ["api/v1/monitoring?"],
    });
  });
});