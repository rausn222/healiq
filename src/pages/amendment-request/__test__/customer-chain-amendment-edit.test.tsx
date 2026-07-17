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

describe("CustomerChainAmendmentEdit", () => {
    it("renders the main header", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    });

    it("renders all selected clusters", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(screen.getByText("Rajasthan")).toBeInTheDocument();
        expect(screen.getByText("Uttar Pradesh")).toBeInTheDocument();
    });

    it("renders subchannel names and available customer chain count", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(screen.getAllByText("GT")).toHaveLength(2);
        expect(screen.getByText("MT")).toBeInTheDocument();

        expect(screen.getByText("2 available")).toBeInTheDocument();
        expect(screen.getAllByText("1 available")).toHaveLength(2);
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

        expect(screen.getByText("2 of 3 selected")).toBeInTheDocument();
        expect(screen.getByText("0 of 1 selected")).toBeInTheDocument();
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
            .closest(".rounded-xl");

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

    it("renders selected badge count for each subchannel", () => {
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

        expect(screen.getAllByText("1 Selected")).toHaveLength(2);
        expect(screen.getByText("0 Selected")).toBeInTheDocument();
    });

    it("renders MultiSelect with correct options", () => {
        render(<CustomerChainAmendmentEdit {...createProps()} />);

        expect(
            screen.getByTestId("multi-select-Rajasthan::GT")
        ).toBeInTheDocument();

        expect(screen.getByText("CUST001")).toBeInTheDocument();
        expect(screen.getByText("CUST002")).toBeInTheDocument();
    });

    it("passes selected value to MultiSelect", () => {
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