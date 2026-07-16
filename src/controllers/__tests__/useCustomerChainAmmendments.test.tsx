import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
    getCustomerChainSelectionKey,
    hasSelectedCustomerChainChanges,
    useCustomerChainAmmendments,
} from "../useCustomerChainAmmendments";
import type { IClusterCustomerChain } from "@/../shared/types/amendment-request";

const mockCustomerChains: IClusterCustomerChain[] = [
    {
        cluster: "Rajasthan",
        subchannels: [
            {
                subchannel: "GT",
                customer_chains: [
                    {
                        id: 1,
                        customer_chain_code: "CUST001",
                        customer_chain_description: "Customer 001",
                        customer_chain_name: "Customer One",
                    },
                    {
                        id: 2,
                        customer_chain_code: "CUST002",
                        customer_chain_description: "Customer 002",
                        customer_chain_name: "Customer Two",
                    },
                ],
            },
            {
                subchannel: "MT",
                customer_chains: [
                    {
                        id: 3,
                        customer_chain_code: "CUST003",
                        customer_chain_description: "Customer 003",
                        customer_chain_name: "Customer Three",
                    },
                ],
            },
        ],
    },
    {
        cluster: "Uttar Pradesh",
        subchannels: [
            {
                subchannel: "GT",
                customer_chains: [
                    {
                        id: 4,
                        customer_chain_code: "CUST004",
                        customer_chain_description: "Customer 004",
                        customer_chain_name: "Customer Four",
                    },
                ],
            },
        ],
    },
];

describe("getCustomerChainSelectionKey", () => {
    it("returns cluster and subchannel combined with separator", () => {
        expect(getCustomerChainSelectionKey("Rajasthan", "GT")).toBe(
            "Rajasthan::GT"
        );
    });
});

describe("hasSelectedCustomerChainChanges", () => {
    it("returns false when both selected customer chain objects are same", () => {
        const initialSelectedCustomerChains = {
            "Rajasthan::GT": ["CUST001", "CUST002"],
        };

        const selectedCustomerChains = {
            "Rajasthan::GT": ["CUST002", "CUST001"],
        };

        expect(
            hasSelectedCustomerChainChanges(
                initialSelectedCustomerChains,
                selectedCustomerChains
            )
        ).toBe(false);
    });

    it("returns true when selected customer chains are different", () => {
        const initialSelectedCustomerChains = {
            "Rajasthan::GT": ["CUST001"],
        };

        const selectedCustomerChains = {
            "Rajasthan::GT": ["CUST001", "CUST002"],
        };

        expect(
            hasSelectedCustomerChainChanges(
                initialSelectedCustomerChains,
                selectedCustomerChains
            )
        ).toBe(true);
    });

    it("returns true when selected object has extra key", () => {
        const initialSelectedCustomerChains = {
            "Rajasthan::GT": [],
        };

        const selectedCustomerChains = {
            "Rajasthan::GT": [],
            "Rajasthan::MT": ["CUST003"],
        };

        expect(
            hasSelectedCustomerChainChanges(
                initialSelectedCustomerChains,
                selectedCustomerChains
            )
        ).toBe(true);
    });
});

