import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { buildClusterCustomerChainMappings, useNetworkEntryForm } from "../useNetworkEntryForm";
import { queryClient, apiRequest } from "../../lib/queryClient";

/* ===== Mocks ===== */

// Test data
const mockClusters = [
    {
        cluster_id: 1,
        cluster_name: "APAC",
        depots: [
            { depot_id: 101, depot_code: "SG" },
            { depot_id: 102, depot_code: "HK" },
        ],
    },
    {
        cluster_id: 2,
        cluster_name: "EMEA",
        depots: [
            { depot_id: 201, depot_code: "UK" },
            { depot_id: 202, depot_code: "DE" },
        ],
    },
];

const mockEntry = {
    id: 1,
    cbuCode: "CBU001",
    cbuCreatedDate: "2024-01-01",
    networkStatus: "Draft",
    geography: ["APAC"],
    depot: ["SG"],
    channel: ["RETAIL"],
    channelMapping: { APAC: ["RETAIL"] },
    networkChangeDate: "2024-01-20",
    startDate: "2024-02-01",
    endDate: "2024-12-31",
    productionStart: "2024-03-01",
    materialDescription: "Test",
    brand: "BrandA",
    brandName: "Brand A",
    bg: "BG1",
    bgDescription: "Business Group 1",
    typeOfNetwork: "DIST",
    annexureNumber: "ANX001",
    assignedPerson: "John",
    assignedPersonEmail: "john@example.com",
    basepack: "BP1",
    basepackDescription: "Base Pack 1",
    profitCentre: "PC1",
    salesCategory: "SC1",
    salesCategoryDescription: "Sales Category 1",
    smallC: "C1",
    format: "FMT1",
    copyCbu: null,
    year: 2024,
    caseConfig: "10",
    ean: "123456",
    itf: "ITF123",
    netWeight: "100",
    grossWeight: "110",
    length: "20",
    width: "15",
    height: "10",
    ftrImagesLink: "https://image.url",
    predecessorCode: null,
    successorCode: "CBU002",
    headerCode: "HDR001",
    csdIndexNo: "CSD001",
    pcAtChannelState: "PC1",
    sourcingMatrixSection: {},
};

const mockChannelsData = [
    { id: 1, code: "RETAIL" },
    { id: 2, code: "ONLINE" },
    { id: 3, code: "MT-A" },
    { id: 4, code: "MT-B" },
];

const mockDistributionData = {
    data: [
        {
            cluster_id: 1,
            depots: [{ depot_id: 101 }],
            channels: [{ channel_id: 1 }],
        },
    ],
};

vi.mock("@/helpers/edit-entry/edit-entry-helper", async () => {
    const actual = await vi.importActual<any>(
        "@/helpers/edit-entry/edit-entry-helper"
    );

    return {
        ...actual,
        getInitialSelectedDepotKeys: vi.fn(() => ["APAC::SG"]),
    };
});

let mutationErrorState: { shouldError?: boolean; error?: string } = {};

vi.mock("@tanstack/react-query", () => ({
    useQuery: vi.fn(({ queryKey }: any) => {
        const keyStr = JSON.stringify(queryKey);
        if (keyStr.includes("cbu-listings")) {
            return { data: mockEntry, isLoading: false };
        }
        if (keyStr.includes("distribution")) {
            return { data: mockDistributionData, isLoading: false };
        }
        if (keyStr.includes("price-data")) {
            return { data: {}, isLoading: false };
        }
        return { data: undefined, isLoading: false };
    }),
    useMutation: vi.fn(({ mutationFn, onError, onSuccess }: any) => {
        const mutateImpl = vi.fn(async (data: any) => {
            try {
                if (mutationErrorState.shouldError) {
                    const error = new Error(mutationErrorState.error || "Mock error");
                    onError?.(error);
                    throw error;
                }
                const result = await mutationFn(data);
                onSuccess?.(result);
                return result;
            } catch (err) {
                onError?.(err);
                throw err;
            }
        });

        return {
            mutate: mutateImpl,
            mutateAsync: mutateImpl,
            isPending: false,
            isError: false,
            error: null,
            data: undefined,
        };
    }),
}));

const toastMock = vi.fn();

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: toastMock }),
}));

