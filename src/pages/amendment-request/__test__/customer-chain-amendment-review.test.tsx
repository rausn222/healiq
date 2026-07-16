import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CustomerChainAmendmentReview from "../customer-chain-amendment-review";
import type { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";

vi.mock("lucide-react", () => ({
    MapPin: ({ className }: { className?: string }) => (
        <span data-testid="map-pin-icon" className={className}>
            MapPin
        </span>
    ),
}));

vi.mock("@/components/ui/textarea", () => ({
    Textarea: ({
        value,
        onChange,
        placeholder,
        rows,
        className,
    }: {
        value: string;
        onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
        placeholder?: string;
        rows?: number;
        className?: string;
    }) => (
        <textarea
            data-testid="business-justification-textarea"
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            rows={rows}
            className={className}
        />
    ),
}));

vi.mock("@/components/ui/label", () => ({
    Label: ({
        children,
        className,
    }: {
        children: React.ReactNode;
        className?: string;
    }) => (
        <label data-testid="business-justification-label" className={className}>
            {children}
        </label>
    ),
}));

vi.mock("@/constants/amendment-request", () => ({
    APPROVAL_CHAIN: ["ASM", "RSM", "NSM"],
}));

const mockCustomerChainReviewDom = [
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
    customerChainDom: [],
    customerChainReviewDom: mockCustomerChainReviewDom,
    selectedCustomerChains: {},
    businessJustification: "",
    hasCustomerChainChanges: false,
    createCustomerChainPayload: [],
    handleCustomerChainChange: vi.fn(),
    setBusinessJustification: vi.fn(),
    handleSelectAllClusterCustomerChains: vi.fn(),
    handleClearClusterCustomerChains: vi.fn(),
    ...overrides,
});

const getClusterCard = (clusterName: string): HTMLElement => {
    const clusterTitle = screen.getByText(clusterName);
    const clusterCard = clusterTitle.closest(
        ".overflow-hidden.rounded-xl"
    ) as HTMLElement;

    expect(clusterCard).not.toBeNull();

    return clusterCard;
};

describe("CustomerChainAmendmentReview", () => {
    it("renders Rajasthan cluster with subchannel count, map icon, and total selected count", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        const rajasthanCard = getClusterCard("Rajasthan");

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();

        expect(within(rajasthanCard).getByText("Rajasthan")).toBeInTheDocument();
        expect(within(rajasthanCard).getByText("2 Sub-channels")).toBeInTheDocument();
        expect(within(rajasthanCard).getByText("3 Selected")).toBeInTheDocument();

        expect(screen.getAllByTestId("map-pin-icon")).toHaveLength(2);
    });

    it("renders Uttar Pradesh cluster with subchannel count, map icon, and total selected count", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        const uttarPradeshCard = getClusterCard("Uttar Pradesh");

        expect(within(uttarPradeshCard).getByText("Uttar Pradesh")).toBeInTheDocument();
        expect(within(uttarPradeshCard).getByText("1 Sub-channel")).toBeInTheDocument();

        /**
         * In full screen, "1 Selected" appears multiple times.
         * So scope it only inside Uttar Pradesh card.
         */
        expect(within(uttarPradeshCard).getAllByText("1 Selected")).toHaveLength(2);

        expect(screen.getAllByTestId("map-pin-icon")).toHaveLength(2);
    });

    it("renders all subchannel names", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(screen.getAllByText("GT")).toHaveLength(2);
        expect(screen.getByText("MT")).toBeInTheDocument();
    });

    it("renders customer chain chips", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(screen.getByText("CUST001")).toBeInTheDocument();
        expect(screen.getByText("CUST002")).toBeInTheDocument();
        expect(screen.getByText("CUST003")).toBeInTheDocument();
        expect(screen.getByText("CUST004")).toBeInTheDocument();
    });

    it("renders plus sign for each selected customer chain chip", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(screen.getAllByText("+")).toHaveLength(4);
    });

    it("renders empty state when customerChainReviewDom is empty", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [],
                })}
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
                {...createProps({
                    customerChainReviewDom: null,
                })}
            />
        );

        expect(
            screen.getByText("No customer chain changes selected")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Selected customer chain changes will appear here.")
        ).toBeInTheDocument();
    });

    it("renders business justification label", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(
            screen.getByTestId("business-justification-label")
        ).toHaveTextContent("Business Justification");
    });

    it("renders required star for business justification", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(screen.getByText("*")).toBeInTheDocument();
    });

    it("renders business justification textarea with value", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    businessJustification: "Need customer chain amendment",
                })}
            />
        );

        expect(
            screen.getByTestId("business-justification-textarea")
        ).toHaveValue("Need customer chain amendment");
    });

    it("calls setBusinessJustification when textarea value changes", () => {
        const setBusinessJustification = vi.fn();

        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    businessJustification: "",
                    setBusinessJustification,
                })}
            />
        );

        fireEvent.change(screen.getByTestId("business-justification-textarea"), {
            target: {
                value: "Market expansion required",
            },
        });

        expect(setBusinessJustification).toHaveBeenCalledTimes(1);
        expect(setBusinessJustification).toHaveBeenCalledWith(
            "Market expansion required"
        );
    });

    it("renders business justification placeholder", () => {
        render(<CustomerChainAmendmentReview {...createProps()} />);

        expect(
            screen.getByPlaceholderText(
                "Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
            )
        ).toBeInTheDocument();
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

    it("handles review item with empty subchannels", () => {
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
        expect(screen.getByText("0 Sub-channel")).toBeInTheDocument();
        expect(screen.getByText("0 Selected")).toBeInTheDocument();
    });

    it("handles empty cluster text without rendering fallback dash", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [
                        {
                            cluster: "",
                            subchannels: [
                                {
                                    subchannel: "GT",
                                    customerChains: ["CUST001"],
                                },
                            ],
                        },
                    ],
                })}
            />
        );

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
        expect(screen.getByText("1 Sub-channel")).toBeInTheDocument();
        expect(screen.getAllByText("1 Selected")).toHaveLength(2);
        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.getByText("CUST001")).toBeInTheDocument();

        expect(screen.queryByText("-")).not.toBeInTheDocument();
    });

    it("handles empty subchannel text without rendering fallback dash", () => {
        render(
            <CustomerChainAmendmentReview
                {...createProps({
                    customerChainReviewDom: [
                        {
                            cluster: "Rajasthan",
                            subchannels: [
                                {
                                    subchannel: "",
                                    customerChains: ["CUST001"],
                                },
                            ],
                        },
                    ],
                })}
            />
        );

        expect(screen.getByText("Rajasthan")).toBeInTheDocument();
        expect(screen.getByText("1 Sub-channel")).toBeInTheDocument();
        expect(screen.getAllByText("1 Selected")).toHaveLength(2);
        expect(screen.getByText("CUST001")).toBeInTheDocument();

        expect(screen.queryByText("-")).not.toBeInTheDocument();
    });

});