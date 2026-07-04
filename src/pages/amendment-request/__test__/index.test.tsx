
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest"

import AmendmentRequestPopup from "../index";
import { useGeoExtensionAmendment } from "@/controllers/useGeoExtensionAmendment";
import { useChannelAmendment } from "@/controllers/useChannelAmendment";

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) =>
        open ? <div data-testid="dialog-root">{children}</div> : null,

    DialogContent: ({ children, ...props }: any) => (
        <div data-testid="dialog-content" {...props}>
            {children}
        </div>
    ),

    DialogHeader: ({ children, ...props }: any) => (
        <div data-testid="dialog-header" {...props}>
            {children}
        </div>
    ),

    DialogTitle: ({ children, ...props }: any) => (
        <h2 data-testid="dialog-title" {...props}>
            {children}
        </h2>
    ),

    DialogFooter: ({ children, ...props }: any) => (
        <div data-testid="dialog-footer" {...props}>
            {children}
        </div>
    ),
}));

vi.mock("lucide-react", () => ({
    ChevronLeft: (props: any) => (
        <span data-testid="icon-chevron-left" {...props} />
    ),
    ChevronRight: (props: any) => (
        <span data-testid="icon-chevron-right" {...props} />
    ),
    TriangleAlert: (props: any) => (
        <span data-testid="icon-triangle-alert" {...props} />
    ),
}));

vi.mock("clsx", () => ({
    __esModule: true,
    default: (...args: any[]) => args.flat(Infinity).filter(Boolean).join(" "),
}));

vi.mock("@/pages/amendment-request/cbu-info", () => ({
    default: ({ cbuCode, materialDescription, brand }: any) => (
        <div data-testid="cbu-info">
            <span data-testid="cbu-code">{cbuCode}</span>
            <span data-testid="material-description">{materialDescription}</span>
            <span data-testid="brand">{brand}</span>
        </div>
    ),
}));

vi.mock("@/pages/amendment-request/step-indication", () => ({
    default: ({ steps, currentStep }: any) => (
        <div data-testid="step-indicator">
            Step {currentStep} of {steps.length}
        </div>
    ),
}));

vi.mock("@/constants/amendment-request", () => {
    const StepOne = ({ selectType, selectTypeHandler }: any) => (
        <div data-testid="step-one">
            <div data-testid="selected-type">{selectType ?? "none"}</div>

            <button
                type="button"
                data-testid="select-geo-extension"
                onClick={() => selectTypeHandler("geoExtension")}
            >
                Select Geo Extension
            </button>

            <button
                type="button"
                data-testid="select-channel-amendment"
                onClick={() => selectTypeHandler("channelAmendment")}
            >
                Select Channel Amendment
            </button>
        </div>
    );

    const StepTwo = ({
        selectType,
        geoExtensionAmendment,
        channelAmendment,
    }: any) => (
        <div data-testid="step-two">
            <span data-testid="step-two-type">{selectType}</span>
            <span data-testid="geo-added-count">
                {geoExtensionAmendment?.addedGeoCount}
            </span>
            <span data-testid="channel-added-count">
                {channelAmendment?.addedChannelCount}
            </span>
        </div>
    );

    const StepThree = ({
        selectType,
        geoExtensionAmendment,
        channelAmendment,
    }: any) => (
        <div data-testid="step-three">
            <span data-testid="step-three-type">{selectType}</span>
            <span data-testid="geo-business-justification">
                {geoExtensionAmendment?.businessJustification}
            </span>
            <span data-testid="channel-business-justification">
                {channelAmendment?.businessJustification}
            </span>
        </div>
    );

    return {
        AMENDMENT_STEPS: [
            {
                id: 1,
                label: "Select Type",
                component: StepOne,
            },
            {
                id: 2,
                label: "Configure Changes",
                component: StepTwo,
            },
            {
                id: 3,
                label: "Review & Confirm",
                component: StepThree,
            },
        ],
    };
});

vi.mock("@/controllers/useGeoExtensionAmendment", () => ({
    useGeoExtensionAmendment: vi.fn(),
}));

vi.mock("@/controllers/useChannelAmendment", () => ({
    useChannelAmendment: vi.fn(),
}));

const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    cbuInfo: {
        cbuCode: "CBU-001",
        materialDescription: "Test Material",
        brand: "Test Brand",
    },
    clusters: [
        {
            id: 1,
            clusterId: 1,
            geoId: 1,
            geoName: "N",
            geoKey: "North",
            depotCount: 1,
            depots: [
                {
                    depotId: 10,
                    depotName: "D1",
                    depotKey: "North::D1",
                },
            ],
        },
    ],
    selectedGeo: ["North"],
    selectedDepotKeys: ["North::D1"],
    topChannels: [{ code: "GT", name: "General Trade" }],
    mtSubChannels: [{ code: "MT1", name: "Modern Trade 1", parent: "MT" }],
    channelMapping: {
        North: ["GT"],
    },
};