vi.mock("wouter", () => ({
    useLocation: () => ["/edit", vi.fn()],
    useParams: () => ({ id: "1" }),
}));

vi.mock("@/lib/queryClient", () => ({
    queryClient: { invalidateQueries: vi.fn() },
    apiRequest: vi.fn(),
    API_BASE: "http://localhost:3000",
}));

vi.mock("@/lib/distribution-data", () => ({
    TOP_CHANNELS: [
        { id: "1", code: "RETAIL", name: "Retail" },
        { id: "2", code: "ONLINE", name: "Online" },
    ],
    MT_SUB_CHANNELS: [
        { id: "3", code: "MT-A", name: "MT Sub A" },
        { id: "4", code: "MT-B", name: "MT Sub B" },
    ],
}));

vi.mock("@/lib/date-utils", () => ({
    addDays: (date: string, days: number) => {
        const d = new Date(date);
        d.setDate(d.getDate() + days);
        return d.toISOString().split("T")[0];
    },
    computeYear: (date: string) => new Date(date).getFullYear(),
}));

describe("useNetworkEntryForm", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("buildClusterCustomerChainMappings", () => {
        it("formats customer chain mappings into the expected flat payload structure", () => {
            const result = buildClusterCustomerChainMappings(
                {
                    Gujarat: {
                        CNC: ["CC-002"],
                    },
                    Maharashtra: {
                        "MT Retail": ["CC-001", "CC-003"],
                    },
                },
                [
                    {
                        cluster: "Gujarat",
                        subchannels: [{
                            subchannel: "CNC",
                            customer_chains: [{ id: 15, customer_chain_code: "CC-002", customer_chain_description: "D-Mart Avenue" }],
                        }],
                    },
                    {
                        cluster: "Maharashtra",
                        subchannels: [{
                            subchannel: "MT Retail",
                            customer_chains: [
                                { id: 13, customer_chain_code: "CC-001", customer_chain_description: "Reliance Retail" },
                                { id: 14, customer_chain_code: "CC-003", customer_chain_description: "Big Bazaar" },
                            ],
                        }],
                    },
                ]
            );

            expect(result).toEqual([
                {
                    cluster: "Gujarat",
                    subchannel: "CNC",
                    customer_chains: [{ id: 15, customer_chain_code: "CC-002", customer_chain_description: "D-Mart Avenue" }],
                },
                {
                    cluster: "Maharashtra",
                    subchannel: "MT Retail",
                    customer_chains: [
                        { id: 13, customer_chain_code: "CC-001", customer_chain_description: "Reliance Retail" },
                        { id: 14, customer_chain_code: "CC-003", customer_chain_description: "Big Bazaar" },
                    ],
                },
            ]);
        });

        it("includes the matching API id for each selected customer chain code", () => {
            const result = buildClusterCustomerChainMappings(
                {
                    Gujarat: {
                        CNC: ["CC-002"],
                    },
                },
                [
                    {
                        cluster: "Gujarat",
                        subchannels: [{
                            subchannel: "CNC",
                            customer_chains: [{ id: 15, customer_chain_code: "CC-002", customer_chain_description: "D-Mart Avenue" }],
                        }],
                    },
                ]
            );

            expect(result[0].customer_chains[0]).toEqual({
                id: 15,
                customer_chain_code: "CC-002",
                customer_chain_description: "D-Mart Avenue",
            });
        });
    });

    it("uses API customer chain values in the submit payload when customer chain data is provided", async () => {
        vi.mocked(apiRequest).mockResolvedValue({ success: true } as any);

        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                customerChainData: [
                    {
                        cluster: "APAC",
                        subchannels: [
                            {
                                subchannel: "RETAIL",
                                customer_chains: [
                                    { id: 125, customer_chain_code: "METRO", customer_chain_description: "CnC" },
                                    { id: 119, customer_chain_code: "NYKB", customer_chain_description: "Nykaa eB2B" },
                                ],
                            },
                        ],
                    },
                ],
            })
        );

        await waitFor(() => expect(result.current.form).not.toBeNull());

        act(() => {
            result.current.handleConfirmSubmit(
                mockClusters,
                undefined,
                undefined,
                undefined,
                undefined,
                undefined,
                { APAC: { RETAIL: ["125"] } }
            );
        });

        expect(apiRequest).toHaveBeenCalledWith(
            "PATCH",
            "/api/v1/cbu-listings/1",
            expect.objectContaining({
                cluster_customer_chain_mappings: [
                    {
                        cluster: "APAC",
                        subchannel: "MT Retail",
                        customer_chains: [
                            {
                                id: 125,
                                customer_chain_code: "METRO",
                                customer_chain_description: "CnC",
                            },
                        ],
                    },
                ],
            })
        );
    });

    describe("Initialization", () => {
        it("initializes with default state", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(result.current.activeTab).toBe("basic");
            expect(result.current.showConfirmDialog).toBe(false);
            expect(result.current.isPending).toBe(false);
        });

        it("returns all required properties", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(result.current).toHaveProperty("entry");
            expect(result.current).toHaveProperty("form");
            expect(result.current).toHaveProperty("isLoading");
            expect(result.current).toHaveProperty("updateField");
            expect(result.current).toHaveProperty("toggleArrayItem");
            expect(result.current).toHaveProperty("toggleGeoChannel");
            expect(result.current).toHaveProperty("setChannelMapping");
            expect(result.current).toHaveProperty("handleSubmit");
        });

        it("accepts custom options", () => {
            const customMap = { TestGeo: ["D1"] };
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    geographyDepotMap: customMap,
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(result.current.form).toBeDefined();
        });
    });

    describe("Form field updates", () => {
        it("updates a single field", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("brand", "BrandB");
            });

            expect(result.current.form?.brand).toBe("BrandB");
        });

        it("updates multiple fields independently", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("brand", "NewBrand");
                result.current.updateField("format", "NewFormat");
                result.current.updateField("cbuCode", "NEW-001");
            });

            expect(result.current.form?.brand).toBe("NewBrand");
            expect(result.current.form?.format).toBe("NewFormat");
            expect(result.current.form?.cbuCode).toBe("NEW-001");
        });
    });

    describe("Tab management", () => {
        it("toggles active tab", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.setActiveTab("sourcing");
            });

            expect(result.current.activeTab).toBe("sourcing");
        });

        it("toggles confirm dialog", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.setShowConfirmDialog(true);
            });

            expect(result.current.showConfirmDialog).toBe(true);

            act(() => {
                result.current.setShowConfirmDialog(false);
            });

            expect(result.current.showConfirmDialog).toBe(false);
        });

        it("shows a toast and does not open confirm dialog when relaunch CBU is activated without a predecessor code", async () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            await waitFor(() => expect(result.current.form).not.toBeNull());

            act(() => {
                result.current.updateField("typeOfNetwork", "REL-001");
                result.current.updateField("predecessorCode", "");
            });

            act(() => {
                result.current.handleSubmit({ preventDefault: vi.fn() } as any);
            });

            expect(toastMock).toHaveBeenCalledWith(expect.objectContaining({
                title: "Validation Failed",
                description: "You can't activate this CBU with no predecessor code",
                variant: "destructive",
            }));
            expect(result.current.showConfirmDialog).toBe(false);
            expect(result.current.activeTab).toBe("product");
        });
    });

    describe("Geography management", () => {
        it("adds geography", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    geographyDepotMap: {
                        APAC: ["SG", "HK"],
                        EMEA: ["UK", "DE"],
                    },
                })
            );

            act(() => {
                result.current.updateField("geography", []);
                result.current.toggleArrayItem("geography", "EMEA");
            });

            expect(result.current.form?.geography).toContain("EMEA");
        });

        it("removes geography", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
                result.current.toggleArrayItem("geography", "APAC");
            });

            expect(result.current.form?.geography).not.toContain("APAC");
        });

        it("cleans up depots when geography is removed", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    geographyDepotMap: {
                        APAC: ["SG", "HK"],
                        EMEA: ["UK", "DE"],
                    },
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
                result.current.updateField("depot", ["SG", "UK"]);
                result.current.toggleArrayItem("geography", "APAC");
            });

            expect(result.current.form?.depot).not.toContain("SG");
        });
    });

    describe("Depot management", () => {
        it("adds depot", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("depot", []);
                result.current.toggleArrayItem("depot", "HK");
            });

            expect(result.current.form?.depot).toContain("HK");
        });

        it("removes depot", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("depot", ["SG", "HK"]);
                result.current.toggleArrayItem("depot", "SG");
            });

            expect(result.current.form?.depot).not.toContain("SG");
            expect(result.current.form?.depot).toContain("HK");
        });

        it("toggles all depots", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.toggleAllDepots();
            });

            expect(result.current.form?.depot).toBeDefined();
        });
    });

    describe("Channel management", () => {
        it("toggles channel for a geography", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.setChannelMapping({ APAC: [] });
                result.current.toggleGeoChannel("APAC", "RETAIL");
            });

            expect(result.current.form?.channelMapping["APAC"]).toContain("RETAIL");
        });

        it("toggles all channels for a geography", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    topChannels: [
                        { id: "1", code: "RETAIL", name: "Retail" },
                        { id: "2", code: "ONLINE", name: "Online" },
                    ],
                })
            );

            act(() => {
                result.current.setChannelMapping({ APAC: [] });
                result.current.toggleAllGeoChannels("APAC");
            });

            expect((result.current.form?.channelMapping["APAC"] || []).length).toBeGreaterThan(0);
        });

        it("toggles column channel across all geographies", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
                result.current.setChannelMapping({ APAC: [], EMEA: [] });
                result.current.toggleColumnChannel("RETAIL");
            });

            expect(result.current.form?.channelMapping["APAC"]).toContain("RETAIL");
            expect(result.current.form?.channelMapping["EMEA"]).toContain("RETAIL");
        });

        it("toggles all columns for all geographies", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    topChannels: [
                        { id: "1", code: "RETAIL", name: "Retail" },
                        { id: "2", code: "ONLINE", name: "Online" },
                    ],
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
                result.current.setChannelMapping({ APAC: [], EMEA: [] });
                result.current.toggleAllColumnsAllGeos();
            });

            expect((result.current.form?.channelMapping["APAC"] || []).length).toBeGreaterThan(0);
            expect((result.current.form?.channelMapping["EMEA"] || []).length).toBeGreaterThan(0);
        });

        it("applies channels to all geographies from source", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
                result.current.setChannelMapping({
                    APAC: ["RETAIL"],
                    EMEA: [],
                });
                result.current.applyChannelsToAllGeos("APAC");
            });

            expect(result.current.form?.channelMapping["EMEA"]).toContain("RETAIL");
        });
    });

    describe("Channel mapping", () => {
        it("sets channel mapping", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            const newMapping = { APAC: ["RETAIL"], EMEA: ["ONLINE"] };

            act(() => {
                result.current.setChannelMapping(newMapping);
            });

            expect(result.current.form?.channelMapping).toEqual(newMapping);
        });

        it("derives channel array from mapping", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.setChannelMapping({ APAC: ["RETAIL", "ONLINE"] });
            });

            expect(result.current.form?.channel).toContain("RETAIL");
            expect(result.current.form?.channel).toContain("ONLINE");
        });
    });

    describe("Cluster management", () => {
        it("toggles all clusters - select all when none selected", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    geographyDepotMap: {
                        APAC: ["SG", "HK"],
                        EMEA: ["UK", "DE"],
                    },
                })
            );

            // Start with empty geographies
            act(() => {
                result.current.updateField("geography", []);
            });

            expect(result.current.allClustersSelected).toBe(false);

            // Toggle to select all
            act(() => {
                result.current.toggleAllClusters();
            });

            expect(result.current.form?.geography).toContain("APAC");
            expect(result.current.form?.geography).toContain("EMEA");
        });

        it("checks if all clusters are selected", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            // Initially only APAC is selected, so not all clusters are selected
            expect(result.current.allClustersSelected).toBe(false);

            // Update to select all clusters
            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
            });

            expect(result.current.allClustersSelected).toBe(true);
        });
    });

    describe("Computed properties", () => {
        it("computes year from created date", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(result.current.computedYear).toBe(2024);
        });

        it("determines all clusters selected", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC", "EMEA"]);
            });

            expect(result.current.allClustersSelected).toBe(true);
        });

        it("counts selected leaf channels", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                    topChannels: [
                        { id: "1", code: "RETAIL", name: "Retail" },
                        { id: "2", code: "ONLINE", name: "Online" },
                    ],
                })
            );

            act(() => {
                result.current.updateField("channel", ["RETAIL", "ONLINE"]);
            });

            expect(result.current.selectedLeafCount).toBe(2);
        });
    });

    describe("Selected values", () => {
        it("returns selected geographies", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("geography", ["APAC"]);
            });

            expect(result.current.selectedGeo).toContain("APAC");
        });

        it("returns selected channels", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("channel", ["RETAIL"]);
            });

            expect(result.current.selectedChannels).toContain("RETAIL");
        });

        it("returns selected depots", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            act(() => {
                result.current.updateField("depot", ["SG"]);
            });

            expect(result.current.selectedDepots).toContain("SG");
        });
    });

    describe("Handlers", () => {
        it("has handleSubmit function", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(typeof result.current.handleSubmit).toBe("function");
        });

        it("has handleConfirmSubmit function", () => {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(typeof result.current.handleConfirmSubmit).toBe("function");
        });

        it("invalidates lifecycle query after successful transition submit", async () => {
            vi.mocked(apiRequest).mockResolvedValue({ success: true } as any);

            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            await act(async () => {
                result.current.handleConfirmSubmit(mockClusters);
            });

            const invalidateQueries = vi.mocked(queryClient.invalidateQueries);
            expect(invalidateQueries).toHaveBeenCalledWith({
                queryKey: ["http://localhost:3000/api/v1/cbu-listings/lifecycle/1"],
            });
            expect(invalidateQueries).toHaveBeenCalledWith({
                queryKey: ["http://localhost:3000/api/v1/price-data/pricing-status/1"],
            });
        });
    });
});

