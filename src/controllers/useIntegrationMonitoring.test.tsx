import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useIntegrationMonitoring } from "./useIntegrationMonitoring";
import { useQuery } from "@tanstack/react-query";

// Mock react-query
vi.mock("@tanstack/react-query", () => ({
    useQuery: vi.fn(),
}));

describe("useIntegrationMonitoring", () => {
    it("returns data from react-query response", () => {
        const mockApiResponse = {
            data: [
                { id: 1, name: "Run A" },
                { id: 2, name: "Run B" },
            ],
        };

        // mock useQuery return value
        (useQuery as vi.Mock).mockReturnValue({
            data: mockApiResponse,
        });

        const { result } = renderHook(() => useIntegrationMonitoring());

        expect(useQuery).toHaveBeenCalledWith({
            queryKey: ["api/v1/monitoring"],
        });

        expect(result.current.allEntries).toEqual(mockApiResponse.data);
    });

    it("returns undefined when data is missing", () => {
        (useQuery as vi.Mock).mockReturnValue({
            data: undefined,
        });

        const { result } = renderHook(() => useIntegrationMonitoring());

        expect(result.current.allEntries).toBeUndefined();
    });

    it("returns undefined when useQuery returns empty object", () => {
        (useQuery as vi.Mock).mockReturnValue({});

        const { result } = renderHook(() => useIntegrationMonitoring());

        expect(result.current.allEntries).toBeUndefined();
    });
});