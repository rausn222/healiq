import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mocks = vi.hoisted(() => ({
    useQuery: vi.fn(),
    apiFetch: vi.fn(),
    toast: vi.fn(),
}));

vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@tanstack/react-query")>();

    return {
        ...actual,
        useQuery: mocks.useQuery,
        keepPreviousData: actual.keepPreviousData,
    };
});

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({
        toast: mocks.toast,
    }),
}));

vi.mock("@/services/api", () => ({
    apiFetch: mocks.apiFetch,
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "http://localhost",
}));

import useOverview from "../useOverview";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeParams = (overrides: Record<string, unknown> = {}) => ({
    page: 1,
    page_size: 20,
    search: "",
    ...overrides,
});

const renderUseOverview = (params = makeParams()) =>
    renderHook(() => useOverview({ params } as any));

const getQueryConfig = (queryKeyName: string) => {
    const call = mocks.useQuery.mock.calls.find(([config]) =>
        config?.queryKey?.includes(queryKeyName)
    );

    if (!call) {
        throw new Error(`Query config not found for ${queryKeyName}`);
    }

    return call[0];
};

const stubAllQueries = (
    overrides: Partial<{
        combineFilters: any;
        basepackStatus: any;
        basepacks: any;
        meta: any;
        allBasepack: any;
        triggerImprovements: any;
        isLoading: boolean;
        triggerImprovementsLoading: boolean;
    }> = {}
) => {
    const defaults = {
        combineFilters: {
            clusters: [],
            channels: [],
            business_groups: [],
            statuses: [],
            format: [],
            sales_categories: [],
            small_c: [],
        },
        basepackStatus: {
            activeCount: 5,
            draftCount: 2,
            mstnClearedCount: 1,
            currentMoc: "Jun 2024",
        },
        basepacks: [{ basepack_code: "BP1" }],
        meta: {
            page: 1,
            total: 1,
            total_pages: 3,
        },
        allBasepack: [{ basepack_code: "BP1" }],
        triggerImprovements: {
            priceInactive: null,
            slobRisk: null,
            mstnClearancePending: null,
        },
        isLoading: false,
        triggerImprovementsLoading: false,
    };

    const d = {
        ...defaults,
        ...overrides,
    };

    let callIndex = 0;

    mocks.useQuery.mockImplementation(() => {
        const idx = callIndex++;

        if (idx === 0) {
            return {
                data: d.combineFilters,
            };
        }

        if (idx === 1) {
            return {
                data: d.basepackStatus,
            };
        }

        if (idx === 2) {
            return {
                data: {
                    basepacks: d.basepacks,
                    meta: d.meta,
                },
                isLoading: d.isLoading,
            };
        }

        if (idx === 3) {
            return {
                data: d.allBasepack,
                isLoading: false,
            };
        }

        return {
            data: d.triggerImprovements,
            isLoading: d.triggerImprovementsLoading,
        };
    });
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("useOverview", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mocks.useQuery.mockReturnValue({
            data: undefined,
            isLoading: false,
        });
    });

    it("returns expected shape with all keys", () => {
        stubAllQueries();

        const { result } = renderUseOverview();

        expect(result.current).toHaveProperty("combineFilters");
        expect(result.current).toHaveProperty("basepackStatus");
        expect(result.current).toHaveProperty("basepacks");
        expect(result.current).toHaveProperty("meta");
        expect(result.current).toHaveProperty("allBasepack");
        expect(result.current).toHaveProperty("triggerImprovements");
        expect(result.current).toHaveProperty("triggerImprovementsLoading");
        expect(result.current).toHaveProperty("isLoading");
    });

    it("returns basepacks from data", () => {
        stubAllQueries({
            basepacks: [{ basepack_code: "BP-TEST" }],
        });

        const { result } = renderUseOverview();

        expect(result.current.basepacks).toEqual([
            {
                basepack_code: "BP-TEST",
            },
        ]);
    });

    it("returns empty array when basepacks data is undefined", () => {
        mocks.useQuery.mockReturnValue({
            data: undefined,
            isLoading: false,
        });

        const { result } = renderUseOverview();

        expect(result.current.basepacks).toEqual([]);
    });

    it("returns meta from data", () => {
        stubAllQueries({
            meta: {
                page: 2,
                total_pages: 5,
            },
        });

        const { result } = renderUseOverview();

        expect(result.current.meta).toEqual({
            page: 2,
            total_pages: 5,
        });
    });

    it("returns allBasepack from data", () => {
        stubAllQueries({
            allBasepack: [{ basepack_code: "BP-ALL" }],
        });

        const { result } = renderUseOverview();

        expect(result.current.allBasepack).toEqual([
            {
                basepack_code: "BP-ALL",
            },
        ]);
    });

    it("forwards isLoading from basepacks query", () => {
        stubAllQueries({
            isLoading: true,
        });

        const { result } = renderUseOverview();

        expect(result.current.isLoading).toBe(true);
    });

    it("calls useQuery 5 times", () => {
        stubAllQueries();

        renderUseOverview();

        expect(mocks.useQuery).toHaveBeenCalledTimes(5);
    });

    it("passes params as part of basepacks queryKey", () => {
        stubAllQueries();

        const params = makeParams({
            page: 3,
            search: "test",
        });

        renderUseOverview(params);

        const basepacksCall = getQueryConfig("basepacks");

        expect(basepacksCall.queryKey).toContain("basepacks");
        expect(basepacksCall.queryKey).toContainEqual(
            expect.objectContaining({
                page: 3,
                search: "test",
            })
        );
    });

    it("basepackStatus query uses 'basepackStatus' key", () => {
        stubAllQueries();

        renderUseOverview();

        const config = getQueryConfig("basepackStatus");

        expect(config.queryKey).toContain("basepackStatus");
    });

    it("combineFilters query uses 'combineFilters' key", () => {
        stubAllQueries();

        renderUseOverview();

        const config = getQueryConfig("combineFilters");

        expect(config.queryKey).toContain("combineFilters");
    });

    it("allBasepacks query uses 'allBasepacks' key", () => {
        stubAllQueries();

        renderUseOverview();

        const config = getQueryConfig("allBasepacks");

        expect(config.queryKey).toContain("allBasepacks");
    });

    it("triggerImprovements query uses 'triggerImprovements' key", () => {
        stubAllQueries();

        renderUseOverview();

        const config = getQueryConfig("triggerImprovements");

        expect(config.queryKey).toContain("triggerImprovements");
    });

    // ─── combineFilters queryFn ───────────────────────────────────────────────

    it("combineFilters queryFn: success path returns mapped data", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("combineFilters").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: {
                    clusters: ["North"],
                    channels: ["GT"],
                    business_groups: ["Foods"],
                    statuses: ["Active"],
                    format: ["Bottle"],
                    sales_categories: ["Premium"],
                    small_c: ["Small C 1"],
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
            format: ["Bottle"],
            sales_categories: ["Premium"],
            small_c: ["Small C 1"],
        });
    });

    it("combineFilters queryFn: failure path calls toast and throws", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("combineFilters").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: false,
                error: "fetch error",
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow("fetch error");

        expect(mocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({
                variant: "destructive",
            })
        );
    });

    it("combineFilters queryFn: missing data falls back to empty arrays", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("combineFilters").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: {},
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();

        expect(result).toEqual({
            clusters: [],
            channels: [],
            business_groups: [],
            statuses: [],
            format: [],
            sales_categories: [],
            small_c: [],
        });
    });

    // ─── basepackStatus queryFn ───────────────────────────────────────────────

    it("basepackStatus queryFn: success path returns mapped status", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("basepackStatus").queryFn;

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

        renderUseOverview();

        const queryFn = getQueryConfig("basepackStatus").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: false,
                error: "status error",
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow("status error");

        expect(mocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({
                variant: "destructive",
            })
        );
    });

    it("basepackStatus queryFn: missing data fields default to zeros/empty", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("basepackStatus").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: {},
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();

        expect(result.activeCount).toBe(0);
        expect(result.draftCount).toBe(0);
        expect(result.mstnClearedCount).toBe(0);
        expect(result.currentMoc).toBe("");
    });

    // ─── basepacks queryFn ────────────────────────────────────────────────────

    it("basepacks queryFn: success path returns basepacks and meta", async () => {
        stubAllQueries();

        renderUseOverview(
            makeParams({
                page: 1,
                search: "dove",
            })
        );

        const queryFn = getQueryConfig("basepacks").queryFn;

        const mockData = [{ basepack_code: "BP-001" }];
        const mockMeta = {
            page: 1,
            total: 10,
        };

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: mockData,
                meta: mockMeta,
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();

        expect(result.basepacks).toEqual(mockData);
        expect(result.meta).toEqual(mockMeta);
    });

    it("basepacks queryFn: failure path calls toast and throws", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("basepacks").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: false,
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow();

        expect(mocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({
                variant: "destructive",
            })
        );
    });

    it("basepacks queryFn: null data defaults to empty array", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("basepacks").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: null,
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();

        expect(result.basepacks).toEqual([]);
    });

    it("buildQueryParams filters out undefined/null/empty values", async () => {
        stubAllQueries();

        const params = makeParams({
            page: 2,
            search: "",
            cluster: undefined,
            channel: null,
            page_size: 20,
        });

        renderUseOverview(params);

        const queryFn = getQueryConfig("basepacks").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: [],
                meta: {},
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await queryFn();

        const fetchedUrl = mocks.apiFetch.mock.calls[0][0] as string;

        expect(fetchedUrl).toContain("page=2");
        expect(fetchedUrl).toContain("page_size=20");
        expect(fetchedUrl).not.toContain("search=");
        expect(fetchedUrl).not.toContain("cluster=");
        expect(fetchedUrl).not.toContain("channel=");
    });

    it("buildQueryParams appends array values separately", async () => {
        stubAllQueries();

        const params = makeParams({
            page: 1,
            clusters: ["North", "South"],
        });

        renderUseOverview(params);

        const queryFn = getQueryConfig("basepacks").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: [],
                meta: {},
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await queryFn();

        const fetchedUrl = mocks.apiFetch.mock.calls[0][0] as string;

        expect(fetchedUrl).toContain("clusters=North");
        expect(fetchedUrl).toContain("clusters=South");
    });

    // ─── allBasepacks queryFn ─────────────────────────────────────────────────

    it("allBasepacks queryFn: success path returns all basepacks", async () => {
        stubAllQueries({
            meta: {
                page: 1,
                total: 2,
                total_pages: 1,
            },
        });

        renderUseOverview();

        const queryFn = getQueryConfig("allBasepacks").queryFn;

        const mockData = [
            {
                basepack_code: "BP-001",
            },
            {
                basepack_code: "BP-002",
            },
        ];

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: true,
                data: mockData,
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        const result = await queryFn();

        expect(result).toEqual(mockData);
    });

    it("allBasepacks queryFn: failure path calls toast and throws", async () => {
        stubAllQueries({
            meta: {
                page: 1,
                total: 2,
                total_pages: 1,
            },
        });

        renderUseOverview();

        const queryFn = getQueryConfig("allBasepacks").queryFn;

        const mockRes = {
            json: vi.fn().mockResolvedValue({
                success: false,
                error: "all basepacks error",
            }),
        };

        mocks.apiFetch.mockResolvedValue(mockRes);

        await expect(queryFn()).rejects.toThrow("all basepacks error");

        expect(mocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({
                variant: "destructive",
            })
        );
    });

    // ─── triggerImprovements queryFn ──────────────────────────────────────────

    it("triggerImprovements queryFn: all requests fulfilled", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("triggerImprovements").queryFn;

        mocks.apiFetch
            .mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({
                        success: true,
                        data: [{ id: 1 }],
                    }),
            })
            .mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({
                        success: true,
                        data: [{ id: 2 }],
                    }),
            })
            .mockResolvedValueOnce({
                json: () =>
                    Promise.resolve({
                        success: true,
                        data: [{ id: 3 }],
                    }),
            });

        const result = await queryFn();

        expect(result).toEqual({
            priceInactive: {
                success: true,
                data: [{ id: 1 }],
            },
            slobRisk: {
                success: true,
                data: [{ id: 2 }],
            },
            mstnClearancePending: {
                success: true,
                data: [{ id: 3 }],
            },
        });
    });

    it("triggerImprovements queryFn: rejected promises result in null values", async () => {
        stubAllQueries();

        renderUseOverview();

        const queryFn = getQueryConfig("triggerImprovements").queryFn;

        mocks.apiFetch.mockRejectedValue(new Error("network error"));

        const result = await queryFn();

        expect(result.priceInactive).toBeNull();
        expect(result.slobRisk).toBeNull();
        expect(result.mstnClearancePending).toBeNull();
    });

    it("triggerImprovements loading is returned", () => {
        stubAllQueries({
            triggerImprovementsLoading: true,
        });

        const { result } = renderUseOverview();

        expect(result.current.triggerImprovementsLoading).toBe(true);
    });
});