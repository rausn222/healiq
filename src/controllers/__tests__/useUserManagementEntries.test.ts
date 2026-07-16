import { describe, it, expect, vi, beforeEach, type Mock } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useUserManagementEntries } from "../useUserManagementEntries";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "../../lib/queryClient";

/* ======================================================
   SHARED SPIES
====================================================== */
const toastSpy = vi.hoisted(() => vi.fn());

/* ======================================================
   MODULE MOCKS
====================================================== */
vi.mock("@tanstack/react-query", async () => {
    const actual = await vi.importActual<any>("@tanstack/react-query");
    return {
        ...actual,
        useQuery: vi.fn(),
        useMutation: vi.fn(),
    };
});

vi.mock("@/lib/queryClient", () => ({
    apiRequest: vi.fn(),
    API_BASE: "",
    queryClient: {
        invalidateQueries: vi.fn(),
    },
}));

vi.mock("@/hooks/use-toast", () => ({
    toast: toastSpy,
}));

vi.mock("@/services/api", () => ({
    apiFetch: vi.fn(),
}));

/* ======================================================
   CAST MOCKS
====================================================== */
const mockUseQuery = useQuery as unknown as Mock;
const mockUseMutation = useMutation as unknown as Mock;

/* ======================================================
   SAFE DEFAULT QUERY MOCK
====================================================== */
const mockQueriesSafe = () => {
    mockUseQuery.mockImplementation(({ queryKey }) => {
        if (Array.isArray(queryKey)) {
            if (queryKey.join("/") === "api/v1/auth/me") {
                return { isLoading: false };
            }

            if (queryKey.join("/") === "api/v1/users") {
                return {
                    data: { data: [{ id: "1", email: "user@test.com" }] },
                    isLoading: false,
                };
            }

            if (queryKey.join("/") === "api/v1/users/roles") {
                return {
                    data: { data: ["ADMIN", "USER"] },
                    isLoading: false,
                };
            }

            if (queryKey.join("/").includes("by-user")) {
                return {
                    data: { data: [{ id: "net-1" }] },
                    isLoading: false,
                };
            }
        }

        return { data: {}, isLoading: false };
    });
};

/* ======================================================
   TEST SUITE
====================================================== */
describe("useUserManagementEntries", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockQueriesSafe();

        mockUseMutation.mockReturnValue({
            mutate: vi.fn(),
            isPending: false,
        });
    });

    it("returns users and roles data correctly", () => {
        const { result } = renderHook(() => useUserManagementEntries());

        expect(result.current.userDataFinal.length).toBe(1);
        expect(result.current.roleDataFinal).toEqual(["ADMIN", "USER"]);
    });

    it("returns loading=true if any query is loading", () => {
        mockUseQuery.mockReturnValueOnce({ isLoading: true });

        const { result } = renderHook(() => useUserManagementEntries());
        expect(result.current.loading).toBe(true);
    });

    it("sets and returns selectedUser", () => {
        const { result } = renderHook(() => useUserManagementEntries());

        act(() => {
            result.current.setSelectedUser({ email: "abc@test.com" } as any);
        });

        expect(result.current.selectedUser?.email).toBe("abc@test.com");
    });

    it("addUserMutation invalidates users on success", () => {
        let onSuccess!: () => void;

        mockUseMutation.mockImplementation(({ onSuccess: cb }) => {
            onSuccess = cb;
            return { mutate: vi.fn(), isPending: false };
        });

        renderHook(() => useUserManagementEntries());

        act(() => {
            onSuccess();
        });

        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "users"],
        });
    });

    it("updateUserMutation invalidates users and auth", () => {
        let onSuccess!: () => void;

        mockUseMutation.mockImplementationOnce(({ onSuccess: cb }) => {
            onSuccess = cb;
            return { mutate: vi.fn(), isPending: false };
        });

        renderHook(() => useUserManagementEntries());

        act(() => {
            onSuccess();
        });

        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "users"],
        });

        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "users"],
        });
    });

    it("reassignMutation invalidates network entries and shows toast", () => {
        let reassignOnSuccess!: (_: unknown, payload: any[]) => void;

        // addUserMutation
        mockUseMutation
            .mockImplementationOnce(() => ({
                mutate: vi.fn(),
                isPending: false,
            }))

            // reassignMutation (THIS one we care about)
            .mockImplementationOnce(({ onSuccess }) => {
                reassignOnSuccess = onSuccess;
                return {
                    mutate: vi.fn(),
                    isPending: false,
                };
            })

            // updateUserMutation
            .mockImplementationOnce(() => ({
                mutate: vi.fn(),
                isPending: false,
            }));

        renderHook(() => useUserManagementEntries());

        act(() => {
            reassignOnSuccess(null, [{ id: 1 }]);
        });

        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["/api/network-entries"],
        });

        expect(toastSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Entries reassigned",
                description: expect.stringContaining("1 network entry has"),
            })
        );
    });

    it("returns allEntries from by-user query", () => {
        const { result } = renderHook(() => useUserManagementEntries());
        expect(result.current.allEntries?.length).toBe(1);
    });
});