describe("Draft status", () => {
    it("identifies draft status", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.isDraft).toBe(true);
    });
});

describe("Loading states", () => {
    it("returns false for isPending initially", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.isPending).toBe(false);
    });

    it("returns isLoading property", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(typeof result.current.isLoading).toBe("boolean");
    });
});

describe("Entry and pricing data", () => {
    it("returns entry data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.entry).toBeDefined();
        expect(result.current.entry?.cbuCode).toBe("CBU001");
    });

    it("returns pricing data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.pricingData).toBeDefined();
    });
});

describe("Distribution data", () => {
    it("returns distribution data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.distributionData).toBeDefined();
    });
});

describe("Navigation", () => {
    it("has navigate function", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(typeof result.current.navigate).toBe("function");
    });
});

describe("MT channel handling", () => {
    it("toggles MT channel across geographies", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                mtSubChannels: [
                    { id: "3", code: "MT-A", name: "MT Sub A" },
                    { id: "4", code: "MT-B", name: "MT Sub B" },
                ],
            })
        );

        act(() => {
            result.current.updateField("geography", ["APAC", "EMEA"]);
            result.current.setChannelMapping({ APAC: [], EMEA: [] });
            result.current.toggleColumnChannel("MT");
        });

        expect(result.current.form?.channelMapping["APAC"]).toBeDefined();
        expect(result.current.form?.channelMapping["EMEA"]).toBeDefined();
    });

    it("handles MT sub channel toggle for single geography", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                mtSubChannels: [
                    { id: "3", code: "MT-A", name: "MT Sub A" },
                    { id: "4", code: "MT-B", name: "MT Sub B" },
                ],
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: [] });
            result.current.toggleGeoChannel("APAC", "MT");
        });

        const mapping = result.current.form?.channelMapping["APAC"] || [];
        expect(mapping.length).toBeGreaterThan(0);
    });
});

