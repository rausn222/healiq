import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import ReviewStep from "../review-step";

vi.mock("@/constants/amendment-request", () => {
    const GeoExtensionReviewComponent = (props: Record<string, unknown>) => (
        <div data-testid="geo-extension-review-component">
            <span>Geo Extension Review Component</span>
            <span data-testid="geo-review-props">{JSON.stringify(props)}</span>
        </div>
    );

    const ChannelAmendmentReviewComponent = (props: Record<string, unknown>) => (
        <div data-testid="channel-amendment-review-component">
            <span>Channel Amendment Review Component</span>
            <span data-testid="channel-review-props">{JSON.stringify(props)}</span>
        </div>
    );

    return {
        REVIEW_VIEW_COMPONENT: {
            geoExtension: GeoExtensionReviewComponent,
            channelAmendment: ChannelAmendmentReviewComponent,
        },
    };
});

describe("ReviewStep", () => {
    it("renders geo extension review component when selectType is geoExtension", () => {
        render(
            <ReviewStep
                selectType="geoExtension"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                    cbuCode: "CBU-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(screen.getByTestId("geo-extension-review-component")).toBeInTheDocument();
        expect(screen.getByText("Geo Extension Review Component")).toBeInTheDocument();
        expect(screen.queryByTestId("channel-amendment-review-component")).not.toBeInTheDocument();
    });

    it("passes geoExtensionAmendment props to geo extension review component", () => {
        render(
            <ReviewStep
                selectType="geoExtension"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                    cbuCode: "CBU-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(screen.getByTestId("geo-review-props")).toHaveTextContent("MAT-001");
        expect(screen.getByTestId("geo-review-props")).toHaveTextContent("CBU-001");
        expect(screen.getByTestId("geo-review-props")).not.toHaveTextContent("Modern Trade");
    });

    it("renders channel amendment review component when selectType is channelAmendment", () => {
        render(
            <ReviewStep
                selectType="channelAmendment"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                    cbuCode: "CBU-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                    customerCode: "CUS-001",
                } as any}
            />
        );

        expect(screen.getByTestId("channel-amendment-review-component")).toBeInTheDocument();
        expect(screen.getByText("Channel Amendment Review Component")).toBeInTheDocument();
        expect(screen.queryByTestId("geo-extension-review-component")).not.toBeInTheDocument();
    });

    it("passes channelAmendment props to channel amendment review component", () => {
        render(
            <ReviewStep
                selectType="channelAmendment"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                    cbuCode: "CBU-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                    customerCode: "CUS-001",
                } as any}
            />
        );

        expect(screen.getByTestId("channel-review-props")).toHaveTextContent("Modern Trade");
        expect(screen.getByTestId("channel-review-props")).toHaveTextContent("CUS-001");
        expect(screen.getByTestId("channel-review-props")).not.toHaveTextContent("MAT-001");
    });

    it("renders nothing when selectType is unsupported", () => {
        const { container } = render(
            <ReviewStep
                selectType={"unsupportedType" as any}
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(container).toBeEmptyDOMElement();
    });

    it("renders safely when geoExtensionAmendment is empty", () => {
        render(
            <ReviewStep
                selectType="geoExtension"
                geoExtensionAmendment={{} as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(screen.getByTestId("geo-extension-review-component")).toBeInTheDocument();
        expect(screen.getByTestId("geo-review-props")).toHaveTextContent("{}");
    });

    it("renders safely when channelAmendment is empty", () => {
        render(
            <ReviewStep
                selectType="channelAmendment"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                } as any}
                channelAmendment={{} as any}
            />
        );

        expect(screen.getByTestId("channel-amendment-review-component")).toBeInTheDocument();
        expect(screen.getByTestId("channel-review-props")).toHaveTextContent("{}");
    });

    it("renders only one review component at a time", () => {
        render(
            <ReviewStep
                selectType="geoExtension"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                } as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(screen.getByTestId("geo-extension-review-component")).toBeInTheDocument();
        expect(screen.queryByTestId("channel-amendment-review-component")).not.toBeInTheDocument();
    });
});