import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useSavePredecessor } from "../useSavePredecessor";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

/* ======================
   MOCKS
====================== */
vi.mock("@/lib/queryClient", () => ({
    apiRequest: vi.fn(),
    queryClient: {
        invalidateQueries: vi.fn(),
    },
    API_BASE: "/api",
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: vi.fn(),
}));

/* ======================
   SETUP
====================== */
const mockToast = vi.fn();

beforeEach(() => {
    vi.clearAllMocks();
    (useToast as any).mockReturnValue({ toast: mockToast });
});
const baseProps = {
    cbuId: "123",
    form: {
        predecessorCode: "P001",
        basepackDescription: "desc",
        bg: "BG1",
        profitCentre: "PC",
        salesCategory: "SC",
        smallC: "SC1",
        brand: "Brand",
        format: "Format",
        materialDescription: "Mat",
        typeOfNetwork: "Type",
        copyCbu: "CBU",
        caseConfig: "1",
        ean: "ean",
        itf: "itf",
        netWeight: "10",
        grossWeight: "20",
        length: "1",
        width: "1",
        height: "1",
        headerCode: "H",
        csdIndexNo: "C",
        assignedPerson: "A",
        assignedPersonEmail: "A@test.com",
        networkChangeDate: "2024-01-01",
        startDate: "2024-01-01",
        endDate: "2024-01-02",
    },
    entry: { networkStatus: "Draft", cbuCode: "CBU1" },
    selectedGeo: ["G1"],
    selectedDepots: ["G1::D1"],
    channelMapping: { G1: ["CH1"] },
    apiClusters: [
        {
            cluster_name: "G1",
            cluster_id: "C1",
            depots: [{ depot_code: "D1", depot_id: "DID1" }],
        },
    ],
    channelsData: [{ code: "CH1", id: "CHID1" }],
};

describe("useSavePredecessor", () => {
    it("calls API and handles success flow", async () => {
        (apiRequest as any).mockResolvedValue({ success: true });

        const onSuccess = vi.fn();

        const { result } = renderHook(() =>
            useSavePredecessor({ ...baseProps, onSuccess })
        );

        await act(async () => {
            await result.current.handleSavePredecessor();
        });

        // API called
        expect(apiRequest).toHaveBeenCalledWith(
            "PATCH",
            "/api/v1/cbu-listings/123",
            expect.objectContaining({
                predecessor_code: "P001",
                distribution: expect.any(Array),
                sourcing_matrix: expect.any(Array),
            })
        );

        // queries invalidated
        expect(queryClient.invalidateQueries).toHaveBeenCalled();

        // success toast
        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "CBU1 predecessor saved successfully",
            })
        );

        // callback triggered
        expect(onSuccess).toHaveBeenCalled();
    });
    it("shows error when predecessorCode missing", async () => {
        const { result } = renderHook(() =>
            useSavePredecessor({
                ...baseProps,
                form: { ...baseProps.form, predecessorCode: "" },
            })
        );

        await act(async () => {
            await result.current.handleSavePredecessor();
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Predecessor Code Required",
                variant: "destructive",
            })
        );

        expect(apiRequest).not.toHaveBeenCalled();
    });
    it("handles API failure gracefully", async () => {
        (apiRequest as any).mockResolvedValue({
            success: false,
            message: "Failed",
        });

        const { result } = renderHook(() =>
            useSavePredecessor(baseProps)
        );

        await act(async () => {
            await result.current.handleSavePredecessor();
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Save Predecessor Failed",
                variant: "destructive",
            })
        );
    });
    it("handles thrown API errors", async () => {
        (apiRequest as any).mockRejectedValue(new Error("Network error"));

        const { result } = renderHook(() =>
            useSavePredecessor(baseProps)
        );

        await act(async () => {
            await result.current.handleSavePredecessor();
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                description: "Network error",
                variant: "destructive",
            })
        );
    });
    it("sets isPending correctly during request", async () => {
        let resolveFn: any;

        (apiRequest as any).mockImplementation(
            () =>
                new Promise((resolve) => {
                    resolveFn = resolve;
                })
        );

        const { result } = renderHook(() =>
            useSavePredecessor(baseProps)
        );

        act(() => {
            result.current.handleSavePredecessor();
        });

        expect(result.current.isPending).toBe(true);

        await act(async () => {
            resolveFn({ success: true });
        });

        expect(result.current.isPending).toBe(false);
    });
    it("builds correct distribution and sourcing matrix", async () => {
        (apiRequest as any).mockResolvedValue({ success: true });

        const { result } = renderHook(() =>
            useSavePredecessor(baseProps)
        );

        await act(async () => {
            await result.current.handleSavePredecessor();
        });

        const payload = (apiRequest as any).mock.calls[0][2];

        expect(payload.distribution).toEqual([
            {
                cluster_id: "C1",
                depots: [{ depot_id: "DID1" }],
                channels: [{ channel_id: "CHID1" }],
            },
        ]);

        expect(payload.sourcing_matrix).toEqual([
            {
                cluster_id: "C1",
                depots: [{ depot_id: "DID1" }],
            },
        ]);
    });
});