describe("Channel auto-selection", () => {
    it("auto-selects single depot when geography added", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                geographyDepotMap: {
                    APAC: ["SG", "HK"],
                    SingleDepot: ["OnlyOne"],
                },
            })
        );

        act(() => {
            result.current.updateField("geography", []);
            result.current.toggleArrayItem("geography", "SingleDepot");
        });

        expect(result.current.form?.depot).toContain("OnlyOne");
    });
});

describe("All depots calculation", () => {
    it("determines if all depots are selected", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(typeof result.current.allDepotsSelected).toBe("boolean");
    });

    it("extracts depot codes correctly", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("depot", ["SG", "HK"]);
        });

        expect(result.current.selectedDepots).toContain("SG");
        expect(result.current.selectedDepots).toContain("HK");
    });
});

describe("Channel mapping updates", () => {
    it("updates channel array when mapping changes", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: ["RETAIL", "ONLINE"] });
        });

        expect(result.current.form?.channel).toContain("RETAIL");
        expect(result.current.form?.channel).toContain("ONLINE");
    });

    it("handles empty mapping", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.setChannelMapping({});
        });

        expect(result.current.form?.channel).toBeDefined();
    });
});

describe("Depot key handling", () => {
    it("formats depot keys correctly", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("depot", ["APAC::SG"]);
        });

        expect(result.current.selectedDepotKeys).toContain("APAC::SG");
    });
});

