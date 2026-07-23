import { render, screen, within, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import type { IGeoExtensionProps } from "@/../shared/types/amendment-request";
import GeoExtensionReview from "../geo-extension-review";

vi.mock("@/constants/amendment-request", () => ({
    GEO_REVIEW_SECTION: [
        {
            key: "existing",
            title: "Existing Geography",
        },
        {
            key: "added",
            title: "New Geography Addition",
        },
        {
            key: "removed",
            title: "Removed Geography",
        },
    ],
    GEO_EXTENSION_REVIEW_INDICATOR: [
        {
            label: "Current selection",
            bgColor: "bg-blue-500",
        },
        {
            label: "New addition",
            bgColor: "bg-emerald-500",
        },
        {
            label: "Removed selection",
            bgColor: "bg-red-500",
        },
    ],
    APPROVAL_CHAIN: ["Requester", "Approver", "Final Approver"],
}));

vi.mock("../business-justification", () => ({
    BusinessJustificationReview: ({
        effectiveDate,
        businessJustification,
    }: {
        effectiveDate?: string;
        businessJustification?: string;
    }) => (
        <div data-testid="business-justification-review">
            <span data-testid="effective-date">{effectiveDate}</span>
            <span data-testid="business-justification">
                {businessJustification}
            </span>
        </div>
    ),
}));

vi.mock("../approval-chain", () => ({
    default: () => <div data-testid="approval-chain">Approval Chain</div>,
}));

describe("GeoExtensionReview", () => {
    const mockClusterReviewDom = [
        {
            id: 1,
            geoName: "West Bengal",
            isExist: true,
            isAdded: false,
            isRemoved: false,
            addedDepotCount: 1,
            removedDepotCount: 1,
            depots: [
                {
                    depotId: 101,
                    depotKey: "depot-101",
                    depotName: "Kolkata Depot",
                    isExist: true,
                    isAdded: false,
                    isRemoved: false,
                    isPreSelected: false,
                },
                {
                    depotId: 102,
                    depotKey: "depot-102",
                    depotName: "Howrah Depot",
                    isExist: false,
                    isAdded: true,
                    isRemoved: false,
                    isPreSelected: false,
                },
                {
                    depotId: 103,
                    depotKey: "depot-103",
                    depotName: "Old Depot",
                    isExist: true,
                    isAdded: false,
                    isRemoved: true,
                    isPreSelected: false,
                },
            ],
        },
        {
            id: 2,
            geoName: "Odisha",
            isExist: false,
            isAdded: true,
            isRemoved: false,
            addedDepotCount: 1,
            removedDepotCount: 0,
            depots: [
                {
                    depotId: 104,
                    depotKey: "depot-104",
                    depotName: "Bhubaneswar Depot",
                    isExist: false,
                    isAdded: true,
                    isRemoved: false,
                    isPreSelected: false,
                },
            ],
        },
        {
            id: 3,
            geoName: "Bihar",
            isExist: false,
            isAdded: false,
            isRemoved: true,
            addedDepotCount: 0,
            removedDepotCount: 1,
            depots: [
                {
                    depotId: 105,
                    depotKey: "depot-105",
                    depotName: "Patna Depot",
                    isExist: false,
                    isAdded: false,
                    isRemoved: true,
                    isPreSelected: false,
                },
            ],
        },
    ];

    const renderComponent = (props: Partial<IGeoExtensionProps> = {}) => {
        const defaultProps = {
            clusterReviewDom: mockClusterReviewDom as any,
            effectiveDate: "2026-07-25",
            businessJustification: "Required for geo extension approval",
        } as IGeoExtensionProps;

        return render(
            <GeoExtensionReview
                {...({
                    ...defaultProps,
                    ...props,
                } as IGeoExtensionProps)}
            />
        );
    };

    it("renders geo extension review indicators", () => {
        renderComponent();

        expect(screen.getByText("Current selection")).toBeInTheDocument();
        expect(screen.getByText("New addition")).toBeInTheDocument();
        expect(screen.getByText("Removed selection")).toBeInTheDocument();
    });

    it("renders changes requested section with available section count", () => {
        renderComponent();

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
        expect(screen.getByText("3 Sections")).toBeInTheDocument();
    });

    it("renders available review sections in collapsed state initially", () => {
        renderComponent();

        expect(screen.getByText("Existing Geography")).toBeInTheDocument();
        expect(screen.getByText("New Geography Addition")).toBeInTheDocument();
        expect(screen.getByText("Removed Geography")).toBeInTheDocument();

        expect(screen.queryByText("Geography")).not.toBeInTheDocument();
        expect(screen.queryByText("Depots")).not.toBeInTheDocument();
    });

    it("expands existing section and shows only existing non-removed depots", () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole("button", {
                name: /Existing Geography/i,
            })
        );

        expect(screen.getByText("Geography")).toBeInTheDocument();
        expect(screen.getByText("Depots")).toBeInTheDocument();

        expect(screen.getByText("West Bengal")).toBeInTheDocument();
        expect(screen.getByText("Kolkata Depot")).toBeInTheDocument();

        expect(screen.queryByText("Howrah Depot")).not.toBeInTheDocument();
        expect(screen.queryByText("Old Depot")).not.toBeInTheDocument();
    });

    it("expands added section and shows only added depots", () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole("button", {
                name: /New Geography Addition/i,
            })
        );

        expect(screen.getByText("West Bengal")).toBeInTheDocument();
        expect(screen.getByText("Howrah Depot")).toBeInTheDocument();

        expect(screen.getByText("Odisha")).toBeInTheDocument();
        expect(screen.getByText("Bhubaneswar Depot")).toBeInTheDocument();

        expect(screen.queryByText("Kolkata Depot")).not.toBeInTheDocument();
        expect(screen.queryByText("Old Depot")).not.toBeInTheDocument();
    });

    it("expands removed section and shows only removed depots", () => {
        renderComponent();

        fireEvent.click(
            screen.getByRole("button", {
                name: /Removed Geography/i,
            })
        );

        expect(screen.getByText("West Bengal")).toBeInTheDocument();
        expect(screen.getByText("Old Depot")).toBeInTheDocument();

        expect(screen.getByText("Bihar")).toBeInTheDocument();
        expect(screen.getByText("Patna Depot")).toBeInTheDocument();

        expect(screen.queryByText("Kolkata Depot")).not.toBeInTheDocument();
        expect(screen.queryByText("Howrah Depot")).not.toBeInTheDocument();
    });

    it("toggles section collapse when clicked again", () => {
        renderComponent();

        const existingSectionButton = screen.getByRole("button", {
            name: /Existing Geography/i,
        });

        fireEvent.click(existingSectionButton);

        expect(screen.getByText("West Bengal")).toBeInTheDocument();
        expect(screen.getByText("Kolkata Depot")).toBeInTheDocument();

        fireEvent.click(existingSectionButton);

        expect(screen.queryByText("Kolkata Depot")).not.toBeInTheDocument();
    });

    it("sets aria-expanded correctly while toggling section", () => {
        renderComponent();

        const existingSectionButton = screen.getByRole("button", {
            name: /Existing Geography/i,
        });

        expect(existingSectionButton).toHaveAttribute("aria-expanded", "false");

        fireEvent.click(existingSectionButton);

        expect(existingSectionButton).toHaveAttribute("aria-expanded", "true");

        fireEvent.click(existingSectionButton);

        expect(existingSectionButton).toHaveAttribute("aria-expanded", "false");
    });

    it("renders empty state when no geography extension changes are available", () => {
        renderComponent({
            clusterReviewDom: [],
        });

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
        expect(screen.getByText("0 Sections")).toBeInTheDocument();

        expect(
            screen.getByText(
                "No geography extension changes are available for review."
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText(
                "Requested depot extension changes will appear here."
            )
        ).toBeInTheDocument();
    });

    it("does not show section if filtered reviewDom has no depot", () => {
        renderComponent({
            clusterReviewDom: [
                {
                    id: 1,
                    clusterId: 1,
                    geoId: 1,
                    geoKey: "empty-geography",
                    geoName: "Empty Geography",
                    isExist: true,
                    isAdded: false,
                    isRemoved: false,
                    addedDepotCount: 0,
                    removedDepotCount: 0,
                    depotCount: 0,
                    isPreSelected: false,
                    depots: [],
                },
            ] as any,
        });

        expect(screen.getByText("0 Sections")).toBeInTheDocument();
        expect(screen.queryByText("Existing Geography")).not.toBeInTheDocument();
        expect(screen.queryByText("Empty Geography")).not.toBeInTheDocument();
    });

    it("renders business justification review with effective date and justification", () => {
        renderComponent();

        expect(
            screen.getByTestId("business-justification-review")
        ).toBeInTheDocument();

        expect(screen.getByTestId("effective-date")).toHaveTextContent(
            "2026-07-25"
        );

        expect(screen.getByTestId("business-justification")).toHaveTextContent(
            "Required for geo extension approval"
        );
    });

    it("renders approval chain section", () => {
        renderComponent();

        expect(screen.getByTestId("approval-chain")).toBeInTheDocument();
        expect(screen.getByText("Approval Chain")).toBeInTheDocument();
    });

    it("keeps main review container scrollable with max height", () => {
        const { container } = renderComponent();

        const mainContainer = container.firstElementChild;

        expect(mainContainer).toHaveClass("max-h-[70vh]");
        expect(mainContainer).toHaveClass("overflow-y-auto");
        expect(mainContainer).toHaveClass("pr-1");
    });

    it("keeps changes requested list scrollable with fixed max height", () => {
        renderComponent();

        const changesRequestedSection = screen
            .getByText("Changes Requested")
            .closest(".rounded-xl");

        expect(changesRequestedSection).toBeInTheDocument();

        const scrollableContent = changesRequestedSection?.querySelector(
            ".max-h-\\[275px\\]"
        );

        expect(scrollableContent).toBeInTheDocument();
        expect(scrollableContent).toHaveClass("overflow-y-auto");
        expect(scrollableContent).toHaveClass("p-4");
    });

    it("renders singular section text when only one section is available", () => {
        renderComponent({
            clusterReviewDom: [
                {
                    id: 4,
                    clusterId: 4,
                    geoId: 4,
                    geoKey: "west-bengal",
                    geoName: "West Bengal",
                    isExist: true,
                    isAdded: false,
                    isRemoved: false,
                    addedDepotCount: 0,
                    removedDepotCount: 0,
                    depotCount: 1,
                    isPreSelected: false,
                    depots: [
                        {
                            depotId: 106,
                            depotKey: "depot-106",
                            depotName: "Kolkata Depot",
                            isExist: true,
                            isAdded: false,
                            isRemoved: false,
                            isPreSelected: false,
                        },
                    ],
                },
            ] as any,
        });

        expect(screen.getByText("1 Section")).toBeInTheDocument();
        expect(screen.getByText("Existing Geography")).toBeInTheDocument();
        expect(screen.queryByText("New Geography Addition")).not.toBeInTheDocument();
        expect(screen.queryByText("Removed Geography")).not.toBeInTheDocument();
    });

    it("renders correct geography count text inside section header", () => {
        renderComponent();

        const addedSectionButton = screen.getByRole("button", {
            name: /New Geography Addition/i,
        });

        fireEvent.click(addedSectionButton);

        expect(
            within(addedSectionButton).getByText(
                /2 geographies available for review/i
            )
        ).toBeInTheDocument();
    });
});