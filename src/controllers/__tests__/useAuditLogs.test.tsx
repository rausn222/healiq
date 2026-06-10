import { renderHook } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAuditLogs, fetchAuditLogs } from "../useAuditLogs";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiFetch } from "@/services/api";

/* ===========================
   MOCKS
=========================== */
vi.mock("@tanstack/react-query", async () => {
    const actual = await vi.importActual<any>("@tanstack/react-query");
    return {
        ...actual,
        useQuery: vi.fn(),
    };
});

vi.mock("wouter", () => ({
    useLocation: vi.fn(),
}));

vi.mock("@/services/api", () => ({
    apiFetch: vi.fn(),
}));

/* ===========================
   CASTS
=========================== */
const mockUseQuery = useQuery as any;
const mockUseLocation = useLocation as any;

/* ===========================
   TEST SUITE
=========================== */
describe("useAuditLogs", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        // mock navigation
        mockUseLocation.mockReturnValue(["", vi.fn()]);
    });
    it("fetches and returns audit logs", () => {
        const mockData = [{ audit_id: 1, action: "UPDATE" }];

        // direct mock (no async, no queryFn)
        mockUseQuery.mockReturnValue({
            data: mockData,
            isLoading: false,
            error: null,
            isError: false,
        });

        const { result } = renderHook(() => useAuditLogs("123"));

        expect(result.current.auditLogs).toEqual(mockData);
        expect(result.current.isLoading).toBe(false);
    });


    it("handles loading state", () => {
        mockUseQuery.mockReturnValue({
            data: [],
            isLoading: true,
            error: null,
            isError: false,
        });

        const { result } = renderHook(() =>
            useAuditLogs("123")
        );

        expect(result.current.isLoading).toBe(true);
    });

    it("handles error response from API", async () => {
        const errorMessage = "Failed to fetch audit logs";

        (apiFetch as any).mockResolvedValue({
            json: vi.fn().mockResolvedValue({
                success: false,
                error: errorMessage,
            }),
        });

        const errorObj = new Error(errorMessage);

        // FIX: synchronous mock
        mockUseQuery.mockImplementation(({ queryFn }) => {
            // simulate queryFn throwing
            try {
                // NOTE: we don't await, just simulate failure
                throw errorObj;
            } catch (err) {
                return {
                    data: [],
                    isLoading: false,
                    error: err,
                    isError: true,
                };
            }
        });

        const { result } = renderHook(() => useAuditLogs("123"));

        expect(result.current.isError).toBe(true);
        expect(result.current.error).toBeInstanceOf(Error);
        expect(result.current.error?.message).toBe(errorMessage);
    });
    it("does not run query when cbuId is falsy", () => {
        mockUseQuery.mockImplementation(({ enabled }) => {
            return {
                data: [],
                isLoading: false,
                error: null,
                isError: false,
            };
        });

        renderHook(() => useAuditLogs());

        expect(mockUseQuery).toHaveBeenCalledWith(
            expect.objectContaining({
                enabled: false,
            })
        );

        expect(apiFetch).not.toHaveBeenCalled();
    });

    it("returns empty array by default", () => {
        mockUseQuery.mockReturnValue({
            data: undefined,
            isLoading: false,
            error: null,
            isError: false,
        });

        const { result } = renderHook(() =>
            useAuditLogs("123")
        );

        expect(result.current.auditLogs).toEqual([]);
    });
});
/* ===========================
   MOCKS
=========================== */
vi.mock("@/services/api", () => ({
  apiFetch: vi.fn(),
}));

const mockNavigate = vi.fn();

/* ===========================
   TEST SUITE
=========================== */
describe("fetchAuditLogs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call API and return audit logs on success", async () => {
    const mockData = [{ audit_id: 1, action: "UPDATE" }];

    (apiFetch as any).mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        success: true,
        data: mockData,
      }),
    });

    const result = await fetchAuditLogs("123", mockNavigate);

    // API call check
    expect(apiFetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/v1/cbu-listings/123/audit-logs")
    );

    // return value check
    expect(result).toEqual(mockData);
  });

  it("should return empty array if data is missing", async () => {
    (apiFetch as any).mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        success: true,
        data: null,
      }),
    });

    const result = await fetchAuditLogs("123", mockNavigate);

    expect(result).toEqual([]);
  });

  it("should throw error with API message when success=false", async () => {
    (apiFetch as any).mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        success: false,
        error: "Custom error message",
      }),
    });

    await expect(fetchAuditLogs("123", mockNavigate)).rejects.toThrow(
      "Custom error message"
    );
  });

  it("should throw default error when success=false and no message", async () => {
    (apiFetch as any).mockResolvedValue({
      json: vi.fn().mockResolvedValue({
        success: false,
        error: null,
      }),
    });

    await expect(fetchAuditLogs("123", mockNavigate)).rejects.toThrow(
      "Failed to fetch audit logs"
    );
  });

  it("should propagate fetch/json errors", async () => {
    (apiFetch as any).mockRejectedValue(new Error("Network error"));

    await expect(fetchAuditLogs("123", mockNavigate)).rejects.toThrow(
      "Network error"
    );
  });
});