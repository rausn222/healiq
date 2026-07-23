import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render as rtlRender, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DistributionTab } from "../DistributionTab";

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children }: any) => <div data-testid="tabs-root">{children}</div>,
    TabsList: ({ children }: any) => <div data-testid="tabs-list">{children}</div>,
    TabsTrigger: ({ value, children }: any) => (
        <button data-testid={`tab-${value}`}>{children}</button>
    ),
    TabsContent: ({ value, children }: any) => (
        <div data-testid={`tab-content-${value}`}>{children}</div>
    ),
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children, ...props }: any) => <div data-testid="card" {...props}>{children}</div>,
    CardHeader: ({ children }: any) => <div data-testid="card-header">{children}</div>,
    CardContent: ({ children }: any) => <div data-testid="card-content">{children}</div>,
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children, ...props }: any) => <span data-testid="badge" {...props}>{children}</span>,
}));

vi.mock("@/components/ui/checkbox", () => ({
    Checkbox: ({ checked, onChange, ...props }: any) => (
        <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            data-testid="checkbox"
            {...props}
        />
    ),
}));

vi.mock("@/components/GeographyDepot", () => ({
    GeographyDepot: () => <div data-testid="geography-depot" />,
}));

vi.mock("@/components/ui/tooltip", () => ({
    TooltipProvider: ({ children }: any) => <div>{children}</div>,
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <div>{children}</div>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

/* ================= PROPS ================= */

const baseProps = {
    distributionTab: "summary" as const,
    onDistributionTabChange: vi.fn(),
    selectedGeo: ["Andhra Pradesh", "Bihar"],
    selectedDepotKeys: ["VJDH", "PATH"],
    allClustersSelected: false,
    selectedDepots: ["VJDH", "PATH"],
    totalDepots: 10,
    toggleAllClusters: vi.fn(),
    handleToggleAllDepots: vi.fn(),
    toggleArrayItem: vi.fn(),
    isReadOnly: false,
    entryNetworkStatus: "Active",
    topChannels: [
        { code: "T3", name: "T3" },
        { code: "GT", name: "GT" },
    ],
    mtSubChannels: [
        { code: "MT Ecom", name: "MT Ecom" },
        { code: "MT Qcom", name: "MT Qcom" },
        { code: "MT Retail", name: "MT Retail" },
    ],
    leafChannels: [
        { code: "T3", name: "T3" },
        { code: "GT", name: "GT" },
        { code: "RD", name: "RD" },
        { code: "KA", name: "KA" },
    ],
    selectedLeafCount: 2,
    channelMapping: {
        "Andhra Pradesh": ["T3", "GT", "MT Ecom"],
        "Bihar": ["T3", "RD", "KA", "MT Retail", "MT Qcom"],
    },
    toggleGeoChannel: vi.fn(),
    toggleAllGeoChannels: vi.fn(),
    toggleColumnChannel: vi.fn(),
    toggleAllColumnsAllGeos: vi.fn(),
    clusters: [
        {
            cluster_name: "Andhra Pradesh",
            depots: [
                { depot_code: "VJDH", depot_name: "Vijayawada" },
            ],
        },
        {
            cluster_name: "Bihar",
            depots: [
                { depot_code: "PATH", depot_name: "Patna" },
            ],
        },
    ],
    sortChannels: (channels: string[]) => channels.toSorted((a, b) => a.localeCompare(b)),
    depotCodesForGreenHighlight: [],
    predecessorDistribution: [],
    isCopyPredecessorChecked: false,
    onCopyPredecessorChange: vi.fn(),
};

function render(ui: React.ReactElement, options?: any) {
    const queryClient = new QueryClient();

    return rtlRender(
        <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
        options
    );
}

describe("DistributionTab", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe("Tab Navigation", () => {
        it("renders all three tabs", () => {
            render(<DistributionTab {...baseProps} />);

            expect(screen.getByTestId("tab-geo-depot")).toBeInTheDocument();
            expect(screen.getByTestId("tab-geo-channel")).toBeInTheDocument();
            expect(screen.getByTestId("tab-summary")).toBeInTheDocument();
        });
    });

    describe("Summary Tab - Channel Ordering", () => {
        it("renders distribution matrix preview", () => {
            render(<DistributionTab {...baseProps} />);

            expect(screen.getByTestId("distribution-matrix")).toBeInTheDocument();
        });

        it("renders table headers with Geography and DC", () => {
            render(<DistributionTab {...baseProps} />);

            const matrix = screen.getByTestId("distribution-matrix");
            expect(within(matrix).getByText("Geography")).toBeInTheDocument();
            expect(within(matrix).getByText("DC")).toBeInTheDocument();
        });

        it("renders MT badge for MT channels", () => {
            render(<DistributionTab {...baseProps} />);

            const mtBadges = screen.getAllByText("MT");
            expect(mtBadges.length).toBeGreaterThan(0);
        });

        it("renders table with geography and depot data", () => {
            render(<DistributionTab {...baseProps} />);

            const matrix = screen.getByTestId("distribution-matrix");
            expect(within(matrix).getByText("Andhra Pradesh")).toBeInTheDocument();
            expect(within(matrix).getByText("Bihar")).toBeInTheDocument();
            expect(within(matrix).getByText("VJDH")).toBeInTheDocument();
            expect(within(matrix).getByText("PATH")).toBeInTheDocument();
        });

        it("renders customer mapping summary with selection counts", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    channelMapping={{
                        "Andhra Pradesh": ["QCOM"],
                        "Bihar": ["ECOM"],
                    }}
                    customerMappingSelections={{
                        "Andhra Pradesh": {
                            QCOM: ["Customer A", "Customer B"],
                        },
                        "Bihar": {
                            ECOM: ["Customer C"],
                        },
                    }}
                />
            );

            expect(screen.getByText("Customer Mapping")).toBeInTheDocument();
            expect(screen.getByTestId("customer-mapping-inline-label-andhra-pradesh-qcom")).toHaveTextContent("Customer A +1");
            expect(screen.getByTestId("customer-mapping-inline-label-bihar-ecom")).toHaveTextContent("Customer C");
        });

        it("shows message when no geos selected", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    selectedGeo={[]}
                />
            );

            const matrix = screen.getByTestId("distribution-matrix");
            expect(
                within(matrix).getByText(/Select geography, DC, and channels/i)
            ).toBeInTheDocument();
        });

        it("shows message when no DC selected", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    selectedDepots={[]}
                />
            );

            const matrix = screen.getByTestId("distribution-matrix");
            expect(
                within(matrix).getByText(/Select geography, DC, and channels/i)
            ).toBeInTheDocument();
        });

        it("shows message when no channels available", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    channelMapping={{}}
                />
            );

            const matrix = screen.getByTestId("distribution-matrix");
            expect(
                within(matrix).getByText(/Select geography, DC, and channels/i)
            ).toBeInTheDocument();
        });
    });

    describe("Geo→Depot Tab", () => {
        it("renders GeographyDepot component when tab is active", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    distributionTab="geo-depot"
                />
            );

            expect(screen.getByTestId("geography-depot")).toBeInTheDocument();
        });
    });

    describe("Channel Separation Logic", () => {
        it("renders with MT and non-MT channels", () => {
            render(<DistributionTab {...baseProps} />);

            const matrix = screen.getByTestId("distribution-matrix");
            // Verify component renders without error
            expect(matrix).toBeInTheDocument();
        });

        it("handles empty MT channels list", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    mtSubChannels={[]}
                />
            );

            expect(screen.getByTestId("distribution-matrix")).toBeInTheDocument();
        });

        it("renders all channels when both MT and non-MT exist", () => {
            const { container } = render(<DistributionTab {...baseProps} />);

            const tables = container.querySelectorAll("table");
            // Should have at least the summary table
            expect(tables.length).toBeGreaterThan(0);
        });
    });

    describe("Read-only Mode", () => {
        it("renders in read-only mode without errors", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    isReadOnly={true}
                />
            );

            expect(screen.getByTestId("distribution-matrix")).toBeInTheDocument();
        });

        it("disables the Channel by Geography column pills in read-only mode", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    distributionTab="geo-channel"
                    isReadOnly={true}
                />
            );

            const firstPill = screen.getByTestId("toggle-col-t3").querySelector("[data-disabled='true']");
            expect(firstPill).toBeInTheDocument();
            expect(firstPill).toHaveClass("cursor-not-allowed");
        });
    });

    describe("Stock Movement Initiated Status", () => {
        it("handles Stock Movement Initiated status", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    entryNetworkStatus="Stock Movement Initiated"
                />
            );

            expect(screen.getByTestId("distribution-matrix")).toBeInTheDocument();
        });

        it("handles Network Transition Complete status", () => {
            render(
                <DistributionTab
                    {...baseProps}
                    entryNetworkStatus="Network Transition Complete"
                />
            );

            expect(screen.getByTestId("distribution-matrix")).toBeInTheDocument();
        });
    });
});
