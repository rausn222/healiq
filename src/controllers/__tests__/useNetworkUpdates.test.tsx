import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import useNetworkUpdates, { buildQS } from "../useNetworkUpdates";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
/* ======================
   MOCKS
====================== */
vi.mock("@tanstack/react-query", async () => {
    const actual = await vi.importActual<any>("@tanstack/react-query");
    return {
        ...actual,
        useQuery: vi.fn(),
        keepPreviousData: {},
    };
});

vi.mock("wouter", () => ({
    useLocation: vi.fn(),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "/api",
}));

/* ======================
   CASTS
====================== */
const mockUseQuery = useQuery as any;
const mockUseLocation = useLocation as any;

/* ======================
   GLOBAL FETCH
====================== */
const fetchMock = vi.fn();
globalThis.fetch = fetchMock as any;

describe("useNetworkUpdates", () => {
    it("returns relaunch and new launch data", () => {
        mockUseLocation.mockReturnValue(["", vi.fn()]);

        mockUseQuery
            .mockReturnValueOnce({
                data: {
                    data: { relaunches: [{ id: 1 }], total: 1 },
                },
                isLoading: false,
            })
            .mockReturnValueOnce({
                data: {
                    data: { new_launches: [{ id: 2 }], total: 2 },
                },
                isLoading: false,
            });

        const { result } = renderHook(() =>
            useNetworkUpdates({ pageSize: 10, relaunchPage: 1, newLaunchPage: 1 })
        );

        expect(result.current.relaunches).toEqual([{ id: 1 }]);
        expect(result.current.relaunchesTotal).toBe(1);

        expect(result.current.newLaunches).toEqual([{ id: 2 }]);
        expect(result.current.newLaunchesTotal).toBe(2);
    });
    it("returns loading states correctly", () => {
        mockUseLocation.mockReturnValue(["", vi.fn()]);

        mockUseQuery
            .mockReturnValueOnce({ data: undefined, isLoading: true })
            .mockReturnValueOnce({ data: undefined, isLoading: true });

        const { result } = renderHook(() =>
            useNetworkUpdates({})
        );

        expect(result.current.relaunchLoading).toBe(true);
        expect(result.current.newLaunchLoading).toBe(true);
    });
    it("builds correct query keys", () => {
        mockUseLocation.mockReturnValue(["", vi.fn()]);

        mockUseQuery.mockReturnValue({
            data: { data: {} },
            isLoading: false,
        });

        renderHook(() =>
            useNetworkUpdates({ pageSize: 20, relaunchPage: 2, newLaunchPage: 3 })
        );

        const calls = mockUseQuery.mock.calls;

        expect(calls[0][0].queryKey).toEqual(["relaunches", 1, 10]);
        expect(calls[1][0].queryKey).toEqual(["new-launches", 1, 10]);
    });
    it("calls API with auth header and returns data", async () => {
        const navigate = vi.fn();
        mockUseLocation.mockReturnValue(["", navigate]);

        vi.spyOn(Storage.prototype, "getItem").mockReturnValue("token");

        fetchMock.mockResolvedValue({
            ok: true,
            json: async () => ({ data: "ok" }),
        });

        mockUseQuery.mockImplementation(({ queryFn }) => {
            return { data: queryFn(), isLoading: false };
        });

        renderHook(() => useNetworkUpdates({}));

        expect(fetchMock).toHaveBeenCalled();
        expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe(
            "Bearer token"
        );
    });
    it("handles 401 by clearing token and navigating", async () => {
        const navigate = vi.fn();
        mockUseLocation.mockReturnValue(["", navigate]);

        const removeSpy = vi.spyOn(Storage.prototype, "removeItem");
        vi.spyOn(Storage.prototype, "getItem").mockReturnValue("token");

        fetchMock.mockResolvedValue({
            status: 401,
            ok: false,
        });

        let capturedQueryFn: any;

        mockUseQuery.mockImplementation(({ queryFn }) => {
            capturedQueryFn = queryFn;
            return { data: undefined, isLoading: false };
        });

        renderHook(() => useNetworkUpdates({}));

        await expect(capturedQueryFn()).rejects.toThrow("Unauthorized");

        expect(removeSpy).toHaveBeenCalledWith("id_token");
        expect(navigate).toHaveBeenCalledWith("/", { replace: true });
    });
    it("throws error for failed response", async () => {
        const navigate = vi.fn();
        mockUseLocation.mockReturnValue(["", navigate]);

        fetchMock.mockResolvedValue({
            ok: false,
            status: 500,
            statusText: "Server Error",
        });

        let capturedQueryFn: any;

        mockUseQuery.mockImplementation(({ queryFn }) => {
            capturedQueryFn = queryFn;
            return { data: undefined, isLoading: false };
        });

        renderHook(() => useNetworkUpdates({}));

        await expect(capturedQueryFn()).rejects.toThrow(
            "Error: 500 Server Error"
        );
    });
});

describe("buildQS", () => {
    it("returns correct query string", () => {
        const qs = buildQS(2, 20);

        expect(qs).toContain("page=2");
        expect(qs).toContain("page_size=20");
    });
});
