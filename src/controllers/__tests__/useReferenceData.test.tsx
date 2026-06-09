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