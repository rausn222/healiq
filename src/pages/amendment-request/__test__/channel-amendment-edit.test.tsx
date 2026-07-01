import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import ChannelAmendmentEdit from "../channel-amendment-edit";

vi.mock("@/components/ui/checkbox", () => ({
    Checkbox: ({
        checked,
        onCheckedChange,
        className,
    }: {
        checked?: boolean;
        onCheckedChange?: (checked: boolean) => void;
        className?: string;
    }) => (
        <input
            type="checkbox"
            className={className}
            checked={Boolean(checked)}
            onChange={(event) => onCheckedChange?.(event.target.checked)}
        />
    ),
}));

vi.mock("lucide-react", () => ({
    MapPin: () => <svg data-testid="map-pin-icon" />,
    Plus: () => <svg data-testid="plus-icon" />,
    X: () => <svg data-testid="x-icon" />,
}));

vi.mock("@/constants/amendment-request", () => ({
    CHANNEL_AMENDMENT_INDICATOR: [
        {
            label: "Current",
            style: "bg-blue-100 text-blue-700",
            icon: null,
        },
        {
            label: "Added",
            style: "bg-emerald-100 text-emerald-700",
            icon: () => <svg data-testid="indicator-added-icon" />,
        },
        {
            label: "Removed",
            style: "bg-red-100 text-red-700",
            icon: () => <svg data-testid="indicator-removed-icon" />,
        },
    ],
}));

const defaultProps = {
    addedChannelCount: 2,
    removedChannelCount: 1,
    onCheckedChangeHandler: vi.fn(),
    onClickChangeHandler: vi.fn(),
    channelHeaderDom: {
        topHeaders: [
            {
                key: "cluster",
                title: "Cluster",
                isAllChecked: false,
            },
            {
                key: "MT",
                title: "Modern Trade",
                isAllChecked: false,
            },
            {
                key: "GT",
                title: "General Trade",
                isAllChecked: false,
            },
            {
                key: "ECOM",
                title: "E-Commerce",
                isAllChecked: true,
            },
        ],
        subHeaders: [
            {
                key: "mtOnline",
                title: "MT Online",
                isAllChecked: false,
            },
            {
                key: "gtRetail",
                title: "GT Retail",
                isAllChecked: true,
            },
            {
                key: "ecomMarketplace",
                title: "Marketplace",
                isAllChecked: false,
            },
        ],
    },
    channelBodyDom: [
        {
            cluster: "East",
            channels: [
                {
                    key: "east-mt-online",
                    isChecked: true,
                    isPreChecked: true,
                },
                {
                    key: "east-gt-retail",
                    isChecked: true,
                    isPreChecked: false,
                },
                {
                    key: "east-ecom-marketplace",
                    isChecked: false,
                    isPreChecked: true,
                },
            ],
        },
        {
            cluster: "West",
            channels: [
                {
                    key: "west-mt-online",
                    isChecked: false,
                    isPreChecked: false,
                },
                {
                    key: "west-gt-retail",
                    isChecked: true,
                    isPreChecked: true,
                },
                {
                    key: "west-ecom-marketplace",
                    isChecked: false,
                    isPreChecked: false,
                },
            ],
        },
    ],
};

const renderComponent = (props = {}) => {
    const mergedProps = {
        ...defaultProps,
        onCheckedChangeHandler: vi.fn(),
        onClickChangeHandler: vi.fn(),
        ...props,
    };

    return {
        ...render(<ChannelAmendmentEdit {...(mergedProps as any)} />),
        props: mergedProps,
    };
};

describe("ChannelAmendmentEdit", () => {
    it("renders channel amendment indicators", () => {
        renderComponent();

        expect(screen.getByText("Current")).toBeInTheDocument();
        expect(screen.getByText("Added")).toBeInTheDocument();
        expect(screen.getByText("Removed")).toBeInTheDocument();

        expect(screen.getByTestId("indicator-added-icon")).toBeInTheDocument();
        expect(screen.getByTestId("indicator-removed-icon")).toBeInTheDocument();
    });

    it("renders top header labels", () => {
        renderComponent();

        expect(screen.getByText("Cluster")).toBeInTheDocument();
        expect(screen.getByText("MT")).toBeInTheDocument();
        expect(screen.getByText("General Trade")).toBeInTheDocument();
        expect(screen.getByText("E-Commerce")).toBeInTheDocument();
    });

    it("renders sub header labels", () => {
        renderComponent();

        expect(screen.getByText("MT Online")).toBeInTheDocument();
        expect(screen.getByText("GT Retail")).toBeInTheDocument();
        expect(screen.getByText("Marketplace")).toBeInTheDocument();
    });

    it("renders cluster rows", () => {
        renderComponent();

        expect(screen.getByText("East")).toBeInTheDocument();
        expect(screen.getByText("West")).toBeInTheDocument();
    });

    it("calls onCheckedChangeHandler when a channel checkbox changes", () => {
        const onCheckedChangeHandler = vi.fn();

        renderComponent({
            onCheckedChangeHandler,
        });

        const checkboxes = screen.getAllByRole("checkbox");

        fireEvent.click(checkboxes[0]);

        expect(onCheckedChangeHandler).toHaveBeenCalledTimes(1);
        expect(onCheckedChangeHandler).toHaveBeenCalledWith(false, "east-mt-online");
    });

    it("calls onClickChangeHandler when clickable top header is clicked", () => {
        const onClickChangeHandler = vi.fn();

        renderComponent({
            onClickChangeHandler,
        });

        fireEvent.click(screen.getByText("General Trade"));

        expect(onClickChangeHandler).toHaveBeenCalledTimes(1);
        expect(onClickChangeHandler).toHaveBeenCalledWith(true, "GT");
    });

    it("calls onClickChangeHandler when clickable sub header is clicked", () => {
        const onClickChangeHandler = vi.fn();

        renderComponent({
            onClickChangeHandler,
        });

        fireEvent.click(screen.getByText("GT Retail"));

        expect(onClickChangeHandler).toHaveBeenCalledTimes(1);
        expect(onClickChangeHandler).toHaveBeenCalledWith(false, "gtRetail");
    });

    it("renders added and removed channel count summary", () => {
        renderComponent();

        expect(screen.getByText(/channel slot to add across clusters/i)).toBeInTheDocument();
        expect(screen.getByText(/channel slot to remove across clusters/i)).toBeInTheDocument();
    });
});