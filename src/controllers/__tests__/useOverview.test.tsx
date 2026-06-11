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
});
