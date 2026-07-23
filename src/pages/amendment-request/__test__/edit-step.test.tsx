import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import EditStep from "../edit-step";

vi.mock("@/constants/amendment-request", () => {
    const GeoExtensionComponent = (props: Record<string, unknown>) => (
        <div data-testid="geo-extension-component">
            <p>Geo Extension Component</p>
            <span data-testid="geo-props">{JSON.stringify(props)}</span>
        </div>
    );

    const ChannelAmendmentComponent = (props: Record<string, unknown>) => (
        <div data-testid="channel-amendment-component">
            <p>Channel Amendment Component</p>
            <span data-testid="channel-props">{JSON.stringify(props)}</span>
        </div>
    );

    const SourcingAmendmentComponent = (props: Record<string, unknown>) => (
        <div data-testid="sourcing-amendment-component">
            <p>Sourcing Amendment Component</p>
            <span data-testid="sourcing-props">{JSON.stringify(props)}</span>
        </div>
    );

    const NetworkChangeDateAmendmentComponent = (
        props: Record<string, unknown>
    ) => (
        <div data-testid="network-change-date-amendment-component">
            <p>Network Change Date Amendment Component</p>
            <span data-testid="network-change-date-props">
                {JSON.stringify(props)}
            </span>
        </div>
    );

    const CustomerChainAmendmentComponent = (
        props: Record<string, unknown>
    ) => (
        <div data-testid="customer-chain-amendment-component">
            <p>Customer Chain Amendment Component</p>
            <span data-testid="customer-chain-props">
                {JSON.stringify(props)}
            </span>
        </div>
    );

    return {
        EDIT_VIEW_COMPONENT: {
            geoExtension: GeoExtensionComponent,
            channelAmendment: ChannelAmendmentComponent,
            sourcingAmendment: SourcingAmendmentComponent,
            networkChangeDateAmendment: NetworkChangeDateAmendmentComponent,
            customerChainAmendment: CustomerChainAmendmentComponent,
        },
    };
});

const defaultEditStepProps = {
    selectType: "geoExtension" as const,

    geoExtensionAmendment: {
        materialCode: "MAT-001",
        cbuCode: "CBU-001",
    } as any,

    channelAmendment: {
        channel: "Modern Trade",
        customerCode: "CUS-001",
    } as any,

    sourcingAmendment: {
        sourcingType: "single",
        depotCode: "DEPOT-001",
    } as any,

    networkChangeDateAmendment: {
        requestedNCDate: "2026-08-21",
        clearanceNote: "Approved",
    } as any,

    customerChainAmendment: {
        cluster: "Rajasthan",
        customerChains: ["CUST-001"],
    } as any,
};

