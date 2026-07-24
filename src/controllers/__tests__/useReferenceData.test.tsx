import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  useReferenceData,
  useAddChannelMutation,
  useAddDepotMutation,
  useAddClusterMutation,
  useAddChangeTypeMutation,
  useMapDepotMutation,
  useAddEntityHandler,
  createStatesQuery,
  APIError,
  createAddDepotMutationFn,
  createAddChannelMutationFn,
  createAddChangeTypeMutationFn,
  createAddClusterMutationFn,
  addCluster,
  addChangeType,
  addChannel,
  addDepot,
  mapDepot,
} from "../useReferenceData";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

// --------------------
// Mocks
// --------------------
vi.mock("@tanstack/react-query", async () => {
  const actual = await vi.importActual("@tanstack/react-query");

  return {
    ...actual,
    useQuery: vi.fn(),
    useMutation: vi.fn(),
    useQueryClient: vi.fn(),
  };
});

vi.mock("@/hooks/use-toast", () => ({
  useToast: vi.fn(),
}));

vi.mock("@/lib/constants", () => ({
  createMasterQuery: (url: string, fn: any) => ({
    queryKey: [url],
    queryFn: () => fn([]),
  }),
}));

vi.mock("@/lib/queryClient", () => ({
  API_BASE: "/api",
}));

// --------------------
// Setup
// --------------------
const mockInvalidate = vi.fn();
const mockToast = vi.fn();
const fetchMock = vi.fn();

globalThis.fetch = fetchMock as any;

const mockUseQuery = useQuery as unknown as ReturnType<typeof vi.fn>;
const mockUseMutation = useMutation as unknown as ReturnType<typeof vi.fn>;
const mockUseQueryClient = useQueryClient as unknown as ReturnType<typeof vi.fn>;
const mockUseToast = useToast as unknown as ReturnType<typeof vi.fn>;

const mockReferenceDataQueries = ({
  channels = [],
  clusters = [],
  depots = [],
  clustersListAll = [],
  networkChangeTypes = [],
  auditLogs = [],
  customerChains = [],
  loadingIndex = -1,
}: {
  channels?: any[];
  clusters?: any[];
  depots?: any[];
  clustersListAll?: any[];
  networkChangeTypes?: any[];
  auditLogs?: any[];
  customerChains?: any[];
  loadingIndex?: number;
} = {}) => {
  const queryData = [
    channels,
    clusters,
    depots,
    clustersListAll,
    networkChangeTypes,
    auditLogs,
    customerChains,
  ];

  queryData.forEach((data, index) => {
    mockUseQuery.mockReturnValueOnce({
      data,
      isLoading: index === loadingIndex,
    });
  });
};

beforeEach(() => {
  vi.clearAllMocks();

  mockUseQueryClient.mockReturnValue({
    invalidateQueries: mockInvalidate,
  });

  mockUseToast.mockReturnValue({
    toast: mockToast,
  });

  vi.spyOn(Storage.prototype, "getItem").mockReturnValue("mock-token");
});

