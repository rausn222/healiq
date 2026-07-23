import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CustomerChainAmendmentEdit from "../customer-chain-amendment-edit";
import type { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";

vi.mock("lucide-react", () => ({
    MapPin: ({ className }: { className?: string }) => (
        <span data-testid="map-pin-icon" className={className}>
            MapPin
        </span>
    ),
    ChevronDown: ({ className }: { className?: string }) => (
        <svg data-testid="chevron-down-icon" className={className} />
    ),
    ChevronUp: ({ className }: { className?: string }) => (
        <svg data-testid="chevron-up-icon" className={className} />
    ),
    Layers: ({ className }: { className?: string }) => (
        <svg data-testid="layers-icon" className={className} />
    ),
    CheckCircle2: ({ className }: { className?: string }) => (
        <svg data-testid="check-circle-icon" className={className} />
    ),
    XCircle: ({ className }: { className?: string }) => (
        <svg data-testid="x-circle-icon" className={className} />
    ),
}));

vi.mock("@/components/ui/multi-select", () => ({
    MultiSelect: ({
        options,
        value,
        name,
        onValueChange,
    }: {
        label: string;
        options: { label: string; value: string }[];
        value: string[];
        name: string;
        onValueChange: (values: string[]) => void;
    }) => (
        <div data-testid={`multi-select-${name}`}>
            <p data-testid={`multi-select-value-${name}`}>
                {value.join(",")}
            </p>

            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => onValueChange([option.value])}
                >
                    {option.label}
                </button>
            ))}
        </div>
    ),
}));

// Stub BusinessJustificationEdit to avoid DateInput/Textarea conflicts
vi.mock("../business-justification", () => ({
    BusinessJustificationEdit: () => <div data-testid="bj-edit-stub" />,
    BusinessJustificationReview: () => <div data-testid="bj-review-stub" />,
}));

const mockCustomerChainDom = [
    {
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
    },
    {
        cluster: "Uttar Pradesh",
        subchannels: [
            {
                subchannel: "GT",
                customerChains: ["CUST004"],
            },
        ],
    },
];

const createProps = (
    overrides?: Partial<ICustomerChainAmendmentProps>
): ICustomerChainAmendmentProps => ({
    customerChainDom: mockCustomerChainDom,
    customerChainReviewDom: [],
    selectedCustomerChains: {
        "Rajasthan::GT": [],
        "Rajasthan::MT": [],
        "Uttar Pradesh::GT": [],
    },
    businessJustification: "",
    hasCustomerChainChanges: false,
    createCustomerChainPayload: [],
    handleCustomerChainChange: vi.fn(),
    setBusinessJustification: vi.fn(),
    handleSelectAllClusterCustomerChains: vi.fn(),
    handleClearClusterCustomerChains: vi.fn(),
    ...overrides,
});

const expandCluster = (clusterName: string) => {
    // The cluster toggle button is the one containing the cluster name
    const clusterText = screen.getByText(clusterName);
    const toggleButton = clusterText.closest("button") as HTMLElement;
    fireEvent.click(toggleButton);
};

