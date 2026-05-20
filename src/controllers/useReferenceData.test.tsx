import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useReferenceData } from "./useReferenceData";

/* ─────────────────────────────────────────────
   MOCKS
────────────────────────────────────────────── */

// Mock API base
vi.mock("@/lib/queryClient", () => ({
    API_BASE: "https://test-api",
}));

// Mock localStorage
beforeEach(() => {
    vi.clearAllMocks();

    Object.defineProperty(globalThis, "localStorage", {
        value: {
            getItem: vi.fn(() => "mock-token"),
        },
        writable: true,
    });
});

// Mock fetch
const fetchMock = vi.fn();
globalThis.fetch = fetchMock as any;

/* ─────────────────────────────────────────────
   TEST DATA
────────────────────────────────────────────── */

const mockChannels = [
    {
        channel_id: "1",
        channel_code: "RETAIL",
        channel_name: "Retail",
        channel_type: "Core",
        parent_code: null,
        is_active: true,
        created_at: "2024-01-01",
    },
    {
        channel_id: "2",
        channel_code: "MT-A",
        channel_name: "Modern A",
        channel_type: "Modern Trade",
        parent_code: "MT",
        is_active: true,
        created_at: "2024-01-01",
    },
    {
        channel_id: "3",
        channel_code: "MT",
        channel_name: "Modern Trade",
        channel_type: "Modern Trade",
        parent_code: null,
        is_active: true,
        created_at: "2024-01-01",
    },
];

const mockClusters = [
    {
        cluster_id: "APAC",
        cluster_name: "APAC",
        depots: [],
    },
];

const mockDepots = [
    {
        depot_id: "SG",
        depot_code: "SG",
        cluster_id: "APAC",
        is_active: true,
        created_at: "2024-01-01",
        state_code: null,
    },
    {
        depot_id: "HK",
        depot_code: "HK",
        cluster_id: "APAC",
        is_active: true,
        created_at: "2024-01-01",
        state_code: null,
    },
];

const mockNetworkTypes = [
    {
        network_type_id: "1",
        network_type_code: "NT1",
        network_type_name: "Network Type 1",
        category: null,
        is_active: true,
    },
];

/* ─────────────────────────────────────────────
   HELPER
────────────────────────────────────────────── */

function renderUseReferenceData() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    return renderHook(() => useReferenceData(), {
        wrapper: ({ children }) => (
            <QueryClientProvider client={queryClient} >
                {children}
            </QueryClientProvider>
        ),
    });
}

/* ─────────────────────────────────────────────
   TESTS
────────────────────────────────────────────── */

describe("useReferenceData", () => {
    it("fetches and maps reference data correctly", async () => {
        fetchMock
            .mockResolvedValueOnce({
                json: async () => ({ data: mockChannels }),
            })
            .mockResolvedValueOnce({
                json: async () => ({ data: mockClusters }),
            })
            .mockResolvedValueOnce({
                json: async () => ({ data: mockDepots }),
            })
            .mockResolvedValueOnce({
                json: async () => ({ data: mockClusters }),
            })
            .mockResolvedValueOnce({
                json: async () => ({ data: mockNetworkTypes }),
            })
            .mockResolvedValueOnce({
                json: async () => ({ data: [] }),
            });

        const { result } = renderUseReferenceData();

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        // Raw data
        expect(result.current.channels).toHaveLength(3);
        expect(result.current.clusters).toEqual(mockClusters);
        expect(result.current.depots).toEqual(mockDepots);
        expect(result.current.networkChangeTypes).toEqual(mockNetworkTypes);

        // geographyDepotMap
        expect(result.current.geographyDepotMap).toEqual({
            APAC: ["SG", "HK"],
        });
    });

    it("derives topChannels correctly", async () => {
        fetchMock
            .mockResolvedValueOnce({ json: async () => ({ data: mockChannels }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockDepots }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockNetworkTypes }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) });

        const { result } = renderUseReferenceData();

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.topChannels).toEqual([
            {
                code: "RETAIL",
                type: "Core",
            },
        ]);
    });

    it("derives mtSubChannels correctly", async () => {
        fetchMock
            .mockResolvedValueOnce({ json: async () => ({ data: mockChannels }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockDepots }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockNetworkTypes }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) });

        const { result } = renderUseReferenceData();

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.mtSubChannels).toEqual([
            {
                code: "MT-A",
                parent: "MT",
                type: "Modern Trade",
            },
        ]);
    });

    it("combines topChannels and mtSubChannels into leafChannels", async () => {
        fetchMock
            .mockResolvedValueOnce({ json: async () => ({ data: mockChannels }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockDepots }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockClusters }) })
            .mockResolvedValueOnce({ json: async () => ({ data: mockNetworkTypes }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) });

        const { result } = renderUseReferenceData();

        await waitFor(() => expect(result.current.isLoading).toBe(false));

        expect(result.current.leafChannels.map(c => c.code)).toEqual([
            "RETAIL",
            "MT-A",
        ]);
    });

    it("sets isLoading true while queries are in progress", () => {
        fetchMock.mockReturnValue(
            new Promise(() => { }) as any
        );

        const { result } = renderUseReferenceData();

        expect(result.current.isLoading).toBe(true);
    });

    it("handles empty API responses gracefully", async () => {
        fetchMock
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) })
            .mockResolvedValueOnce({ json: async () => ({ data: [] }) });

        const { result } = renderUseReferenceData();

        await waitFor(() => expect(result.current.isLoading).toBe(true));

        expect(result.current.channels).toEqual([]);
        expect(result.current.topChannels).toEqual([]);
        expect(result.current.mtSubChannels).toEqual([]);
        expect(result.current.leafChannels).toEqual([]);
        expect(result.current.geographyDepotMap).toEqual({});
    });
});