describe("Channel selection edge cases", () => {
    it("handles empty selected channels", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("channel", []);
        });

        expect(result.current.selectedChannels).toEqual([]);
    });

    it("toggles only one channel in mapping", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: ["RETAIL", "ONLINE"] });
            result.current.toggleGeoChannel("APAC", "RETAIL");
        });

        expect(result.current.form?.channelMapping["APAC"]).not.toContain("RETAIL");
        expect(result.current.form?.channelMapping["APAC"]).toContain("ONLINE");
    });
});

describe("Form state persistence", () => {
    it("preserves form state across multiple updates", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("brand", "Brand1");
        });

        const firstBrand = result.current.form?.brand;

        act(() => {
            result.current.updateField("format", "Format1");
        });

        expect(result.current.form?.brand).toBe(firstBrand);
        expect(result.current.form?.format).toBe("Format1");
    });
});

describe("Leaf channel count", () => {
    it("counts leaf channels correctly", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                topChannels: [
                    { id: "1", code: "RETAIL", name: "Retail" },
                    { id: "2", code: "ONLINE", name: "Online" },
                    { id: "5", code: "WHOLESALE", name: "Wholesale" },
                ],
            })
        );

        act(() => {
            result.current.updateField("channel", ["RETAIL", "ONLINE"]);
        });

        expect(result.current.selectedLeafCount).toBe(2);
    });
});