describe("EditStep", () => {
    it.each([
        [
            "geoExtension",
            "geo-extension-component",
            "Geo Extension Component",
            "geo-props",
            ["MAT-001", "CBU-001"],
            "Modern Trade",
            "channel-amendment-component",
        ],
        [
            "channelAmendment",
            "channel-amendment-component",
            "Channel Amendment Component",
            "channel-props",
            ["Modern Trade", "CUS-001"],
            "MAT-001",
            "geo-extension-component",
        ],
    ] as const)(
        "renders %s component and passes its props",
        (
            selectType,
            componentTestId,
            componentText,
            propsTestId,
            expectedProps,
            unexpectedText,
            excludedComponentTestId
        ) => {
            render(
                <EditStep
                    {...defaultEditStepProps}
                    selectType={selectType}
                />
            );

            expect(screen.getByTestId(componentTestId)).toBeInTheDocument();
            expect(screen.getByText(componentText)).toBeInTheDocument();
            expect(screen.queryByTestId(excludedComponentTestId)).not.toBeInTheDocument();
            expect(screen.getByTestId(propsTestId)).toHaveTextContent(
                expectedProps[0]
            );
            expect(screen.getByTestId(propsTestId)).toHaveTextContent(
                expectedProps[1]
            );
            expect(screen.getByTestId(propsTestId)).not.toHaveTextContent(
                unexpectedText
            );
        }
    );

    it("renders sourcing amendment component when selectType is sourcingAmendment", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="sourcingAmendment"
            />
        );

        expect(
            screen.getByTestId("sourcing-amendment-component")
        ).toBeInTheDocument();
        expect(screen.getByText("Sourcing Amendment Component")).toBeInTheDocument();
        expect(
            screen.queryByTestId("geo-extension-component")
        ).not.toBeInTheDocument();
        expect(
            screen.queryByTestId("channel-amendment-component")
        ).not.toBeInTheDocument();
    });

    it("passes sourcingAmendment props to sourcing amendment component", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="sourcingAmendment"
            />
        );

        expect(screen.getByTestId("sourcing-props")).toHaveTextContent("single");
        expect(screen.getByTestId("sourcing-props")).toHaveTextContent(
            "DEPOT-001"
        );
        expect(screen.getByTestId("sourcing-props")).not.toHaveTextContent(
            "MAT-001"
        );
    });

    it("renders network change date amendment component when selectType is networkChangeDateAmendment", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="networkChangeDateAmendment"
            />
        );

        expect(
            screen.getByTestId("network-change-date-amendment-component")
        ).toBeInTheDocument();
        expect(
            screen.getByText("Network Change Date Amendment Component")
        ).toBeInTheDocument();
        expect(
            screen.queryByTestId("geo-extension-component")
        ).not.toBeInTheDocument();
    });

    it("passes networkChangeDateAmendment props to network change date component", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="networkChangeDateAmendment"
            />
        );

        expect(screen.getByTestId("network-change-date-props")).toHaveTextContent(
            "2026-08-21"
        );
        expect(screen.getByTestId("network-change-date-props")).toHaveTextContent(
            "Approved"
        );
        expect(screen.getByTestId("network-change-date-props")).not.toHaveTextContent(
            "Modern Trade"
        );
    });

    it("renders customer chain amendment component when selectType is customerChainAmendment", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="customerChainAmendment"
            />
        );

        expect(
            screen.getByTestId("customer-chain-amendment-component")
        ).toBeInTheDocument();
        expect(
            screen.getByText("Customer Chain Amendment Component")
        ).toBeInTheDocument();
        expect(
            screen.queryByTestId("geo-extension-component")
        ).not.toBeInTheDocument();
    });

    it("passes customerChainAmendment props to customer chain component", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="customerChainAmendment"
            />
        );

        expect(screen.getByTestId("customer-chain-props")).toHaveTextContent(
            "Rajasthan"
        );
        expect(screen.getByTestId("customer-chain-props")).toHaveTextContent(
            "CUST-001"
        );
        expect(screen.getByTestId("customer-chain-props")).not.toHaveTextContent(
            "MAT-001"
        );
    });

    it("renders nothing when selectType is unsupported", () => {
        const { container } = render(
            <EditStep
                {...defaultEditStepProps}
                selectType={"unsupported" as any}
            />
        );

        expect(container).toBeEmptyDOMElement();
    });

    it("renders safely when geoExtensionAmendment is empty", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="geoExtension"
                geoExtensionAmendment={{} as any}
            />
        );

        expect(screen.getByTestId("geo-extension-component")).toBeInTheDocument();
    });

    it("renders safely when channelAmendment is empty", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="channelAmendment"
                channelAmendment={{} as any}
            />
        );

        expect(
            screen.getByTestId("channel-amendment-component")
        ).toBeInTheDocument();
    });

    it("renders safely when sourcingAmendment is empty", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="sourcingAmendment"
                sourcingAmendment={{} as any}
            />
        );

        expect(
            screen.getByTestId("sourcing-amendment-component")
        ).toBeInTheDocument();
    });

    it("renders safely when networkChangeDateAmendment is empty", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="networkChangeDateAmendment"
                networkChangeDateAmendment={{} as any}
            />
        );

        expect(
            screen.getByTestId("network-change-date-amendment-component")
        ).toBeInTheDocument();
    });

    it("renders safely when customerChainAmendment is empty", () => {
        render(
            <EditStep
                {...defaultEditStepProps}
                selectType="customerChainAmendment"
                customerChainAmendment={{} as any}
            />
        );

        expect(
            screen.getByTestId("customer-chain-amendment-component")
        ).toBeInTheDocument();
    });
});