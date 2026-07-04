import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import EditStep from "../edit-step";

vi.mock("@/constants/amendment-request", () => {
    const GeoExtensionComponent = (props: Record<string, unknown>) => (
        <div data-testid="geo-extension-component">
            <span>Geo Extension Component</span>
            <span data-testid="geo-props">{JSON.stringify(props)}</span>
        </div>
    );

    const ChannelAmendmentComponent = (props: Record<string, unknown>) => (
        <div data-testid="channel-amendment-component">
            <span>Channel Amendment Component</span>
            <span data-testid="channel-props">{JSON.stringify(props)}</span>
        </div>
    );

    return {
        EDIT_VIEW_COMPONENT: {
            geoExtension: GeoExtensionComponent,
            channelAmendment: ChannelAmendmentComponent,
        },
    };
});

describe("EditStep", () => {
    it("renders geo extension component when selectType is geoExtension", () => {
        render(
            <EditStep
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

        expect(screen.getByTestId("geo-extension-component")).toBeInTheDocument();
        expect(screen.getByText("Geo Extension Component")).toBeInTheDocument();
        expect(screen.queryByTestId("channel-amendment-component")).not.toBeInTheDocument();
    });

    it("passes geoExtensionAmendment props to geo extension component", () => {
        render(
            <EditStep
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

        expect(screen.getByTestId("geo-props")).toHaveTextContent("MAT-001");
        expect(screen.getByTestId("geo-props")).toHaveTextContent("CBU-001");
        expect(screen.getByTestId("geo-props")).not.toHaveTextContent("Modern Trade");
    });

    it("renders channel amendment component when selectType is channelAmendment", () => {
        render(
            <EditStep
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

        expect(screen.getByTestId("channel-amendment-component")).toBeInTheDocument();
        expect(screen.getByText("Channel Amendment Component")).toBeInTheDocument();
        expect(screen.queryByTestId("geo-extension-component")).not.toBeInTheDocument();
    });

    it("passes channelAmendment props to channel amendment component", () => {
        render(
            <EditStep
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

        expect(screen.getByTestId("channel-props")).toHaveTextContent("Modern Trade");
        expect(screen.getByTestId("channel-props")).toHaveTextContent("CUS-001");
        expect(screen.getByTestId("channel-props")).not.toHaveTextContent("MAT-001");
    });

    it("renders nothing when selectType is unsupported", () => {
        const { container } = render(
            <EditStep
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
            <EditStep
                selectType="geoExtension"
                geoExtensionAmendment={{} as any}
                channelAmendment={{
                    channel: "Modern Trade",
                } as any}
            />
        );

        expect(screen.getByTestId("geo-extension-component")).toBeInTheDocument();
    });

    it("renders safely when channelAmendment is empty", () => {
        render(
            <EditStep
                selectType="channelAmendment"
                geoExtensionAmendment={{
                    materialCode: "MAT-001",
                } as any}
                channelAmendment={{} as any}
            />
        );

        expect(screen.getByTestId("channel-amendment-component")).toBeInTheDocument();
    });
});