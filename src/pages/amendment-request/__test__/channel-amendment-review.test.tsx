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

    it("renders cluster names in uppercase", () => {
        renderComponent();

        expect(screen.getByText("EAST")).toBeInTheDocument();
        expect(screen.getByText("WEST")).toBeInTheDocument();
        expect(screen.getByText("NORTH")).toBeInTheDocument();
    });

    it("renders existing channels", () => {
        renderComponent();

        expect(screen.getByText("MT")).toBeInTheDocument();
        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.getByText("Modern Trade")).toBeInTheDocument();
    });

    it("renders added channels", () => {
        renderComponent();

        expect(screen.getByText("E-Commerce")).toBeInTheDocument();
        expect(screen.getByText("Quick Commerce")).toBeInTheDocument();
    });

    it("renders removed channels", () => {
        renderComponent();

        expect(screen.getByText("Wholesale")).toBeInTheDocument();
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

        expect(screen.getByText("SOUTH")).toBeInTheDocument();
        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
    });

    it("renders business justification value in textarea", () => {
        renderComponent({
            businessJustification: "Channel amendment required for Q4 launch",
        });

        expect(
            screen.getByLabelText("Business Justification")
        ).toHaveValue("Channel amendment required for Q4 launch");
    });

    it("calls setBusinessJustification when textarea value changes", () => {
        const setBusinessJustification = vi.fn();

        renderComponent({
            businessJustification: "",
            setBusinessJustification,
        });

        fireEvent.change(screen.getByLabelText("Business Justification"), {
            target: {
                value: "Need approval for channel changes",
            },
        });

        expect(setBusinessJustification).toHaveBeenCalledTimes(1);
        expect(setBusinessJustification).toHaveBeenCalledWith(
            "Need approval for channel changes"
        );
    });
});