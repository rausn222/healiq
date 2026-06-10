import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
    useReferenceData,
    useAddChannelMutation,
    useAddDepotMutation,
    useAddClusterMutation,
    useAddChangeTypeMutation,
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
    addDepot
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

beforeEach(() => {
    vi.clearAllMocks();

    (useQueryClient as any).mockReturnValue({
        invalidateQueries: mockInvalidate,
    });

    (useToast as any).mockReturnValue({
        toast: mockToast,
    });
});

// --------------------
// useReferenceData
// --------------------
describe("useReferenceData", () => {
    it("returns default empty data", () => {
        (useQuery as any).mockReturnValue({ data: [], isLoading: false });

        const { result } = renderHook(() => useReferenceData());

        expect(result.current.channels).toEqual([]);
        expect(result.current.depots).toEqual([]);
        expect(result.current.isLoading).toBe(false);
    });

    it("builds geographyDepotMap correctly", () => {
        (useQuery as any).mockReturnValue({
            data: [
                { cluster_id: "c1", depot_id: "d1" },
                { cluster_id: "c1", depot_id: "d2" },
            ],
            isLoading: false,
        });

        const { result } = renderHook(() => useReferenceData());

        expect(result.current.geographyDepotMap["c1"]).toEqual(["d1", "d2"]);
    });

    it("sets loading true when any query loading", () => {
        (useQuery as any)
            .mockReturnValueOnce({ data: [], isLoading: true }) // first query loading
            .mockReturnValue({ data: [], isLoading: false });

        const { result } = renderHook(() => useReferenceData());

        expect(result.current.isLoading).toBe(true);
    });
});

// --------------------
// Mutation Hooks
// --------------------
describe("mutation hooks", () => {
    it("useAddChannelMutation invalidates queries", () => {
        (useMutation as any).mockImplementation(({ onSuccess }) => {
            onSuccess();
            return {};
        });

        renderHook(() => useAddChannelMutation());

        expect(mockInvalidate).toHaveBeenCalled();
    });

    it("useAddDepotMutation invalidates queries", () => {
        (useMutation as any).mockImplementation(({ onSuccess }) => {
            onSuccess();
            return {};
        });

        renderHook(() => useAddDepotMutation());

        expect(mockInvalidate).toHaveBeenCalled();
    });

    it("useAddClusterMutation invalidates queries", () => {
        (useMutation as any).mockImplementation(({ onSuccess }) => {
            onSuccess();
            return {};
        });

        renderHook(() => useAddClusterMutation());

        expect(mockInvalidate).toHaveBeenCalled();
    });

    it("useAddChangeTypeMutation invalidates queries", () => {
        (useMutation as any).mockImplementation(({ onSuccess }) => {
            onSuccess();
            return {};
        });

        renderHook(() => useAddChangeTypeMutation());

        expect(mockInvalidate).toHaveBeenCalled();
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

    it("handles success flow", () => {
        const { result } = renderHook(() =>
            useAddEntityHandler(baseConfig)
        );

        act(() => {
            result.current.handleSuccess();
        });

        expect(mockToast).toHaveBeenCalled();
        expect(baseConfig.onOpenChange).toHaveBeenCalledWith(false);
        expect(baseConfig.resetState).toHaveBeenCalled();
    });

    it("handles unauthorized error", () => {
        const { result } = renderHook(() =>
            useAddEntityHandler(baseConfig)
        );

        act(() => {
            result.current.handleError(
                new APIError("Unauthorized", 401)
            );
        });

        expect(baseConfig.navigate).toHaveBeenCalledWith("/");
        expect(baseConfig.onOpenChange).toHaveBeenCalledWith(false);
    });

    it("handles normal error", () => {
        const { result } = renderHook(() =>
            useAddEntityHandler(baseConfig)
        );

        act(() => {
            result.current.handleError(new Error("Something failed"));
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Error",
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

describe("createAdd*MutationFn", () => {
    it("returns addDepot function", () => {
        const fn = createAddDepotMutationFn();

        expect(typeof fn).toBe("function");
    });

    it("returns addChannel function", () => {
        const fn = createAddChannelMutationFn();

        expect(typeof fn).toBe("function");
    });

    it("returns addChangeType function", () => {
        const fn = createAddChangeTypeMutationFn();

        expect(typeof fn).toBe("function");
    });

    it("returns addCluster function", () => {
        const fn = createAddClusterMutationFn();

        expect(typeof fn).toBe("function");
    });
});

// mock global fetch once
const fetchMock = vi.fn();
globalThis.fetch = fetchMock as any;

describe("addCluster", () => {
    const mockData = {
        cluster_code: "C001",
        cluster_name: "Test Cluster",
        state_codes: ["KL"],
        depot_codes: ["D1"],
        attachment: "file",
    };

    beforeEach(() => {
        fetchMock.mockReset(); // better than clearAllMocks for fetch

        vi.spyOn(Storage.prototype, "getItem").mockReturnValue("mock-token");
    });

    it("should call API and return response on success", async () => {
        fetchMock.mockResolvedValue({
            ok: true,
            json: vi.fn().mockResolvedValue({ success: true }),
        });

        const result = await addCluster(mockData);

        expect(fetchMock).toHaveBeenCalledWith(
            "/api/api/v1/master-data/clusters", // FIXED URL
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

        await expect(addCluster(mockData)).rejects.toMatchObject({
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

        await expect(addCluster(mockData)).rejects.toMatchObject({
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

        await expect(addCluster(mockData)).rejects.toMatchObject({
            message: "Custom API error",
            statusCode: 422
        });
    });
});

describe("addChangeType", () => {
  const mockData = {
    network_type_code: "NT001",
    network_type_name: "Retail",
    category: "Primary",
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();

    vi.spyOn(Storage.prototype, "getItem").mockReturnValue("mock-token");
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addChangeType(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/network-types", //API_BASE + path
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

    await expect(addChangeType(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addChangeType(mockData)).rejects.toMatchObject({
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

    await expect(addChangeType(mockData)).rejects.toMatchObject({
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

    await expect(addChangeType(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addChangeType(mockData)).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

describe("addChannel", () => {
  const mockData = {
    channel_code: "CH001",
    channel_name: "Retail",
    parent_id: null,
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();

    vi.spyOn(Storage.prototype, "getItem").mockReturnValue("mock-token");
  });

  it("should call API and return response on success", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({ success: true }),
    });

    const result = await addChannel(mockData);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/api/v1/master-data/channels", // API_BASE + path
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

    await expect(addChannel(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addChannel(mockData)).rejects.toMatchObject({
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

    await expect(addChannel(mockData)).rejects.toMatchObject({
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

    await expect(addChannel(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addChannel(mockData)).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});

describe("addDepot", () => {
  const mockData = {
    depot_code: "D001",
    depot_name: "Main Depot",
    cluster_id: "C1",
    attachment: "file",
  };

  beforeEach(() => {
    fetchMock.mockReset();

    vi.spyOn(Storage.prototype, "getItem").mockReturnValue("mock-token");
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

    await expect(addDepot(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addDepot(mockData)).rejects.toMatchObject({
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

    await expect(addDepot(mockData)).rejects.toMatchObject({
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

    await expect(addDepot(mockData)).rejects.toBeInstanceOf(APIError);

    await expect(addDepot(mockData)).rejects.toMatchObject({
      message: "Custom API error",
      statusCode: 422,
    });
  });
});