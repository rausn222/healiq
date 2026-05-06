import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SourcingMatrix from "./sourcing_matrix";
import { useReferenceData } from "@/controllers/useReferenceData";

// ✅ Mock the hook dependency
const mockClusters = [
    {
        cluster_name: "North America",
        depots: [
            { depot_code: "NA-01" },
            { depot_code: "NA-02" },
        ],
    },
    {
        cluster_name: "Europe",
        depots: [
            { depot_code: "EU-01" },
            { depot_code: "EU-02" },
        ],
    },
];

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: () => ({
        clusters: mockClusters,
    }),
}));

describe("SourcingMatrix", () => {
    let mockHandleSourcingModeChange: ReturnType<typeof vi.fn>;
    let mockToggleCentralizedDepot: ReturnType<typeof vi.fn>;
    let mockToggleAllDepotsInGeo: ReturnType<typeof vi.fn>;
    let mockToggleCentralizedGeo: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        mockHandleSourcingModeChange = vi.fn();
        mockToggleCentralizedDepot = vi.fn();
        mockToggleAllDepotsInGeo = vi.fn();
        mockToggleCentralizedGeo = vi.fn();
    });

    it("renders empty state when no geography is selected", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={[]}
                centralizedGeo={[]}
                selectedDepots={[]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Headings / text
        expect(
            screen.getByText(/No geography selected in Distribution tab/i)
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Select clusters in the Distribution tab first/i)
        ).toBeInTheDocument();

        // ✅ Mode toggle buttons
        expect(screen.getByTestId("toggle-decentralized")).toBeInTheDocument();
        expect(screen.getByTestId("toggle-centralized")).toBeInTheDocument();

        // ✅ Read-only badge in decentralized mode
        expect(screen.getByText(/Read-only/i)).toBeInTheDocument();
    });

    it("renders sourcing matrix table when geography is selected", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01", "NA-02"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Table should be rendered
        expect(screen.getByTestId("sourcing-matrix-table")).toBeInTheDocument();

        // ✅ Geography name should be displayed
        expect(screen.getByText("North America")).toBeInTheDocument();

        // ✅ Depot codes should be displayed
        expect(screen.getByText("NA-01")).toBeInTheDocument();
        expect(screen.getByText("NA-02")).toBeInTheDocument();

        // ✅ Header and label should be present
        expect(
            screen.getByText("Sourcing by Geography & Depot")
        ).toBeInTheDocument();
    });

    it("displays badge counts correctly", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America", "Europe"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01", "NA-02", "EU-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Badge should show 2 geos selected
        expect(screen.getByText("2 geo selected")).toBeInTheDocument();

        // ✅ Badge should show 3 depots selected
        expect(screen.getByText("3 depots selected")).toBeInTheDocument();
    });

    it("calls handleSourcingModeChange when toggling mode", async () => {
        const user = userEvent.setup();
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Click centralized button
        const centralizedButton = screen.getByTestId("toggle-centralized");
        await user.click(centralizedButton);
        expect(mockHandleSourcingModeChange).toHaveBeenCalledWith("centralized");
    });

    it("disables geography checkbox in decentralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Geography checkbox should be disabled
        const geoCheckbox = screen.getByTestId(
            "sourcing-geo-north-america"
        );
        expect(geoCheckbox).toBeDisabled();
    });

    it("enables geography checkbox in centralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={["North America"]}
                selectedDepots={["NA-01"]}
                centralizedDepots={["NA-01"]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Geography checkbox should be enabled
        const geoCheckbox = screen.getByTestId(
            "sourcing-geo-north-america"
        );
        expect(geoCheckbox).not.toBeDisabled();
    });

    it("calls toggleCentralizedGeo when clicking geography checkbox in centralized mode", async () => {
        const user = userEvent.setup();
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Click geography checkbox
        const geoCheckbox = screen.getByTestId("sourcing-geo-north-america");
        await user.click(geoCheckbox);
        expect(mockToggleCentralizedGeo).toHaveBeenCalledWith("North America");
    });

    it("calls toggleCentralizedDepot when clicking depot checkbox", async () => {
        const user = userEvent.setup();
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={["North America"]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Click depot checkbox
        const depotCheckbox = screen.getByTestId("sourcing-depot-na-01");
        await user.click(depotCheckbox);
        expect(mockToggleCentralizedDepot).toHaveBeenCalledWith("North America::NA-01");
    });

    it("calls toggleAllDepotsInGeo when clicking all depots checkbox", async () => {
        const user = userEvent.setup();
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={["North America"]}
                selectedDepots={["NA-01", "NA-02"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Click all depots checkbox
        const allDepotsCheckbox = screen.getByTestId("sourcing-all-depots-north-america");
        await user.click(allDepotsCheckbox);
        expect(mockToggleAllDepotsInGeo).toHaveBeenCalledWith(["North America::NA-01", "North America::NA-02"]);
    });

    it("disables depot checkboxes when geography is not active in centralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Depot checkbox should be disabled
        const depotCheckbox = screen.getByTestId(
            "sourcing-depot-na-01"
        );
        expect(depotCheckbox).toBeDisabled();
    });

    it("disables depot checkboxes in decentralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Depot checkbox should be disabled
        const depotCheckbox = screen.getByTestId(
            "sourcing-depot-na-01"
        );
        expect(depotCheckbox).toBeDisabled();
    });

    it("shows centralized mode description in centralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={["North America"]}
                selectedDepots={["NA-01"]}
                centralizedDepots={["NA-01"]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Description text should be present
        expect(
            screen.getByText(
                /Select the geographies and depots for centralized sourcing/i
            )
        ).toBeInTheDocument();
    });

    it("does not show centralized mode description in decentralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Description text should NOT be present
        expect(
            screen.queryByText(
                /Select the geographies and depots for centralized sourcing/i
            )
        ).not.toBeInTheDocument();
    });

    it("handles multiple geographies correctly", () => {
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America", "Europe"]}
                centralizedGeo={["North America", "Europe"]}
                selectedDepots={["NA-01", "NA-02", "EU-01", "EU-02"]}
                centralizedDepots={["NA-01", "NA-02", "EU-01", "EU-02"]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Both geographies should be rendered
        expect(screen.getByText("North America")).toBeInTheDocument();
        expect(screen.getByText("Europe")).toBeInTheDocument();

        // ✅ All depot codes should be rendered
        expect(screen.getByText("NA-01")).toBeInTheDocument();
        expect(screen.getByText("NA-02")).toBeInTheDocument();
        expect(screen.getByText("EU-01")).toBeInTheDocument();
        expect(screen.getByText("EU-02")).toBeInTheDocument();
    });

    it("does not render all depots checkbox when only one depot", async () => {
        const singleDepotClusters = [
            {
                cluster_name: "Europe",
                cluster_id: 3,
                depots: [
                    { depot_code: "EU-01", depot_id: 7 },
                ],
            },
        ];

        const { useReferenceData: mockedUseRefData } = vi.hoisted(() => ({
            useReferenceData: vi.fn(() => ({ clusters: singleDepotClusters })),
        }));
        vi.doMock("@/controllers/useReferenceData", () => ({
            useReferenceData: mockedUseRefData,
        }));

        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["Europe"]}
                centralizedGeo={["Europe"]}
                selectedDepots={["Europe::EU-01"]}
                centralizedDepots={["Europe::EU-01"]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
                clusters={singleDepotClusters}
            />
        );

        // ✅ "All" checkbox should not be rendered for single depot
        const allDepotsCheckbox = screen.queryByTestId("sourcing-all-depots-europe");
        expect(allDepotsCheckbox).not.toBeInTheDocument();
    });

    it("shows correct styling when geography is selected but not active in centralized mode", () => {
        render(
            <SourcingMatrix
                sourcingMode="centralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01", "NA-02"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Geography and depots should still be rendered but not active
        expect(screen.getByText("North America")).toBeInTheDocument();
        expect(screen.getByText("NA-01")).toBeInTheDocument();
        expect(screen.getByText("NA-02")).toBeInTheDocument();

        // ✅ All depots checkbox should be rendered (for 2 depots)
        expect(
            screen.getByTestId("sourcing-all-depots-north-america")
        ).toBeInTheDocument();
    });

    it("toggles between decentralized and centralized modes", async () => {
        const user = userEvent.setup();
        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America"]}
                centralizedGeo={[]}
                selectedDepots={["NA-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        // ✅ Click decentralized button (should not change anything)
        const decentralizedButton = screen.getByTestId("toggle-decentralized");
        await user.click(decentralizedButton);
        expect(mockHandleSourcingModeChange).toHaveBeenCalledWith("decentralized");

        // ✅ Button should have active styling
        expect(decentralizedButton).toHaveClass("bg-white");
    });
});