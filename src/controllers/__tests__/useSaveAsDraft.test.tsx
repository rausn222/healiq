import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useSaveAsDraft } from "../useSaveAsDraft";

// mocks
const toastMock = vi.fn();
const apiRequestMock = vi.fn();
const invalidateQueriesMock = vi.fn();

// mock dependencies
vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({
        toast: toastMock,
    }),
}));

vi.mock("@/lib/queryClient", () => ({
    apiRequest: (...args: any[]) => apiRequestMock(...args),
    API_BASE: "/api",
    queryClient: {
        invalidateQueries: (args: any) => invalidateQueriesMock(args),
    },
}));

// test data
const baseProps = {
    cbuId: "123",
    form: {
        basepackDescription: "desc",
        bg: "bg1",
        profitCentre: "pc",
        salesCategory: "cat",
        smallC: "sc",
        brand: "brand",
        format: "format",
        materialDescription: "mat",
        typeOfNetwork: "type",
        copyCbu: "",
        caseConfig: "10",
        ean: "ean",
        itf: "itf",
        netWeight: "1",
        grossWeight: "2",
        length: "3",
        width: "4",
        height: "5",
        predecessorCode: "",
        headerCode: "",
        csdIndexNo: "",
        assignedPerson: "user",
        assignedPersonEmail: "test@mail.com",
        networkChangeDate: "2024-01-01",
        startDate: "",
        endDate: "",
    },
    entry: {
        networkStatus: "Draft",
        cbuCode: "CBU123",
    },
    selectedGeo: ["G1"],
    selectedDepots: ["G1::D1"],
    channelMapping: {},
    apiClusters: [
        {
            cluster_name: "G1",
            cluster_id: 1,
            depots: [{ depot_code: "D1", depot_id: 99 }],
        },
    ],
    channelsData: [],
};

describe("useSaveAsDraft", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });
    // SUCCESS CASE
    it("should save draft successfully", async () => {
        apiRequestMock.mockResolvedValue({ success: true });
        const { result } = renderHook(() =>
            useSaveAsDraft(baseProps)
        );
        await act(async () => {
            await result.current.handleSaveAsDraft();
        });
        // API called
        expect(apiRequestMock).toHaveBeenCalled();
        // Query invalidation
        expect(invalidateQueriesMock).toHaveBeenCalled();
        // Success toast
        expect(toastMock).toHaveBeenCalledWith(
            expect.objectContaining({
                title: expect.stringContaining("saved as draft successfully"),
            })
        );
        // pending false
        expect(result.current.isPending).toBe(false);
    });

    // ERROR CASE
    it("should show error toast if API fails", async () => {
        apiRequestMock.mockResolvedValue({
            success: false,
            message: "error occurred",
        });
        const { result } = renderHook(() =>
            useSaveAsDraft(baseProps)
        );
        await act(async () => {
            await result.current.handleSaveAsDraft();
        });
        expect(toastMock).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Save as Draft Failed",
            })
        );
    });

    // THROW CASE
    it("should handle thrown error", async () => {
        apiRequestMock.mockRejectedValue(
            new Error("network error")
        );
        const { result } = renderHook(() =>
            useSaveAsDraft(baseProps)
        );
        await act(async () => {
            await result.current.handleSaveAsDraft();
        });

        expect(toastMock).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Save as Draft Failed",
            })
        );
    });

    // NO FORM / ENTRY
    it("should not call API if form or entry missing", async () => {
        const { result } = renderHook(() =>
            useSaveAsDraft({
                ...baseProps,
                form: null,
            } as any)
        );
        await act(async () => {
            await result.current.handleSaveAsDraft();
        });
        expect(apiRequestMock).not.toHaveBeenCalled();
    });

    // PENDING STATE
    it("should set isPending correctly", async () => {
        let resolveFn: any;
        apiRequestMock.mockImplementation(
            () =>
                new Promise(resolve => {
                    resolveFn = resolve;
                })
        );
        const { result } = renderHook(() =>
            useSaveAsDraft(baseProps)
        );

        act(() => {
            result.current.handleSaveAsDraft();
        });
        expect(result.current.isPending).toBe(true);
        await act(async () => {
            resolveFn({ success: true });
        });
        expect(result.current.isPending).toBe(false);
    });

    // CALLBACK
    it("should call onSuccess callback", async () => {
        apiRequestMock.mockResolvedValue({ success: true });
        const onSuccess = vi.fn();
        const { result } = renderHook(() =>
            useSaveAsDraft({
                ...baseProps,
                onSuccess,
            })
        );
        await act(async () => {
            await result.current.handleSaveAsDraft();
        });
        expect(onSuccess).toHaveBeenCalled();
    });
});