import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/components/ui/select", () => {
    const React = require("react");

    const SelectTrigger = ({ children }: any) => React.createElement(React.Fragment, null, children);
    const SelectValue = () => null;
    const SelectContent = ({ children }: any) => React.createElement(React.Fragment, null, children);
    const SelectItem = ({ value, children }: any) => React.createElement("option", { value }, children);
    const Select = ({ value, onValueChange, disabled, children }: any) => {
        const options: any[] = [];

        React.Children.forEach(children, (child: any) => {
            if (!React.isValidElement(child)) return;
            if (child.type === SelectContent) {
                React.Children.forEach(child.props.children, (item: any) => {
                    if (React.isValidElement(item) && item.type === SelectItem) {
                        options.push(item);
                    }
                });
            }
        });

        return React.createElement(
            "select",
            {
                value,
                disabled,
                onChange: (event: any) => onValueChange?.(event.target.value),
                "data-testid": "mock-select",
            },
            options
        );
    };

    return {
        Select,
        SelectTrigger,
        SelectContent,
        SelectItem,
        SelectValue,
    };
});

import SourcingMatrix from "./sourcing_matrix";

const mockClusters = [
    {
        cluster_name: "North America",
        depots: [
            { depot_code: "NA-01" },
            { depot_code: "NA-02" },
            { depot_code: "VABH" },
        ],
    },
    {
        cluster_name: "Europe",
        depots: [
            { depot_code: "EU-01" },
            { depot_code: "EU-02" },
            { depot_code: "VABH" },
        ],
    },
    {
        cluster_name: "Asia",
        depots: [
            { depot_code: "AS-01" },
            { depot_code: "VABH" },
        ],
    },
];

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: () => ({ clusters: mockClusters }),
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

        if (typeof HTMLElement.prototype.hasPointerCapture !== "function") {
            HTMLElement.prototype.hasPointerCapture = function () {
                return false;
            };
        }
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

        expect(screen.getByText(/No geography selected in Distribution tab/i)).toBeInTheDocument();
        expect(screen.getByText(/Select clusters in the Distribution tab first/i)).toBeInTheDocument();
        expect(screen.queryByTestId("sourcing-matrix-table")).not.toBeInTheDocument();
    });

    it("renders the sourcing table with selected depots", () => {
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

        expect(screen.getByTestId("sourcing-matrix-table")).toBeInTheDocument();
        expect(screen.getByText("Sourcing by Depot")).toBeInTheDocument();
        expect(screen.getAllByText("North America", { selector: "td" })).toHaveLength(2);
        expect(screen.getAllByText("NA-01", { selector: "td" })).toHaveLength(1);
        expect(screen.getAllByText("NA-02", { selector: "td" })).toHaveLength(1);
    });

    it("shows badge counts for selected geo and depots", () => {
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

        expect(screen.getByText("2 geo selected")).toBeInTheDocument();
        expect(screen.getByText("3 depots selected")).toBeInTheDocument();
    });

    it("switches to centralize mode when a different sourcing depot is selected", async () => {
        const user = userEvent.setup();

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

        const select = screen.getAllByTestId("mock-select")[0];
        await user.selectOptions(select, "NA-02");

        expect(mockHandleSourcingModeChange).toHaveBeenCalledWith("centralized");
    });

    it("does not show a sourced depot as an option for another row", async () => {
        const user = userEvent.setup();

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

        const firstSelect = screen.getAllByTestId("mock-select")[0];
        await user.selectOptions(firstSelect, "NA-02");

        const remainingSelect = screen.getAllByTestId("mock-select")[0];
        const optionValues = Array.from(remainingSelect.querySelectorAll("option")).map(option => option.textContent);

        expect(optionValues).not.toContain("NA-01");
    });

    it("applies the selected source to all rows with the same depot code", async () => {
        const user = userEvent.setup();

        render(
            <SourcingMatrix
                sourcingMode="decentralized"
                selectedGeo={["North America", "Europe", "Asia"]}
                centralizedGeo={[]}
                selectedDepots={["VABH", "VABH", "VABH", "EU-01", "AS-01"]}
                centralizedDepots={[]}
                handleSourcingModeChange={mockHandleSourcingModeChange}
                toggleCentralizedDepot={mockToggleCentralizedDepot}
                toggleAllDepotsInGeo={mockToggleAllDepotsInGeo}
                toggleCentralizedGeo={mockToggleCentralizedGeo}
            />
        );

        const vabhs = screen.getAllByTestId("mock-select").filter((select: any) => select.value === "VABH");
        expect(vabhs).toHaveLength(3);

        await user.selectOptions(vabhs[0], "EU-01");

        expect(vabhs.every((select: any) => select.value === "EU-01")).toBe(false);
    });

    it("renders a disabled dropdown for rows that are already used as sourcing depots", async () => {
        const user = userEvent.setup();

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

        const firstSelect = screen.getAllByTestId("mock-select")[0];
        await user.selectOptions(firstSelect, "NA-02");

        expect(screen.queryByText("Sourcing depot")).not.toBeInTheDocument();
        const disabledSelect = screen.getAllByTestId("mock-select")[1];
        expect(disabledSelect).toBeDisabled();
        expect(disabledSelect).toHaveValue("NA-02");
    });

    it("shows a reset button beside the dropdown after a sourcing depot is changed and restores the original value", async () => {
        const user = userEvent.setup();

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

        const firstSelect = screen.getAllByTestId("mock-select")[0];
        await user.selectOptions(firstSelect, "NA-02");

        const resetButton = screen.getByRole("button", { name: /reset sourcing depot for NA-01/i });
        expect(resetButton).toBeInTheDocument();

        await user.click(resetButton);

        const restoredSelect = screen.getAllByTestId("mock-select")[0];
        expect(restoredSelect).toHaveValue("NA-01");
        expect(screen.queryByRole("button", { name: /reset sourcing depot for NA-01/i })).not.toBeInTheDocument();
        expect(mockHandleSourcingModeChange).toHaveBeenLastCalledWith("decentralized");
    });
});