describe("CustomerChainAmendmentEdit", () => {
    it("renders all selected clusters", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(screen.getByText("Rajasthan")).toBeInTheDocument();
        expect(screen.getByText("Uttar Pradesh")).toBeInTheDocument();
    });

    it("renders sub-channel count in cluster header", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(screen.getByText("2 Sub-channels")).toBeInTheDocument();
        expect(screen.getByText("1 Sub-channel")).toBeInTheDocument();
    });

    it("renders subchannel names and available customer chain count when expanded", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expandCluster("Rajasthan");
        expandCluster("Uttar Pradesh");

        expect(screen.getAllByText("GT")).toHaveLength(2);
        expect(screen.getByText("MT")).toBeInTheDocument();

        expect(screen.getByText("2 customer chains available")).toBeInTheDocument();
        expect(screen.getAllByText("1 customer chain available")).toHaveLength(2);
    });

    it("shows correct selected count for each cluster", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    selectedCustomerChains: {
                        "Rajasthan::GT": ["CUST001"],
                        "Rajasthan::MT": ["CUST003"],
                        "Uttar Pradesh::GT": [],
                    },
                })}
            />
        );

        // Selected count is inside a nested span — check via button textContent
        const rajButton = screen.getByText("Rajasthan").closest("button") as HTMLElement;
        expect(rajButton.textContent?.replace(/\s+/g, " ").trim()).toContain("2 of 3 selected");

        const upButton = screen.getByText("Uttar Pradesh").closest("button") as HTMLElement;
        expect(upButton.textContent?.replace(/\s+/g, " ").trim()).toContain("0 of 1 selected");
    });

    it("shows Select All button when cluster is not fully selected", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        const selectAllButtons = screen.getAllByRole("button", {
            name: "Select All",
        });

        expect(selectAllButtons).toHaveLength(2);
    });

    it("calls handleSelectAllClusterCustomerChains when Select All is clicked", () => {
        const handleSelectAllClusterCustomerChains = vi.fn();

        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    handleSelectAllClusterCustomerChains,
                })}
            />
        );

        const rajasthanCard = screen
            .getByText("Rajasthan")
            .closest(".rounded-2xl");

        expect(rajasthanCard).not.toBeNull();

        const selectAllButton = within(rajasthanCard as HTMLElement).getByRole(
            "button",
            { name: "Select All" }
        );

        fireEvent.click(selectAllButton);

        expect(handleSelectAllClusterCustomerChains).toHaveBeenCalledTimes(1);
        expect(handleSelectAllClusterCustomerChains).toHaveBeenCalledWith(
            "Rajasthan"
        );
    });

    it("shows Clear All button when all customer chains are selected for cluster", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    selectedCustomerChains: {
                        "Rajasthan::GT": ["CUST001", "CUST002"],
                        "Rajasthan::MT": ["CUST003"],
                        "Uttar Pradesh::GT": [],
                    },
                })}
            />
        );

        expect(
            screen.getByRole("button", { name: "Clear All" })
        ).toBeInTheDocument();
    });

    it("calls handleClearClusterCustomerChains when Clear All is clicked", () => {
        const handleClearClusterCustomerChains = vi.fn();

        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    selectedCustomerChains: {
                        "Rajasthan::GT": ["CUST001", "CUST002"],
                        "Rajasthan::MT": ["CUST003"],
                        "Uttar Pradesh::GT": [],
                    },
                    handleClearClusterCustomerChains,
                })}
            />
        );

        fireEvent.click(screen.getByRole("button", { name: "Clear All" }));

        expect(handleClearClusterCustomerChains).toHaveBeenCalledTimes(1);
        expect(handleClearClusterCustomerChains).toHaveBeenCalledWith(
            "Rajasthan"
        );
    });

    it("renders selected badge count for each subchannel when expanded", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    selectedCustomerChains: {
                        "Rajasthan::GT": ["CUST001"],
                        "Rajasthan::MT": [],
                        "Uttar Pradesh::GT": ["CUST004"],
                    },
                })}
            />
        );

        expandCluster("Rajasthan");
        expandCluster("Uttar Pradesh");

        expect(screen.getAllByText("1 Selected")).toHaveLength(2);
        expect(screen.getByText("0 Selected")).toBeInTheDocument();
    });

    it("renders MultiSelect with correct options when expanded", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expandCluster("Rajasthan");

        expect(
            screen.getByTestId("multi-select-Rajasthan::GT")
        ).toBeInTheDocument();

        expect(screen.getByText("CUST001")).toBeInTheDocument();
        expect(screen.getByText("CUST002")).toBeInTheDocument();
    });

    it("passes selected value to MultiSelect when expanded", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    selectedCustomerChains: {
                        "Rajasthan::GT": ["CUST001"],
                        "Rajasthan::MT": [],
                        "Uttar Pradesh::GT": [],
                    },
                })}
            />
        );

        expandCluster("Rajasthan");

        expect(
            screen.getByTestId("multi-select-value-Rajasthan::GT")
        ).toHaveTextContent("CUST001");
    });

    it("calls handleCustomerChainChange when MultiSelect value changes", () => {
        const handleCustomerChainChange = vi.fn();

        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    handleCustomerChainChange,
                })}
            />
        );

        expandCluster("Rajasthan");

        fireEvent.click(screen.getByRole("button", { name: "CUST001" }));

        expect(handleCustomerChainChange).toHaveBeenCalledTimes(1);
        expect(handleCustomerChainChange).toHaveBeenCalledWith(
            "Rajasthan::GT",
            ["CUST001"]
        );
    });

    it("renders empty state when customerChainDom is empty", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    customerChainDom: [],
                    selectedCustomerChains: {},
                })}
            />
        );

        expect(
            screen.getByText("No customer chains available")
        ).toBeInTheDocument();

        expect(
            screen.getByText(
                "Customer chain data will appear here once available."
            )
        ).toBeInTheDocument();
    });

    it("renders empty state when customerChainDom is null", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    customerChainDom: null,
                    selectedCustomerChains: {},
                })}
            />
        );

        expect(
            screen.getByText("No customer chains available")
        ).toBeInTheDocument();
    });

    it("disables Select All button when cluster has zero customer chains", () => {
        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    customerChainDom: [
                        {
                            cluster: "Rajasthan",
                            subchannels: [
                                {
                                    subchannel: "GT",
                                    customerChains: [],
                                },
                            ],
                        },
                    ],
                    selectedCustomerChains: {
                        "Rajasthan::GT": [],
                    },
                })}
            />
        );

        const selectAllButton = screen.getByRole("button", {
            name: "Select All",
        });

        expect(selectAllButton).toBeDisabled();
    });

    it("does not call select all handler when disabled Select All button is clicked", () => {
        const handleSelectAllClusterCustomerChains = vi.fn();

        render(
            <CustomerChainAmendmentEdit
                {...createProps({
                    customerChainDom: [
                        {
                            cluster: "Rajasthan",
                            subchannels: [
                                {
                                    subchannel: "GT",
                                    customerChains: [],
                                },
                            ],
                        },
                    ],
                    selectedCustomerChains: {
                        "Rajasthan::GT": [],
                    },
                    handleSelectAllClusterCustomerChains,
                })}
            />
        );

        const selectAllButton = screen.getByRole("button", {
            name: "Select All",
        });

        fireEvent.click(selectAllButton);

        expect(handleSelectAllClusterCustomerChains).not.toHaveBeenCalled();
    });
});