describe("Multiple geographies with multiple channels", () => {
    it("applies different channels to different geographies", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("geography", ["APAC", "EMEA"]);
            result.current.setChannelMapping({
                APAC: ["RETAIL"],
                EMEA: ["ONLINE"],
            });
        });

        expect(result.current.form?.channelMapping["APAC"]).toContain("RETAIL");
        expect(result.current.form?.channelMapping["EMEA"]).toContain("ONLINE");
    });
});

describe("State after form initialization", () => {
    it("initializes form from entry data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.form?.cbuCode).toBe("CBU001");
        expect(result.current.form?.networkStatus).toBe("Draft");
    });

    it("has correct initial channel mapping", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.form?.channelMapping).toBeDefined();
        expect(Object.keys(result.current.form?.channelMapping || {}).length).toBeGreaterThanOrEqual(0);
    });
});

describe("Empty data handling", () => {
    it("handles empty clusters array", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: [],
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.form).toBeDefined();
        // Even with empty clusters, the form will have data from mockEntry
        expect(Array.isArray(result.current.selectedGeo)).toBe(true);
    });

    it("handles empty channels data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: [],
            })
        );

        expect(result.current.form).toBeDefined();
    });
});

describe("Geometry changes with depot impact", () => {
    it("removes depot when associated geography is removed", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                geographyDepotMap: {
                    APAC: ["SG", "HK"],
                    EMEA: ["UK", "DE"],
                },
            })
        );

        act(() => {
            result.current.updateField("geography", ["APAC", "EMEA"]);
            result.current.updateField("depot", ["SG", "UK"]);
            result.current.toggleArrayItem("geography", "APAC");
        });

        expect(result.current.form?.geography).toContain("EMEA");
        expect(result.current.form?.depot).not.toContain("SG");
    });
});