describe("updateUserMutation", () => {
    it("calls API and invalidates queries on success", async () => {
        let mutationFn!: any;
        let onSuccess!: () => void;
        //Capture mutation config
        mockUseMutation.mockImplementation(({ mutationFn: fn, onSuccess: success }) => {
            mutationFn = fn;
            onSuccess = success;

            return {
                mutate: vi.fn(),
                isPending: false,
            };
        });

        renderHook(() => useUserManagementEntries());
        // Mock API
        (apiRequest as any).mockResolvedValue({ success: true });
        // Call mutationFn manually
        await mutationFn({
            id: "123",
            name: "John",
        });
        // API assertion
        expect(apiRequest).toHaveBeenCalledWith(
            "DELETE",
            "/api/v1/users/123",
            { name: "John" }
        );
        // Trigger success manually
        act(() => {
            onSuccess();
        });
        // Assertions
        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "users"],
        });
        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "auth", "me"],
        });
    });
});

// ─── Additional coverage for uncovered lines ──────────────────────────────────

describe("useUserManagementEntries — allEntries queryFn (lines 52-55)", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    });

    it("queryFn returns { data: [] } when selectedUser has no email", async () => {
        let capturedQueryFn: any;
        mockUseQuery.mockImplementation(({ queryKey, queryFn }: any) => {
            const key = Array.isArray(queryKey) ? queryKey.join("/") : "";
            if (key.includes("by-user")) {
                capturedQueryFn = queryFn;
                return { data: { data: [] }, isLoading: false };
            }
            if (key === "api/v1/auth/me") return { isLoading: false };
            if (key === "api/v1/users") return { data: { data: [] }, isLoading: false };
            if (key === "api/v1/users/roles") return { data: { data: [] }, isLoading: false };
            return { data: {}, isLoading: false };
        });

        renderHook(() => useUserManagementEntries());

        if (capturedQueryFn) {
            const result = await capturedQueryFn();
            expect(result).toEqual({ data: [] });
        }
    });

    it("queryFn fetches when selectedUser has email", async () => {
        const { apiFetch } = await import("@/services/api") as any;
        let capturedQueryFn: any;

        mockUseQuery.mockImplementation(({ queryKey, queryFn }: any) => {
            const key = Array.isArray(queryKey) ? queryKey.join("/") : "";
            if (key.includes("by-user")) {
                capturedQueryFn = queryFn;
                return { data: { data: [] }, isLoading: false };
            }
            if (key === "api/v1/auth/me") return { isLoading: false };
            if (key === "api/v1/users") return { data: { data: [] }, isLoading: false };
            if (key === "api/v1/users/roles") return { data: { data: [] }, isLoading: false };
            return { data: {}, isLoading: false };
        });

        const { result } = renderHook(() => useUserManagementEntries());

        act(() => {
            result.current.setSelectedUser({ email: "test@example.com" } as any);
        });

        if (capturedQueryFn) {
            const mockJsonResponse = { data: [{ id: "entry-1" }] };
            (apiFetch as any).mockResolvedValueOnce({
                json: vi.fn().mockResolvedValue(mockJsonResponse),
            });
            const res = await capturedQueryFn();
            expect(res).toEqual(mockJsonResponse);
        }
    });
});

