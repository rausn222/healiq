import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import ChannelAmendmentReview from "../channel-amendment-review";

vi.mock("@/components/ui/textarea", () => ({
    Textarea: ({
        value,
        onChange,
        placeholder,
        className,
    }: {
        value?: string;
        onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
        placeholder?: string;
        className?: string;
    }) => (
        <textarea
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            className={className}
            aria-label="Business Justification"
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
    }) => <label className={className}>{children}</label>,
}));

const channelReviewDom = [
    {
        cluster: "east",
        existingChannels: ["MT", "GT"],
        addedChannels: ["E-Commerce"],
        removedChannels: ["Wholesale"],
    },
    {
        cluster: "west",
        existingChannels: ["Modern Trade"],
        addedChannels: ["Quick Commerce"],
        removedChannels: [],
    },
    {
        cluster: "north",
        existingChannels: [],
        addedChannels: [],
        removedChannels: ["Institutional"],
    },
];

const renderComponent = (props = {}) => {
    const defaultProps = {
        channelReviewDom,
        businessJustification: "Need channel amendment for business expansion",
        setBusinessJustification: vi.fn(),
    };

    const mergedProps = {
        ...defaultProps,
        ...props,
    };

    return {
        ...render(<ChannelAmendmentReview {...(mergedProps as any)} />),
        props: mergedProps,
    };
};

describe("ChannelAmendmentReview", () => {
    it("renders static section headings", () => {
        renderComponent();

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
        expect(screen.getByText(/Business Justification/i)).toBeInTheDocument();
        expect(screen.getByText("Approval Chain")).toBeInTheDocument();
        expect(screen.getByText("Network Planner")).toBeInTheDocument();
    });

    it("renders cluster names (CSS uppercase, text content is lowercase)", () => {
        renderComponent();

        // The component renders cluster names as-is; CSS handles visual uppercase
        expect(screen.getByText("east")).toBeInTheDocument();
        expect(screen.getByText("west")).toBeInTheDocument();
        expect(screen.getByText("north")).toBeInTheDocument();
    });

    it("renders existing channels when cluster is expanded", () => {
        renderComponent();

        // Clusters are collapsed by default; expand "east" first
        const eastClusterButton = screen.getByText("east").closest("button") as HTMLElement;
        fireEvent.click(eastClusterButton);

        expect(screen.getByText("MT")).toBeInTheDocument();
        expect(screen.getByText("GT")).toBeInTheDocument();

        // Expand "west"
        const westClusterButton = screen.getByText("west").closest("button") as HTMLElement;
        fireEvent.click(westClusterButton);

        expect(screen.getByText("Modern Trade")).toBeInTheDocument();
    });

    it("renders added channels when cluster is expanded", () => {
        renderComponent();

        const eastButton = screen.getByText("east").closest("button") as HTMLElement;
        fireEvent.click(eastButton);

        expect(screen.getByText("E-Commerce")).toBeInTheDocument();

        const westButton = screen.getByText("west").closest("button") as HTMLElement;
        fireEvent.click(westButton);

        expect(screen.getByText("Quick Commerce")).toBeInTheDocument();
    });

    it("renders removed channels when cluster is expanded", () => {
        renderComponent();

        const eastButton = screen.getByText("east").closest("button") as HTMLElement;
        fireEvent.click(eastButton);

        expect(screen.getByText("Wholesale")).toBeInTheDocument();

        const northButton = screen.getByText("north").closest("button") as HTMLElement;
        fireEvent.click(northButton);

        expect(screen.getByText("Institutional")).toBeInTheDocument();
    });

    it("does not crash when channel arrays are empty", () => {
        renderComponent({
            channelReviewDom: [
                {
                    cluster: "south",
                    existingChannels: [],
                    addedChannels: [],
                    removedChannels: [],
                },
            ],
        });

        expect(screen.getByText("south")).toBeInTheDocument();
        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    });

    it("renders business justification value as read-only text", () => {
        renderComponent({
            businessJustification: "Channel amendment required for Q4 launch",
        });

        expect(
            screen.getByText("Channel amendment required for Q4 launch")
        ).toBeInTheDocument();
    });

    it("renders business justification label", () => {
        renderComponent();

        expect(screen.getByText("Business Justification")).toBeInTheDocument();
    });
});