const geoHookDefault = {
    initialGeoCount: 1,
    initialDepotCount: 1,

    addedGeos: [],
    addedGeoCount: 0,
    removedGeos: [],
    removedGeoCount: 0,

    addedDepots: [],
    addedDepotCount: 0,
    removedDepots: [],
    removedDepotCount: 0,

    clusterDom: [],
    clusterReviewDom: [],

    businessJustification: "",
    geoCheckHandler: vi.fn(),
    depoCheckHandler: vi.fn(),
    allDepotCheckHandler: vi.fn(),
    setBusinessJustification: vi.fn(),
};

const channelHookDefault = {
    addedChannel: [],
    addedChannelCount: 0,
    removedChannel: [],
    removedChannelCount: 0,

    channelHeaderDom: {
        topHeaders: [],
        subHeaders: [],
    },
    channelBodyDom: [],
    channelReviewDom: [],

    onCheckedChangeHandler: vi.fn(),
    onClickChangeHandler: vi.fn(),

    businessJustification: "",
    setBusinessJustification: vi.fn(),
};

describe("AmendmentRequestPopup", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
        });

        (useChannelAmendment as any).mockReturnValue({
            ...channelHookDefault,
        });
    });

    it("does not render dialog content when open is false", () => {
        render(<AmendmentRequestPopup {...defaultProps} open={false} />);

        expect(screen.queryByTestId("dialog-root")).not.toBeInTheDocument();
    });

    it("renders dialog title and initial select type step", () => {
        render(<AmendmentRequestPopup {...defaultProps} />);

        expect(screen.getByTestId("dialog-root")).toBeInTheDocument();
        expect(screen.getByText("Raise Amendment Request")).toBeInTheDocument();
        expect(screen.getByText("Select Type")).toBeInTheDocument();
        expect(screen.getByTestId("step-one")).toBeInTheDocument();
        expect(screen.getByTestId("step-indicator")).toHaveTextContent("Step 1 of 3");
    });

    it("renders CBU info", () => {
        render(<AmendmentRequestPopup {...defaultProps} />);

        expect(screen.getByTestId("cbu-code")).toHaveTextContent("CBU-001");
        expect(screen.getByTestId("material-description")).toHaveTextContent(
            "Test Material"
        );
        expect(screen.getByTestId("brand")).toHaveTextContent("Test Brand");
    });

    it("passes null values to CbuInfo when cbuInfo fields are missing", () => {
        render(<AmendmentRequestPopup {...defaultProps} cbuInfo={{} as any} />);

        expect(screen.getByTestId("cbu-info")).toBeInTheDocument();
    });

    it("calls useGeoExtensionAmendment with geo related props", () => {
        render(<AmendmentRequestPopup {...defaultProps} />);

        expect(useGeoExtensionAmendment).toHaveBeenCalledWith({
            clusters: defaultProps.clusters,
            selectedGeo: defaultProps.selectedGeo,
            selectedDepotKeys: defaultProps.selectedDepotKeys,
        });
    });

    it("calls useChannelAmendment with channel related props", () => {
        render(<AmendmentRequestPopup {...defaultProps} />);

        expect(useChannelAmendment).toHaveBeenCalledWith({
            topChannels: defaultProps.topChannels,
            mtSubChannels: defaultProps.mtSubChannels,
            channelMapping: defaultProps.channelMapping,
        });
    });

    it("disables Continue button on step 1 when no amendment type is selected", () => {
        render(<AmendmentRequestPopup {...defaultProps} />);

        expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
    });

    it("enables Continue button after selecting geo extension", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));

        expect(screen.getByRole("button", { name: /continue/i })).not.toBeDisabled();
        expect(screen.getByTestId("selected-type")).toHaveTextContent("geoExtension");
    });

    it("toggles selected amendment type off when same type is clicked again", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        expect(screen.getByRole("button", { name: /continue/i })).not.toBeDisabled();

        await user.click(screen.getByTestId("select-geo-extension"));

        expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
        expect(screen.getByTestId("selected-type")).toHaveTextContent("none");
    });

    it("moves to geo extension step 2 after selecting geo extension and clicking Continue", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(screen.getByTestId("step-two")).toBeInTheDocument();
        expect(screen.getByTestId("step-two-type")).toHaveTextContent("geoExtension");
        expect(screen.getByText("Geo Extension")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /back/i })).toBeInTheDocument();
    });

    it("moves to channel amendment step 2 after selecting channel amendment and clicking Continue", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-channel-amendment"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(screen.getByTestId("step-two")).toBeInTheDocument();
        expect(screen.getByTestId("step-two-type")).toHaveTextContent(
            "channelAmendment"
        );
        expect(screen.getByText("Channel Extension")).toBeInTheDocument();
    });

    it("goes back from step 2 to step 1", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(screen.getByTestId("step-two")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: /back/i }));

        expect(screen.getByTestId("step-one")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /back/i })).not.toBeInTheDocument();
    });

    it("keeps Review Changes button disabled on geo step 2 when there are no geo changes", async () => {
        const user = userEvent.setup();

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(screen.getByRole("button", { name: /review changes/i })).toBeDisabled();
    });

    it("enables Review Changes on geo step 2 when added depot count is greater than zero", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedDepots: ["North::D2"],
            addedDepotCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(
            screen.getByRole("button", { name: /review changes/i })
        ).not.toBeDisabled();
    });

    it("enables Review Changes on geo step 2 when removed geo count is greater than zero", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            removedGeos: ["North"],
            removedGeoCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(
            screen.getByRole("button", { name: /review changes/i })
        ).not.toBeDisabled();
    });

    it("enables Review Changes on geo step 2 when removed depot count is greater than zero", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            removedDepots: ["North::D1"],
            removedDepotCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(
            screen.getByRole("button", { name: /review changes/i })
        ).not.toBeDisabled();
    });

    it("enables Review Changes on geo step 2 when added geo has at least one added depot", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedGeos: ["South"],
            addedGeoCount: 1,
            addedDepots: ["South::D3"],
            addedDepotCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(
            screen.getByRole("button", { name: /review changes/i })
        ).not.toBeDisabled();
    });

    it("keeps Review Changes disabled when added geo has no added depot", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedGeos: ["South"],
            addedGeoCount: 1,
            addedDepots: [],
            addedDepotCount: 0,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(screen.getByRole("button", { name: /review changes/i })).toBeDisabled();
    });

    it("enables Review Changes on channel step 2 when channel changes exist", async () => {
        const user = userEvent.setup();

        (useChannelAmendment as any).mockReturnValue({
            ...channelHookDefault,
            addedChannel: ["North::MT1"],
            addedChannelCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-channel-amendment"));
        await user.click(screen.getByRole("button", { name: /continue/i }));

        expect(
            screen.getByRole("button", { name: /review changes/i })
        ).not.toBeDisabled();
    });

    it("moves to step 3 after valid geo step 2 and clicking Review Changes", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedDepots: ["North::D2"],
            addedDepotCount: 1,
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));
        await user.click(screen.getByRole("button", { name: /review changes/i }));

        expect(screen.getByTestId("step-three")).toBeInTheDocument();
        expect(screen.getByText("Review & Confirm")).toBeInTheDocument();

        expect(
            screen.getByRole("button", { name: /confirm & submit sr/i })
        ).toBeDisabled();
    });

    it("enables Confirm & Submit SR on geo step 3 when business justification exists", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedDepots: ["North::D2"],
            addedDepotCount: 1,
            businessJustification: "Need geo extension",
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));
        await user.click(screen.getByRole("button", { name: /review changes/i }));

        expect(
            screen.getByRole("button", { name: /confirm & submit sr/i })
        ).not.toBeDisabled();
    });

    it("enables Confirm & Submit SR on channel step 3 when business justification exists", async () => {
        const user = userEvent.setup();

        (useChannelAmendment as any).mockReturnValue({
            ...channelHookDefault,
            addedChannel: ["North::MT1"],
            addedChannelCount: 1,
            businessJustification: "Need channel extension",
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-channel-amendment"));
        await user.click(screen.getByRole("button", { name: /continue/i }));
        await user.click(screen.getByRole("button", { name: /review changes/i }));

        expect(
            screen.getByRole("button", { name: /confirm & submit sr/i })
        ).not.toBeDisabled();
    });

    it("does not move beyond final step when Confirm & Submit SR is clicked", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedDepots: ["North::D2"],
            addedDepotCount: 1,
            businessJustification: "Need geo extension",
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));
        await user.click(screen.getByRole("button", { name: /review changes/i }));

        expect(screen.getByTestId("step-indicator")).toHaveTextContent("Step 3 of 3");

        await user.click(screen.getByRole("button", { name: /confirm & submit sr/i }));

        expect(screen.getByTestId("step-indicator")).toHaveTextContent("Step 3 of 3");
    });

    it("calls onOpenChange(false) when Cancel is clicked", async () => {
        const user = userEvent.setup();
        const onOpenChange = vi.fn();

        render(
            <AmendmentRequestPopup
                {...defaultProps}
                onOpenChange={onOpenChange}
            />
        );

        await user.click(screen.getByRole("button", { name: /cancel/i }));

        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it("applies amber button class on step 3", async () => {
        const user = userEvent.setup();

        (useGeoExtensionAmendment as any).mockReturnValue({
            ...geoHookDefault,
            addedDepots: ["North::D2"],
            addedDepotCount: 1,
            businessJustification: "Need geo extension",
        });

        render(<AmendmentRequestPopup {...defaultProps} />);

        await user.click(screen.getByTestId("select-geo-extension"));
        await user.click(screen.getByRole("button", { name: /continue/i }));
        await user.click(screen.getByRole("button", { name: /review changes/i }));

        expect(
            screen.getByRole("button", { name: /confirm & submit sr/i })
        ).toHaveClass("bg-amber-600");
    });
});
