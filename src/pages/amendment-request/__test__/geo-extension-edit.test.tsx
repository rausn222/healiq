import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import GeoExtensionEdit from "../geo-extension-edit";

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

vi.mock("@/constants/amendment-request", () => ({
    GEO_EXTENSION_INDICATOR: [
        {
            label: "Current",
            bgColor: "bg-blue-500",
        },
        {
            label: "Added",
            bgColor: "bg-emerald-500",
        },
        {
            label: "Removed",
            bgColor: "bg-red-500",
        },
    ],
}));

const defaultProps = {
    initialGeoCount: 2,
    initialDepotCount: 4,
    addedGeoCount: 1,
    addedDepotCount: 2,
    removedGeoCount: 1,
    removedDepotCount: 1,
    geoCheckHandler: vi.fn(),
    depoCheckHandler: vi.fn(),
    allDepotCheckHandler: vi.fn(),
    clusterDom: [
        {
            id: 1,
            geoName: "East",
            geoKey: "east",
            isChecked: true,
            isPreSelected: false,
            isAllDepotChecked: false,
            depotCount: 2,
            depots: [
                {
                    depotId: 101,
                    depotName: "Kolkata Depot",
                    depotKey: "kolkataDepot",
                    isChecked: false,
                    isPreCheck: false,
                    isAdded: false,
                    isRemoved: false,
                },
                {
                    depotId: 102,
                    depotName: "Howrah Depot",
                    depotKey: "howrahDepot",
                    isChecked: true,
                    isPreCheck: false,
                    isAdded: false,
                    isRemoved: false,
                },
            ],
        },
        {
            id: 2,
            geoName: "West",
            geoKey: "west",
            isChecked: true,
            isPreSelected: true,
            isAllDepotChecked: false,
            depotCount: 1,
            depots: [
                {
                    depotId: 201,
                    depotName: "Mumbai Depot",
                    depotKey: "mumbaiDepot",
                    isChecked: true,
                    isPreCheck: true,
                    isAdded: false,
                    isRemoved: false,
                },
            ],
        },
    ],
};

const renderComponent = (props = {}) => {
    const mergedProps = {
        ...defaultProps,
        geoCheckHandler: vi.fn(),
        depoCheckHandler: vi.fn(),
        allDepotCheckHandler: vi.fn(),
        ...props,
    };

    return {
        ...render(<GeoExtensionEdit {...(mergedProps as any)} />),
        props: mergedProps,
    };
};

describe("GeoExtensionEdit", () => {
    it("renders geo extension indicators", () => {
        renderComponent();

        expect(screen.getByText("Current")).toBeInTheDocument();
        expect(screen.getByText("Added")).toBeInTheDocument();
        expect(screen.getByText("Removed")).toBeInTheDocument();
    });

    it("renders current, added, and removed summary counts", () => {
        renderComponent();

        expect(screen.getByText("2/4 geo")).toBeInTheDocument();
        expect(screen.getByText("(current)")).toBeInTheDocument();

        expect(screen.getByText("+ 1 geo . + 2 depots")).toBeInTheDocument();
        expect(screen.getByText("(added)")).toBeInTheDocument();

        expect(screen.getByText("- 1 geo . - 1 depots")).toBeInTheDocument();
        expect(screen.getByText("(removing)")).toBeInTheDocument();
    });

    it("renders table headers, geography names, and depot names", () => {
        renderComponent();

        expect(screen.getByText("Geography")).toBeInTheDocument();
        expect(screen.getByText("Depots")).toBeInTheDocument();

        expect(screen.getByText("East")).toBeInTheDocument();
        expect(screen.getByText("West")).toBeInTheDocument();

        expect(screen.getByText("Kolkata Depot")).toBeInTheDocument();
        expect(screen.getByText("Howrah Depot")).toBeInTheDocument();
        expect(screen.getByText("Mumbai Depot")).toBeInTheDocument();
    });

    it("calls geoCheckHandler when geography checkbox is changed", async () => {
        const user = userEvent.setup();
        const geoCheckHandler = vi.fn();

        renderComponent({
            geoCheckHandler,
        });

        await user.click(screen.getByLabelText("East"));

        expect(geoCheckHandler).toHaveBeenCalledTimes(1);
        expect(geoCheckHandler).toHaveBeenCalledWith(false, "east");
    });

    it("calls depoCheckHandler when depot checkbox is changed for non-preselected checked geo", async () => {
        const user = userEvent.setup();
        const depoCheckHandler = vi.fn();

        renderComponent({
            depoCheckHandler,
        });

        await user.click(screen.getByLabelText("Kolkata Depot"));

        expect(depoCheckHandler).toHaveBeenCalledTimes(1);
        expect(depoCheckHandler).toHaveBeenCalledWith(true, "kolkataDepot");
    });

    it("calls allDepotCheckHandler when All checkbox is changed", async () => {
        const user = userEvent.setup();
        const allDepotCheckHandler = vi.fn();

        renderComponent({
            allDepotCheckHandler,
        });

        await user.click(screen.getByLabelText("All"));

        expect(allDepotCheckHandler).toHaveBeenCalledTimes(1);
        expect(allDepotCheckHandler).toHaveBeenCalledWith(true, "east");
    });

    it("calls depoCheckHandler when preselected depot button is clicked", async () => {
        const user = userEvent.setup();
        const depoCheckHandler = vi.fn();

        renderComponent({
            depoCheckHandler,
        });

        await user.click(screen.getByRole("button", { name: "Mumbai Depot" }));

        expect(depoCheckHandler).toHaveBeenCalledTimes(1);
        expect(depoCheckHandler).toHaveBeenCalledWith(false, "mumbaiDepot");
    });

    it("renders safely when clusterDom is empty", () => {
        renderComponent({
            clusterDom: [],
            addedGeoCount: 0,
            addedDepotCount: 0,
            removedGeoCount: 0,
            removedDepotCount: 0,
        });

        expect(screen.getByText("Geography")).toBeInTheDocument();
        expect(screen.getByText("Depots")).toBeInTheDocument();

        expect(screen.queryByText("East")).not.toBeInTheDocument();
        expect(screen.queryByText("West")).not.toBeInTheDocument();

        expect(screen.queryByText("(added)")).not.toBeInTheDocument();
        expect(screen.queryByText("(removing)")).not.toBeInTheDocument();
    });
});