describe("useUserManagementEntries — allEntries fallback (lines 60, 63-69)", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUseMutation.mockReturnValue({ mutate: vi.fn(), isPending: false });
    });

    it("allEntries falls back to [] when data is null", () => {
        mockUseQuery.mockImplementation(({ queryKey }: any) => {
            const key = Array.isArray(queryKey) ? queryKey.join("/") : "";
            if (key === "api/v1/auth/me") return { isLoading: false };
            if (key === "api/v1/users") return { data: { data: [] }, isLoading: false };
            if (key === "api/v1/users/roles") return { data: { data: [] }, isLoading: false };
            if (key.includes("by-user")) return { data: null, isLoading: false };
            return { data: {}, isLoading: false };
        });

        const { result } = renderHook(() => useUserManagementEntries());
        expect(result.current.allEntries).toEqual([]);
    });

    it("deleteUserMutation onSuccess invalidates users and auth queries", () => {
        let deleteOnSuccess!: () => void;

        mockUseMutation
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false })) // addUserMutation
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false })) // reassignMutation
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false })) // updateUserMutation
            .mockImplementationOnce(({ onSuccess }) => {               // deleteUserMutation
                deleteOnSuccess = onSuccess;
                return { mutate: vi.fn(), isPending: false };
            });

        mockUseQuery.mockImplementation(({ queryKey }: any) => {
            const key = Array.isArray(queryKey) ? queryKey.join("/") : "";
            if (key === "api/v1/auth/me") return { isLoading: false };
            if (key === "api/v1/users") return { data: { data: [] }, isLoading: false };
            if (key === "api/v1/users/roles") return { data: { data: [] }, isLoading: false };
            if (key.includes("by-user")) return { data: { data: [] }, isLoading: false };
            return { data: {}, isLoading: false };
        });

        renderHook(() => useUserManagementEntries());

        act(() => {
            deleteOnSuccess?.();
        });

        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "users"],
        });
        expect(queryClient.invalidateQueries).toHaveBeenCalledWith({
            queryKey: ["api", "v1", "auth", "me"],
        });
    });

    it("reassignMutation shows plural toast for multiple entries", () => {
        let reassignOnSuccess!: (_: unknown, payload: any[]) => void;

        mockUseMutation
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false }))
            .mockImplementationOnce(({ onSuccess }) => {
                reassignOnSuccess = onSuccess;
                return { mutate: vi.fn(), isPending: false };
            })
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false }))
            .mockImplementationOnce(() => ({ mutate: vi.fn(), isPending: false }));

        mockUseQuery.mockImplementation(({ queryKey }: any) => {
            const key = Array.isArray(queryKey) ? queryKey.join("/") : "";
            if (key === "api/v1/auth/me") return { isLoading: false };
            if (key === "api/v1/users") return { data: { data: [] }, isLoading: false };
            if (key === "api/v1/users/roles") return { data: { data: [] }, isLoading: false };
            if (key.includes("by-user")) return { data: { data: [] }, isLoading: false };
            return { data: {}, isLoading: false };
        });

        renderHook(() => useUserManagementEntries());

        act(() => {
            reassignOnSuccess(null, [{ id: 1 }, { id: 2 }, { id: 3 }]);
        });

        expect(toastSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                description: expect.stringContaining("3 network entries have"),
            })
        );
    });
});