// --------------------
// useReferenceData
// --------------------
describe("useReferenceData", () => {
  it("returns default empty data", () => {
    mockReferenceDataQueries();

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.channels).toEqual([]);
    expect(result.current.clusters).toEqual([]);
    expect(result.current.clustersListAll).toEqual([]);
    expect(result.current.depots).toEqual([]);
    expect(result.current.networkChangeTypes).toEqual([]);
    expect(result.current.auditLogs).toEqual([]);
    expect(result.current.customerChains).toEqual([]);
    expect(result.current.geographyDepotMap).toEqual({});
    expect(result.current.topChannels).toEqual([]);
    expect(result.current.mtSubChannels).toEqual([]);
    expect(result.current.leafChannels).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("builds geographyDepotMap correctly from depots", () => {
    mockReferenceDataQueries({
      depots: [
        { cluster_id: "c1", depot_id: "d1" },
        { cluster_id: "c1", depot_id: "d2" },
        { cluster_id: "c2", depot_id: "d3" },
        { cluster_id: null, depot_id: "d4" },
      ],
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.geographyDepotMap).toEqual({
      c1: ["d1", "d2"],
      c2: ["d3"],
    });
  });

  it("sets loading true when any query is loading", () => {
    mockReferenceDataQueries({
      loadingIndex: 0,
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.isLoading).toBe(true);
  });

  it("sets loading true when customer chain query is loading", () => {
    mockReferenceDataQueries({
      loadingIndex: 6,
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.isLoading).toBe(true);
  });

  it("returns customerChains data", () => {
    const customerChains = [
      {
        cluster: "Rajasthan",
        subchannels: [
          {
            subchannel: "GT",
            customer_chains: [
              {
                id: 1,
                customer_chain_code: "CUST001",
                customer_chain_description: "Customer 1",
                customer_chain_name: "Customer One",
              },
            ],
          },
        ],
      },
    ];

    mockReferenceDataQueries({
      customerChains,
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.customerChains).toEqual(customerChains);
  });
});

// --------------------
// Mutation Hooks
// --------------------
describe("mutation hooks", () => {
  beforeEach(() => {
    mockUseMutation.mockImplementation(({ onSuccess }) => {
      onSuccess?.();
      return {};
    });
  });

  it("useAddChannelMutation invalidates channel query", () => {
    renderHook(() => useAddChannelMutation());

    expect(mockInvalidate).toHaveBeenCalledWith({
      queryKey: ["/api/api/v1/master-data/channels"],
    });
  });

  it("useAddDepotMutation invalidates depot query", () => {
    renderHook(() => useAddDepotMutation());

    expect(mockInvalidate).toHaveBeenCalledWith({
      queryKey: ["/api/api/v1/master-data/depots"],
    });
  });

  it("useAddClusterMutation invalidates cluster query", () => {
    renderHook(() => useAddClusterMutation());

    expect(mockInvalidate).toHaveBeenCalledWith({
      queryKey: ["/api/api/v1/master-data/clusters"],
    });
  });

  it("useAddChangeTypeMutation invalidates network type query", () => {
    renderHook(() => useAddChangeTypeMutation());

    expect(mockInvalidate).toHaveBeenCalledWith({
      queryKey: ["/api/api/v1/master-data/network-types"],
    });
  });

  it("useMapDepotMutation invalidates depot query", () => {
    renderHook(() => useMapDepotMutation());

    expect(mockInvalidate).toHaveBeenCalledWith({
      queryKey: ["/api/api/v1/master-data/depots"],
    });
  });
});

// --------------------
// useAddEntityHandler
// --------------------
describe("useAddEntityHandler", () => {
  const baseConfig = {
    entityName: "Depot",
    onOpenChange: vi.fn(),
    resetState: vi.fn(),
    navigate: vi.fn(),
  };

  beforeEach(() => {
    baseConfig.onOpenChange.mockClear();
    baseConfig.resetState.mockClear();
    baseConfig.navigate.mockClear();
  });

  it("handles success flow", () => {
    const { result } = renderHook(() => useAddEntityHandler(baseConfig));

    act(() => {
      result.current.handleSuccess();
    });

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Success",
        description: "Depot has been added successfully.",
        variant: "default",
        className: "bg-emerald-400 text-white border-emerald-500",
      })
    );
    expect(baseConfig.onOpenChange).toHaveBeenCalledWith(false);
    expect(baseConfig.resetState).toHaveBeenCalled();
  });

  it("handles unauthorized error", () => {
    const { result } = renderHook(() => useAddEntityHandler(baseConfig));

    act(() => {
      result.current.handleError(new APIError("Unauthorized", 401));
    });

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Add depot failed",
        description: "Unauthorized. Please login again.",
        variant: "destructive",
      })
    );
    expect(baseConfig.navigate).toHaveBeenCalledWith("/");
    expect(baseConfig.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("handles normal error", () => {
    const { result } = renderHook(() => useAddEntityHandler(baseConfig));

    act(() => {
      result.current.handleError(new Error("Something failed"));
    });

    expect(mockToast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Error",
        description: "Something failed",
        variant: "destructive",
      })
    );
  });
});