describe("Form submission", () => {
    it("handles handleSubmit with mock event", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        const mockEvent = {
            preventDefault: vi.fn(),
        };

        expect(() => {
            result.current.handleSubmit(mockEvent as any);
        }).not.toThrow();
    });

    it("calls handleConfirmSubmit with parameters", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(() => {
            result.current.handleConfirmSubmit(mockClusters);
        }).not.toThrow();
    });

    it("calls handleAssigneeSubmit with assignee data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(() => {
            result.current.handleAssigneeSubmit("John", "john@example.com");
        }).not.toThrow();
    });
});

describe("Distribution data initialization", () => {
    it("loads distribution data when provided", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.distributionData).toBeDefined();
    });

    it("processes distribution data with clusters", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        // The hook should process distribution data when it changes
        expect(result.current.form).toBeDefined();
    });
});

describe("Form initialization from entry", () => {
    it("populates form with entry data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.form).toBeDefined();
        expect(result.current.form?.cbuCode).toBe("CBU001");
        expect(result.current.form?.networkStatus).toBe("Draft");
    });

    it("keeps network change date empty when not provided", () => {
        const originalNetworkChangeDate = mockEntry.networkChangeDate;
        (mockEntry as any).networkChangeDate = null;

        try {
            const { result } = renderHook(() =>
                useNetworkEntryForm({
                    clusters: mockClusters,
                    channelsData: mockChannelsData,
                })
            );

            expect(result.current.form?.networkChangeDate).toBeNull();
        } finally {
            (mockEntry as any).networkChangeDate = originalNetworkChangeDate;
        }
    });

    it("initializes production start date from entry data", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(result.current.form?.productionStart).toBe("2024-03-01");
    });
});

describe("Channel and depot validation", () => {
    it("validates that channels are properly mapped", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: ["RETAIL"] });
        });

        expect(result.current.channelMapping["APAC"]).toContain("RETAIL");
    });

    it("handles depot selection with key format", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        const key = "APAC::SG";
        act(() => {
            result.current.updateField("depot", [key]);
        });

        expect(result.current.selectedDepotKeys).toContain(key);
    });
});

describe("Field update edge cases", () => {
    it("handles undefined field values safely", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("brand", undefined as any);
        });

        expect(result.current.form?.brand).toBeUndefined();
    });

    it("maintains form structure when updating nested fields", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        const initialForm = { ...result.current.form };

        act(() => {
            result.current.setChannelMapping({ APAC: ["RETAIL"] });
        });

        expect(result.current.form?.cbuCode).toBe(initialForm?.cbuCode);
    });
});

describe("Cluster and depot interactions", () => {
    it("updates available depots when geographies change", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                geographyDepotMap: {
                    APAC: ["SG", "HK"],
                    EMEA: ["UK", "DE"],
                },
            })
        );

        act(() => {
            result.current.updateField("geography", ["APAC"]);
        });

        expect(result.current.selectedGeo).toContain("APAC");
    });

    it("maintains depot selection when possible", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("depot", ["SG", "HK"]);
        });

        expect(result.current.form?.depot.length).toBe(2);
    });
});

describe("Complex channel scenarios", () => {
    it("handles MT channel with all sub-channels", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                mtSubChannels: [
                    { id: "3", code: "MT-A", name: "MT Sub A" },
                    { id: "4", code: "MT-B", name: "MT Sub B" },
                    { id: "5", code: "MT-C", name: "MT Sub C" },
                ],
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: ["MT-A", "MT-B", "MT-C"] });
        });

        expect(result.current.form?.channelMapping["APAC"]).toBeDefined();
    });

    it("deselects all MT when one MT-sub is removed", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                mtSubChannels: [
                    { id: "3", code: "MT-A", name: "MT Sub A" },
                    { id: "4", code: "MT-B", name: "MT Sub B" },
                ],
            })
        );

        act(() => {
            result.current.setChannelMapping({ APAC: ["MT", "MT-A", "MT-B"] });
            result.current.toggleGeoChannel("APAC", "MT-A");
        });

        expect(result.current.form?.channelMapping["APAC"]).not.toContain("MT");
    });
});

