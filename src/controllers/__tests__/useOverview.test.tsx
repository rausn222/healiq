import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mocks = vi.hoisted(() => ({
    useQuery: vi.fn(),
    useToast: vi.fn(),
    apiFetch: vi.fn(),
    toast: vi.fn(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@tanstack/react-query")>();
    return { ...actual, useQuery: mocks.useQuery, keepPreviousData: actual.keepPreviousData };
});

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: mocks.toast }),
}));

vi.mock("@/services/api", () => ({
    apiFetch: mocks.apiFetch,
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "http://localhost",
}));

import useOverview from "../useOverview";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeParams = (overrides = {}) => ({
    page: 1,
    page_size: 20,
    search: "",
    ...overrides,
});

/** Make useQuery return the given data for every call */
const stubAllQueries = (overrides: Partial<{
    combineFilters: any;
    basepackStatus: any;
    basepacks: any;
    meta: any;
    triggerImprovements: any;
    isLoading: boolean;
}> = {}) => {
    const defaults = {
        combineFilters: {
            clusters: [], channels: [], business_groups: [], statuses: [],
        },
        basepackStatus: { activeCount: 5, draftCount: 2, mstnClearedCount: 1, currentMoc: "Jun 2024" },
        basepacks: [{ basepack_code: "BP1" }],
        meta: { page: 1, total_pages: 3 },
        triggerImprovements: { priceInactive: null, slobRisk: null, mstnClearancePending: null },
        isLoading: false,
    };
    const d = { ...defaults, ...overrides };

    let callIndex = 0;
    mocks.useQuery.mockImplementation(() => {
        const idx = callIndex++;
        if (idx === 0) return { data: d.combineFilters };
        if (idx === 1) return { data: d.basepackStatus };
        if (idx === 2) return { data: { basepacks: d.basepacks, meta: d.meta }, isLoading: d.isLoading };
        return { data: d.triggerImprovements, isLoading: false };
    });
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("useOverview", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.useQuery.mockReturnValue({ data: undefined, isLoading: false });
    });

    it("returns expected shape with all keys", () => {
        stubAllQueries();
        const { result } = renderHook(() => useOverview(makeParams()));
        expect(result.current).toHaveProperty("combineFilters");
        expect(result.current).toHaveProperty("basepackStatus");
        expect(result.current).toHaveProperty("basepacks");
        expect(result.current).toHaveProperty("meta");
        expect(result.current).toHaveProperty("isLoading");
        expect(result.current).toHaveProperty("triggerImprovements");
        expect(result.current).toHaveProperty("triggerImprovementsLoading");
    });

    it("returns basepacks from data", () => {
        stubAllQueries({ basepacks: [{ basepack_code: "BP-TEST" }] });
        const { result } = renderHook(() => useOverview(makeParams()));
        expect(result.current.basepacks).toEqual([{ basepack_code: "BP-TEST" }]);
    });

    it("returns empty array when basepacks data is undefined", () => {
        mocks.useQuery.mockReturnValue({ data: undefined, isLoading: false });
        const { result } = renderHook(() => useOverview(makeParams()));
        expect(result.current.basepacks).toEqual([]);
    });

    it("returns meta from data", () => {
        stubAllQueries({ meta: { page: 2, total_pages: 5 } });
        const { result } = renderHook(() => useOverview(makeParams()));
        expect(result.current.meta).toEqual({ page: 2, total_pages: 5 });
    });

    it("forwards isLoading from basepacks query", () => {
        stubAllQueries({ isLoading: true });
        const { result } = renderHook(() => useOverview(makeParams()));
        expect(result.current.isLoading).toBe(true);
    });

    it("calls useQuery 4 times (combineFilters, basepackStatus, basepacks, triggerImprovements)", () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        expect(mocks.useQuery).toHaveBeenCalledTimes(4);
    });

    it("passes params as part of basepacks queryKey", () => {
        stubAllQueries();
        const params = makeParams({ page: 3, search: "test" });
        renderHook(() => useOverview(params));

        const calls = mocks.useQuery.mock.calls;
        // Third call (index 2) is the basepacks query
        const basepacksCall = calls[2][0];
        expect(basepacksCall.queryKey).toContain("basepacks");
        expect(basepacksCall.queryKey).toContainEqual(expect.objectContaining({ page: 3, search: "test" }));
    });

    it("basepackStatus query uses 'basepackStatus' key", () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        expect(calls[1][0].queryKey).toContain("basepackStatus");
    });

    it("combineFilters query uses 'combineFilters' key", () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        expect(calls[0][0].queryKey).toContain("combineFilters");
    });

    it("triggerImprovements query uses 'triggerImprovements' key", () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        expect(calls[3][0].queryKey).toContain("triggerImprovements");
    });

    // ─── queryFn coverage: lines 17-24 (buildQueryParams) ─────────────────────

    it("combineFilters queryFn: success path returns mapped data", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[0][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: {
                    clusters: ["North"],
                    channels: ["GT"],
                    business_groups: ["Foods"],
                    statuses: ["Active"],
                },
            }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result).toEqual({
            clusters: ["North"],
            channels: ["GT"],
            business_groups: ["Foods"],
            statuses: ["Active"],
        });
    });

    it("combineFilters queryFn: failure path calls toast and throws", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[0][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: false,
                error: "fetch error",
            }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow("fetch error");
        expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });

    it("combineFilters queryFn: missing data falls back to empty arrays", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[0][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: true, data: {} }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result.clusters).toEqual([]);
        expect(result.channels).toEqual([]);
    });

    // ─── queryFn coverage: lines 53-63 (basepackStatus) ──────────────────────

    it("basepackStatus queryFn: success path returns mapped status", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[1][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: {
                    active_count: 10,
                    draft_count: 3,
                    mstn_cleared_count: 2,
                    current_moc: "Jul 2024",
                },
            }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result).toEqual({
            activeCount: 10,
            draftCount: 3,
            mstnClearedCount: 2,
            currentMoc: "Jul 2024",
        });
    });

    it("basepackStatus queryFn: failure path calls toast and throws", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[1][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: false, error: "status error" }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow("status error");
        expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });

    it("basepackStatus queryFn: missing data fields default to zeros/empty", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[1][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: true, data: {} }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result.activeCount).toBe(0);
        expect(result.draftCount).toBe(0);
        expect(result.currentMoc).toBe("");
    });

    // ─── queryFn coverage: lines 76-87 (basepacks) ────────────────────────────

    it("basepacks queryFn: success path returns basepacks and meta", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams({ page: 1, search: "dove" })));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[2][0].queryFn;

        const mockData = [{ basepack_code: "BP-001" }];
        const mockMeta = { page: 1, total: 10 };
        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: true, data: mockData, meta: mockMeta }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result.basepacks).toEqual(mockData);
        expect(result.meta).toEqual(mockMeta);
    });

    it("basepacks queryFn: failure path calls toast and throws", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[2][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: false }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow();
        expect(mocks.toast).toHaveBeenCalledWith(expect.objectContaining({ variant: "destructive" }));
    });

    it("basepacks queryFn: null data defaults to empty array", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[2][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: true, data: null }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();
        expect(result.basepacks).toEqual([]);
    });

    // ─── queryFn coverage: lines 99-111 (triggerImprovements) ─────────────────

    it("triggerImprovements queryFn: both requests fulfilled", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[3][0].queryFn;

        const makeJsonRes = (data: any) => Promise.resolve({ ok: true, json: () => Promise.resolve(data) });
        vi.stubGlobal("fetch", vi.fn()
            .mockImplementationOnce(() => makeJsonRes({ priceInactive: true }))
            .mockImplementationOnce(() => makeJsonRes({ mstn: true }))
        );

        mocks.apiFetch
            .mockResolvedValueOnce({ json: () => Promise.resolve({ priceInactive: true }) })
            .mockResolvedValueOnce({ json: () => Promise.resolve({ mstn: true }) });

        const result = await queryFn();
        expect(result).toHaveProperty("priceInactive");
        expect(result).toHaveProperty("slobRisk");
        expect(result).toHaveProperty("mstnClearancePending");
    });

    it("triggerImprovements queryFn: rejected promises result in null values", async () => {
        stubAllQueries();
        renderHook(() => useOverview(makeParams()));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[3][0].queryFn;

        // apiFetch rejects for both
        mocks.apiFetch.mockRejectedValue(new Error("network error"));

        const result = await queryFn();
        expect(result.priceInactive).toBeNull();
        expect(result.mstnClearancePending).toBeNull();
        expect(result.slobRisk).toBeNull();
    });

    it("buildQueryParams filters out undefined/null/empty values", async () => {
        stubAllQueries();
        const params = makeParams({ page: 2, search: "", cluster: undefined, page_size: 20 });
        renderHook(() => useOverview(params));
        const calls = mocks.useQuery.mock.calls;
        const queryFn = calls[2][0].queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({ success: true, data: [], meta: {} }),
        };
        mocks.apiFetch.mockResolvedValue(mockRes);

        await queryFn();
        const fetchedUrl = mocks.apiFetch.mock.calls[0][0] as string;
        // search="" should NOT be in URL, page=2 should be
        expect(fetchedUrl).toContain("page=2");
        expect(fetchedUrl).not.toContain("search=");
    });
});