// --------------------
// createStatesQuery
// --------------------
describe("createStatesQuery", () => {
  it("maps API state data correctly", async () => {
    const query = createStatesQuery();

    const result = await query.queryFn();

    expect(result).toEqual([]);
  });
});

// --------------------
// createAdd*MutationFn
// --------------------
describe("createAdd*MutationFn", () => {
  it("returns addDepot function", () => {
    const fn = createAddDepotMutationFn();

    expect(fn).toBe(addDepot);
  });

  it("returns addChannel function", () => {
    const fn = createAddChannelMutationFn();

    expect(fn).toBe(addChannel);
  });

  it("returns addChangeType function", () => {
    const fn = createAddChangeTypeMutationFn();

    expect(fn).toBe(addChangeType);
  });

  it("returns addCluster function", () => {
    const fn = createAddClusterMutationFn();

    expect(fn).toBe(addCluster);
  });
});

// --------------------
// addCluster
// --------------------
describe("addCluster", () => {
  const mockData = {
    cluster_code: "C001",
    cluster_name: "Test Cluster",
    state_codes: ["KL"],
    depot_codes: ["D1"],
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addCluster(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/clusters",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer mock-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockData),
      }
    );

    expect(result).toEqual({ success: true });
  });

  it("should throw APIError with backend message", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({
        error: { message: "Cluster already exists" },
      }),
    });

    const promise = addCluster(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Cluster already exists",
      statusCode: 400,
    });
  });

  it("should throw default APIError if JSON parsing fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("invalid json")),
    });

    const promise = addCluster(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Failed to add cluster",
      statusCode: 500,
    });
  });

  it("should rethrow APIError if thrown inside try", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockImplementation(() => {
        throw new APIError("Custom API error", 422);
      }),
    });

    const promise = addCluster(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

// --------------------
// addChangeType
// --------------------
describe("addChangeType", () => {
  const mockData = {
    network_type_code: "NT001",
    network_type_name: "Retail",
    category: "Primary",
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addChangeType(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/network-types",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer mock-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockData),
      }
    );

    expect(result).toEqual({ success: true });
  });

  it("should throw APIError with backend message", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({
        error: { message: "Change type already exists" },
      }),
    });

    const promise = addChangeType(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Change type already exists",
      statusCode: 400,
    });
  });

  it("should throw default APIError if JSON parsing fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("invalid json")),
    });

    const promise = addChangeType(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Failed to add change type",
      statusCode: 500,
    });
  });

  it("should rethrow APIError if already thrown", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockImplementation(() => {
        throw new APIError("Custom API error", 422);
      }),
    });

    const promise = addChangeType(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

// --------------------
// addChannel
// --------------------
describe("addChannel", () => {
  const mockData = {
    channel_code: "CH001",
    channel_name: "Retail",
    parent_id: null,
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addChannel(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/channels",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer mock-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockData),
      }
    );

    expect(result).toEqual({ success: true });
  });

  it("should throw APIError with backend message", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({
        error: { message: "Channel already exists" },
      }),
    });

    const promise = addChannel(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Channel already exists",
      statusCode: 400,
    });
  });

  it("should throw default APIError if JSON parsing fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("invalid json")),
    });

    const promise = addChannel(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Failed to add channel",
      statusCode: 500,
    });
  });

  it("should rethrow APIError if already thrown inside try", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockImplementation(() => {
        throw new APIError("Custom API error", 422);
      }),
    });

    const promise = addChannel(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

// --------------------
// addDepot
// --------------------
describe("addDepot", () => {
  const mockData = {
    depot_code: "D001",
    depot_name: "Main Depot",
    cluster_id: "C1",
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addDepot(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/depots",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer mock-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockData),
      }
    );

    expect(result).toEqual({ success: true });
  });

  it("should throw APIError with backend message", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({
        error: { message: "Depot already exists" },
      }),
    });

    const promise = addDepot(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Depot already exists",
      statusCode: 400,
    });
  });

  it("should throw default APIError if JSON parsing fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("invalid json")),
    });

    const promise = addDepot(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Failed to add depot",
      statusCode: 500,
    });
  });

  it("should rethrow APIError if already thrown inside try", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 422,
      json: vi.fn().mockImplementation(() => {
        throw new APIError("Custom API error", 422);
      }),
    });

    const promise = addDepot(mockData);

    await expect(promise).rejects.toBeInstanceOf(APIError);
    await expect(promise).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

