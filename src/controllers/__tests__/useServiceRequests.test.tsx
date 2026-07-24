import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import {
    QueryClient,
    QueryClientProvider,
} from "@tanstack/react-query";

import useServiceRequests from "../useServiceRequests";
import { apiFetch } from "@/services/api";

const { toastMock } = vi.hoisted(() => ({
    toastMock: vi.fn(),
}));

vi.mock("@/services/api", () => ({
    apiFetch: vi.fn(),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "http://localhost:5000",
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({
        toast: toastMock,
    }),
}));

const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    return function Wrapper({ children }: { children: React.ReactNode }) {
        return (
            <QueryClientProvider client= { queryClient } >
            { children }
            </QueryClientProvider>
        );
    };
};

describe("useServiceRequests", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should fetch service request types and service requests successfully", async () => {
        const mockServiceRequestTypes = [
            {
                id: 1,
                name: "Installation",
            },
            {
                id: 2,
                name: "Repair",
            },
        ];

        const mockServiceRequests = [
            {
                id: 101,
                title: "Request 1",
            },
            {
                id: 102,
                title: "Request 2",
            },
        ];

        const mockMeta = {
            page: 1,
            limit: 10,
            total: 2,
        };

        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: mockServiceRequestTypes,
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: mockServiceRequests,
                    meta: mockMeta,
                }),
            } as Response);

        const params = {
            page: "1",
            limit: "10",
            search: "test",
        } as any;

        const { result } = renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.serviceRequestTypes).toEqual(
                mockServiceRequestTypes
            );
        });

        await waitFor(() => {
            expect(result.current.serviceRequestsResponse).toEqual({
                serviceRequests: mockServiceRequests,
                metaData: mockMeta,
            });
        });

        expect(apiFetch).toHaveBeenCalledTimes(2);

        expect(apiFetch).toHaveBeenCalledWith(
            "http://localhost:5000/api/v1/service-requests/types"
        );

        expect(apiFetch).toHaveBeenCalledWith(
            "http://localhost:5000/api/v1/service-requests?sort_by=created_at&sort_order=desc&page=1&limit=10&search=test"
        );

        expect(toastMock).not.toHaveBeenCalled();
    });

    it("should ignore empty, null, and undefined query params", async () => {
        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                    meta: null,
                }),
            } as Response);

        const params = {
            page: "1",
            limit: "",
            search: undefined,
            status: null,
        } as any;

        renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(apiFetch).toHaveBeenCalledTimes(2);
        });

        expect(apiFetch).toHaveBeenCalledWith(
            "http://localhost:5000/api/v1/service-requests/types"
        );

        expect(apiFetch).toHaveBeenCalledWith(
            "http://localhost:5000/api/v1/service-requests?sort_by=created_at&sort_order=desc&page=1"
        );
    });

    it("should show toast when service request types API fails", async () => {
        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: false,
                    error: "Failed to fetch service request types",
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                    meta: null,
                }),
            } as Response);

        const params = {
            page: "1",
        } as any;

        renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(toastMock).toHaveBeenCalledWith({
                title: "Failed",
                description: "Failed to fetch service request types",
                variant: "destructive",
            });
        });
    });

    it("should show toast when service requests API fails", async () => {
        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: false,
                    error: "Failed to fetch service requests",
                }),
            } as Response);

        const params = {
            page: "1",
        } as any;

        renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(toastMock).toHaveBeenCalledWith({
                title: "Failed",
                description: "Failed to fetch service requests",
                variant: "destructive",
            });
        });
    });

    it("should return empty array and null metadata when API response data/meta is missing", async () => {
        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                }),
            } as Response);

        const params = {
            page: "1",
        } as any;

        const { result } = renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.serviceRequestTypes).toEqual([]);
        });

        await waitFor(() => {
            expect(result.current.serviceRequestsResponse).toEqual({
                serviceRequests: [],
                metaData: null,
            });
        });
    });

    it("should expose loading state initially", async () => {
        vi.mocked(apiFetch)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                }),
            } as Response)
            .mockResolvedValueOnce({
                json: async () => ({
                    success: true,
                    data: [],
                    meta: null,
                }),
            } as Response);

        const params = {
            page: "1",
        } as any;

        const { result } = renderHook(() => useServiceRequests(params), {
            wrapper: createWrapper(),
        });

        expect(result.current.isLoading).toBe(true);

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false);
        });
    });
});