describe("Advanced geography scenarios", () => {
    it("handles multiple geographies with mixed channels", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("geography", ["APAC", "EMEA"]);
            result.current.setChannelMapping({
                APAC: ["RETAIL"],
                EMEA: ["ONLINE"],
            });
            result.current.toggleColumnChannel("RETAIL");
        });

        expect(result.current.form?.channelMapping["APAC"]).toContain("RETAIL");
        expect(result.current.form?.channelMapping["EMEA"]).toContain("RETAIL");
    });

    it("handles depot keys with special format", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        const depotKey1 = "APAC::SG";
        const depotKey2 = "EMEA::UK";

        act(() => {
            result.current.updateField("depot", [depotKey1, depotKey2]);
        });

        expect(result.current.selectedDepotKeys).toContain(depotKey1);
        expect(result.current.selectedDepotKeys).toContain(depotKey2);
    });
});

describe("Form validation and constraints", () => {
    it("properly tracks form state changes", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        const originalCode = result.current.form?.cbuCode;

        act(() => {
            result.current.updateField("cbuCode", "NEW-CODE");
        });

        expect(result.current.form?.cbuCode).not.toBe(originalCode);
    });

    it("handles rapid successive updates", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        act(() => {
            result.current.updateField("brand", "Brand1");
            result.current.updateField("format", "Format1");
            result.current.updateField("brand", "Brand2");
            result.current.updateField("format", "Format2");
        });

        expect(result.current.form?.brand).toBe("Brand2");
        expect(result.current.form?.format).toBe("Format2");
    });
});

describe("Default values and options", () => {
    it("uses provided geography depot map", () => {
        const customMap = {
            CustomGeo: ["CustomDepot1", "CustomDepot2"],
        };

        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                geographyDepotMap: customMap,
            })
        );

        expect(result.current.form).toBeDefined();
    });

    it("uses provided top channels", () => {
        const customChannels = [
            { id: "10", code: "CUSTOM1", name: "Custom 1" },
            { id: "11", code: "CUSTOM2", name: "Custom 2" },
        ];

        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                topChannels: customChannels,
            })
        );

        expect(result.current.form).toBeDefined();
    });

    it("uses provided MT sub channels", () => {
        const customMTChannels = [
            { id: "20", code: "CUSTOM-MT-A", name: "Custom MT A" },
            { id: "21", code: "CUSTOM-MT-B", name: "Custom MT B" },
        ];

        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                mtSubChannels: customMTChannels,
            })
        );

        expect(result.current.form).toBeDefined();
    });
});

describe("Return value properties", () => {
    it("returns all necessary handler functions", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(typeof result.current.updateField).toBe("function");
        expect(typeof result.current.toggleArrayItem).toBe("function");
        expect(typeof result.current.toggleGeoChannel).toBe("function");
        expect(typeof result.current.toggleAllGeoChannels).toBe("function");
        expect(typeof result.current.toggleColumnChannel).toBe("function");
        expect(typeof result.current.toggleAllColumnsAllGeos).toBe("function");
        expect(typeof result.current.applyChannelsToAllGeos).toBe("function");
        expect(typeof result.current.setChannelMapping).toBe("function");
        expect(typeof result.current.toggleAllClusters).toBe("function");
        expect(typeof result.current.toggleAllDepots).toBe("function");
    });

    it("returns all state variables", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
            })
        );

        expect(typeof result.current.entry).not.toBeUndefined();
        expect(typeof result.current.form).not.toBeUndefined();
        expect(typeof result.current.activeTab).toBe("string");
        expect(typeof result.current.showConfirmDialog).toBe("boolean");
        expect(typeof result.current.channelMapping).toBe("object");
        expect(typeof result.current.allClustersSelected).toBe("boolean");
        expect(typeof result.current.allDepotsSelected).toBe("boolean");
    });
});

describe("Depot initialization from distribution data", () => {
    it("initializes depot when not initialized and previous depot is empty", () => {
        const { result } = renderHook(() =>
            useNetworkEntryForm({
                clusters: mockClusters,
                channelsData: mockChannelsData,
                geographyDepotMap: {
                    APAC: ["SG", "HK"],
                },
            })
        );

        // Ensure depot starts empty
        act(() => {
            result.current.updateField("depot", []);
        });

        // Observable result proves block executed
        expect(result.current.form?.depot).toEqual(["APAC::SG"]);
    });
});