// --------------------
// mapDepot
// --------------------
describe("mapDepot", () => {
  const mockData = {
    depot_id: "D001",
    cluster_ids: ["C1", "C2"],
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();
  });

  it("calls PATCH endpoint and returns response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await mapDepot(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/depots/map-clusters",
      {
        method: "PATCH",
        headers: {
          Authorization: "Bearer mock-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(mockData),
      }
    );

    expect(result).toEqual({ success: true });
  });

  it("throws APIError with backend message on failure", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 400,
      json: vi.fn().mockResolvedValue({
        error: { message: "Mapping failed" },
      }),
    });

    const promise = mapDepot(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Mapping failed",
      statusCode: 400,
    });
  });

  it("throws default APIError if JSON parsing fails", async () => {
    fetchMock.mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockRejectedValue(new Error("bad json")),
    });

    const promise = mapDepot(mockData);

    await expect(promise).rejects.toMatchObject({
      message: "Failed to map depot to clusters",
      statusCode: 500,
    });
  });
});

// --------------------
// topChannels / mtSubChannels derived data
// --------------------
describe("useReferenceData — derived channel data", () => {
  it("computes topChannels excluding MT and inactive channels", () => {
    mockReferenceDataQueries({
      channels: [
        {
          code: "TT",
          type: "Traditional",
          isActive: true,
          parentCode: null,
        },
        {
          code: "MT",
          type: "Modern Trade",
          isActive: true,
          parentCode: null,
        },
        {
          code: "CORE",
          type: "Core",
          isActive: false,
          parentCode: null,
        },
        {
          code: "MT1",
          type: "Modern Trade",
          isActive: true,
          parentCode: "MT",
        },
      ],
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.topChannels).toEqual([
      {
        code: "TT",
        type: "Traditional",
      },
    ]);
  });

  it("computes mtSubChannels for channels with parentCode === MT", () => {
    mockReferenceDataQueries({
      channels: [
        {
          code: "MT1",
          type: "Modern Trade",
          isActive: true,
          parentCode: "MT",
        },
        {
          code: "MT2",
          type: "Modern Trade",
          isActive: true,
          parentCode: "MT",
        },
        {
          code: "TT",
          type: "Traditional",
          isActive: true,
          parentCode: null,
        },
      ],
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.mtSubChannels).toEqual([
      {
        code: "MT1",
        type: "Modern Trade",
        parent: "MT",
      },
      {
        code: "MT2",
        type: "Modern Trade",
        parent: "MT",
      },
    ]);
  });

  it("combines topChannels and mtSubChannels into leafChannels", () => {
    mockReferenceDataQueries({
      channels: [
        {
          code: "TT",
          type: "Traditional",
          isActive: true,
          parentCode: null,
        },
        {
          code: "MT1",
          type: "Modern Trade",
          isActive: true,
          parentCode: "MT",
        },
      ],
    });

    const { result } = renderHook(() => useReferenceData());

    expect(result.current.leafChannels).toEqual([
      {
        code: "TT",
        type: "Traditional",
      },
      {
        code: "MT1",
        type: "Modern Trade",
        parent: "MT",
      },
    ]);
  });
});