describe("useCustomerChainAmmendments", () => {
    it("creates customerChainDom only for selected geo", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.customerChainDom).toHaveLength(1);
        });

        expect(result.current.customerChainDom[0]).toEqual({
            cluster: "Rajasthan",
            subchannels: [
                {
                    subchannel: "GT",
                    customerChains: ["CUST001", "CUST002"],
                },
                {
                    subchannel: "MT",
                    customerChains: ["CUST003"],
                },
            ],
        });
    });

    it("initializes selectedCustomerChains with empty arrays for selected cluster subchannels", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });
    });

    it("updates selectedCustomerChains using handleCustomerChainChange", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleCustomerChainChange("Rajasthan::GT", [
                "CUST001",
                "CUST002",
            ]);
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": ["CUST001", "CUST002"],
            "Rajasthan::MT": [],
        });
    });

    it("sets hasCustomerChainChanges as true when user changes customer chain selection", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.hasCustomerChainChanges).toBe(false);
        });

        act(() => {
            result.current.handleCustomerChainChange("Rajasthan::GT", [
                "CUST001",
            ]);
        });

        expect(result.current.hasCustomerChainChanges).toBe(true);
    });

    it("creates customerChainReviewDom only for selected customer chains", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleCustomerChainChange("Rajasthan::GT", [
                "CUST001",
            ]);
        });

        expect(result.current.customerChainReviewDom).toEqual([
            {
                cluster: "Rajasthan",
                subchannels: [
                    {
                        subchannel: "GT",
                        customerChains: ["CUST001"],
                    },
                ],
            },
        ]);
    });

    it("does not include empty selections in customerChainReviewDom", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.customerChainReviewDom).toEqual([]);
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": [],
            "Rajasthan::MT": [],
        });
    });

    it("creates createCustomerChainPayload based on selected customer chains", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleCustomerChainChange("Rajasthan::GT", [
                "CUST001",
                "CUST002",
            ]);
        });

        expect(result.current.createCustomerChainPayload).toEqual([
            {
                cluster: "Rajasthan",
                subchannels: [
                    {
                        channel: "MT",
                        subchannel: "GT",
                        customer_chain_id: 1,
                    },
                    {
                        channel: "MT",
                        subchannel: "GT",
                        customer_chain_id: 2,
                    },
                ],
            },
        ]);
    });

    it("does not create payload for unselected customer chains", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.createCustomerChainPayload).toEqual([]);
        });
    });

    it("selects all customer chains for a cluster", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleSelectAllClusterCustomerChains("Rajasthan");
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": ["CUST001", "CUST002"],
            "Rajasthan::MT": ["CUST003"],
        });
    });

    it("clears all selected customer chains for a cluster", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleSelectAllClusterCustomerChains("Rajasthan");
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": ["CUST001", "CUST002"],
            "Rajasthan::MT": ["CUST003"],
        });

        act(() => {
            result.current.handleClearClusterCustomerChains("Rajasthan");
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": [],
            "Rajasthan::MT": [],
        });
    });

    it("does nothing when selecting all for an invalid cluster", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleSelectAllClusterCustomerChains("Invalid Cluster");
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": [],
            "Rajasthan::MT": [],
        });
    });

    it("does nothing when clearing an invalid cluster", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.selectedCustomerChains).toEqual({
                "Rajasthan::GT": [],
                "Rajasthan::MT": [],
            });
        });

        act(() => {
            result.current.handleClearClusterCustomerChains("Invalid Cluster");
        });

        expect(result.current.selectedCustomerChains).toEqual({
            "Rajasthan::GT": [],
            "Rajasthan::MT": [],
        });
    });

    it("updates businessJustification", () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: ["Rajasthan"],
            })
        );

        act(() => {
            result.current.setBusinessJustification("Need customer chain change");
        });

        expect(result.current.businessJustification).toBe(
            "Need customer chain change"
        );
    });

    it("returns empty data when customerChains is null", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: null,
                selectedGeo: ["Rajasthan"],
            })
        );

        await waitFor(() => {
            expect(result.current.customerChainDom).toEqual([]);
        });

        expect(result.current.selectedCustomerChains).toEqual({});
        expect(result.current.customerChainReviewDom).toEqual([]);
        expect(result.current.createCustomerChainPayload).toEqual([]);
        expect(result.current.hasCustomerChainChanges).toBe(false);
    });

    it("returns empty customerChainDom when selectedGeo is null", async () => {
        const { result } = renderHook(() =>
            useCustomerChainAmmendments({
                customerChains: mockCustomerChains,
                selectedGeo: null,
            })
        );

        await waitFor(() => {
            expect(result.current.customerChainDom).toEqual([]);
        });

        expect(result.current.selectedCustomerChains).toEqual({});
        expect(result.current.customerChainReviewDom).toEqual([]);
        expect(result.current.createCustomerChainPayload).toEqual([]);
    });
});