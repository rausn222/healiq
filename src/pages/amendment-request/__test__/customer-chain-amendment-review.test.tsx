import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CustomerChainAmendmentReview from "../customer-chain-amendment-review";
import type { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";

vi.mock("lucide-react", () => ({
    MapPin: ({ className }: { className?: string }) => (
        <svg data-testid="map-pin-icon" className={className} />
    ),
    ChevronDown: ({ className }: { className?: string }) => (
        <svg data-testid="chevron-down-icon" className={className} />
    ),
    ChevronUp: ({ className }: { className?: string }) => (
        <svg data-testid="chevron-up-icon" className={className} />
    ),
}));

vi.mock("@/constants/amendment-request", () => ({
    CUSTOMAR_CHAIN_REVIEW_INDICATOR: [],
    APPROVAL_CHAIN: ["ASM", "RSM", "NSM"],
}));

// Stub BJReview so we don't need paidbible_utils mock
vi.mock("../business-justification", () => ({
    BusinessJustificationEdit: () => <div data-testid="bj-edit-stub" />,
    BusinessJustificationReview: () => <div data-testid="bj-review-stub" />,
}));

const mockCustomerChainReviewDom = [
    {
        cluster: "Rajasthan",
        subchannels: [
            {
                subchannel: "GT",
                customerChains: {
                    added: ["CUST001", "CUST002"],
                    removed: [],
                    unchanged: [],
                },
            },
            {
                subchannel: "MT",
                customerChains: {
                    added: [],
                    removed: ["CUST003"],
                    unchanged: [],
                },
            },
        ],
    },
    {
        cluster: "Uttar Pradesh",
        subchannels: [
            {
                subchannel: "GT",
                customerChains: {
                    added: ["CUST004"],
                    removed: [],
                    unchanged: ["CUST005"],
                },
            },
        ],
    },
];

const createProps = (
    overrides?: Partial<ICustomerChainAmendmentProps>
): ICustomerChainAmendmentProps => ({
    customerChainDom: [],
    customerChainReviewDom: mockCustomerChainReviewDom,
    selectedCustomerChains: {},
    businessJustification: "Business reason for customer chain change",
    hasCustomerChainChanges: false,
    createCustomerChainPayload: [],
    handleCustomerChainChange: vi.fn(),
    setBusinessJustification: vi.fn(),
    handleSelectAllClusterCustomerChains: vi.fn(),
    handleClearClusterCustomerChains: vi.fn(),
    ...overrides,
});

// Expand a cluster by clicking its expand button
const expandCluster = (clusterName: string) => {
    const clusterNameEl = screen.getByText(clusterName);
    const clusterCard = clusterNameEl.closest(".overflow-hidden.rounded-xl") as HTMLElement;
    expect(clusterCard).not.toBeNull();
    const expandButton = within(clusterCard).getByTitle("Expand cluster");
    fireEvent.click(expandButton);
};

describe("CustomerChainAmendmentReview", () => {
    it("renders 'Changes Requested' section header", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    });

    it("renders cluster names", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getByText("Rajasthan")).toBeInTheDocument();
        expect(screen.getByText("Uttar Pradesh")).toBeInTheDocument();
    });

    it("renders map-pin icon for each cluster", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getAllByTestId("map-pin-icon")).toHaveLength(2);
    });

    it("renders chevron-down icon for each collapsed cluster", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getAllByTestId("chevron-down-icon")).toHaveLength(2);
    });

    it("renders subchannel card headers when cluster is expanded", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expandCluster("Rajasthan");

        // GT and MT subchannel buttons appear
        expect(screen.getByRole("button", { name: /^GT$/ })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /^MT$/ })).toBeInTheDocument();
    });

    it("renders added customer chains when cluster and subchannel are expanded", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expandCluster("Rajasthan");

        // expand GT subchannel
        const gtButton = screen.getByRole("button", { name: /^GT$/ });
        fireEvent.click(gtButton);

        expect(screen.getByText("New Additions")).toBeInTheDocument();
        expect(screen.getByText("CUST001")).toBeInTheDocument();
        expect(screen.getByText("CUST002")).toBeInTheDocument();
    });

    it("renders removed customer chains when cluster and subchannel are expanded", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expandCluster("Rajasthan");

        const mtButton = screen.getByRole("button", { name: /^MT$/ });
        fireEvent.click(mtButton);

        expect(screen.getByText("Removed Customers")).toBeInTheDocument();
        expect(screen.getByText("CUST003")).toBeInTheDocument();
    });

    it("renders unchanged customer chains when cluster and subchannel are expanded", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expandCluster("Uttar Pradesh");

        const gtButton = screen.getByRole("button", { name: /^GT$/ });
        fireEvent.click(gtButton);

        expect(screen.getByText("Current Customers")).toBeInTheDocument();
        expect(screen.getByText("CUST005")).toBeInTheDocument();
    });

    it("shows no-changes message when all arrays are empty inside subchannel", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [
                        {
                            cluster: "Bihar",
                            subchannels: [
                                {
                                    subchannel: "GT",
                                    customerChains: {
                                        added: [],
                                        removed: [],
                                        unchanged: [],
                                    },
                                },
                            ],
                        },
                    ],
                })}
            />
        );

        expandCluster("Bihar");
        const gtButton = screen.getByRole("button", { name: /^GT$/ });
        fireEvent.click(gtButton);

        expect(
            screen.getByText("No customer chain changes available for this channel.")
        ).toBeInTheDocument();
    });

    it("collapses subchannel content when cluster is collapsed after expand", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expandCluster("Rajasthan");
        expect(screen.getByRole("button", { name: /^GT$/ })).toBeInTheDocument();

        // collapse cluster
        const clusterCard = screen.getByText("Rajasthan").closest(".overflow-hidden.rounded-xl") as HTMLElement;
        const collapseButton = within(clusterCard).getByTitle("Collapse cluster");
        fireEvent.click(collapseButton);

        expect(screen.queryByRole("button", { name: /^GT$/ })).not.toBeInTheDocument();
    });

    it("renders empty state when customerChainReviewDom is empty", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({ customerChainReviewDom: [] })}
            />
        );

        expect(
            screen.getByText("No customer chain changes selected")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Selected customer chain changes will appear here.")
        ).toBeInTheDocument();
    });

    it("renders empty state when customerChainReviewDom is null", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({ customerChainReviewDom: null })}
            />
        );

        expect(
            screen.getByText("No customer chain changes selected")
        ).toBeInTheDocument();
    });

    it("renders business justification stub", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getByTestId("bj-review-stub")).toBeInTheDocument();
    });

    it("renders approval chain title", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getByText("Approval Chain")).toBeInTheDocument();
    });

    it("renders all approval chain items", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getByText("ASM")).toBeInTheDocument();
        expect(screen.getByText("RSM")).toBeInTheDocument();
        expect(screen.getByText("NSM")).toBeInTheDocument();
    });

    it("renders approval chain arrows between items", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);
        expect(screen.getAllByText("→")).toHaveLength(2);
    });

    it("handles empty cluster name without crash", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [
                        {
                            cluster: "",
                            subchannels: [],
                        },
                    ],
                })}
            />
        );

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    });

    it("handles empty subchannels array without crash", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [
                        {
                            cluster: "Bihar",
                            subchannels: [],
                        },
                    ],
                })}
            />
        );

        expect(screen.getByText("Bihar")).toBeInTheDocument();
        // No subchannel buttons appear before expansion
        expect(screen.queryByRole("button", { name: /^GT$/ })).not.toBeInTheDocument();
    });
});
