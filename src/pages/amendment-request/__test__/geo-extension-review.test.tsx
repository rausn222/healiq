import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";
import GeoExtensionReview from "../geo-extension-review";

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

vi.mock("@/constants/amendment-request", () => ({
    GEO_EXTENSION_REVIEW_INDICATOR: [
        {
            label: "Existing",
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
    GEO_REVIEW_SECTION: [
        {
            key: "existing",
            title: "Existing Geography",
        },
        {
            key: "added",
            title: "Added Geography",
        },
        {
            key: "removed",
            title: "Removed Geography",
        },
    ],
}));

const clusterReviewDom = [
    {
        id: 1,
        geoName: "East",
        isExtende: true,
        isAdded: false,
        isRemoved: false,
        addedDepotCount: 1,
        removedDepotCount: 1,
        depots: [
            {
                depotId: 101,
                depotName: "Kolkata Depot",
                isExtende: true,
                isAdded: false,
                isRemoved: false,
            },
            {
                depotId: 102,
                depotName: "Durgapur Depot",
                isExtende: false,
                isAdded: true,
                isRemoved: false,
            },
            {
                depotId: 103,
                depotName: "Siliguri Depot",
                isExtende: true,
                isAdded: false,
                isRemoved: true,
            },
        ],
    },
    {
        id: 2,
        geoName: "North",
        isExtende: false,
        isAdded: true,
        isRemoved: false,
        addedDepotCount: 1,
        removedDepotCount: 0,
        depots: [
            {
                depotId: 201,
                depotName: "Delhi Depot",
                isExtende: false,
                isAdded: true,
                isRemoved: false,
            },
        ],
    },
    {
        id: 3,
        geoName: "South",
        isExtende: false,
        isAdded: false,
        isRemoved: true,
        addedDepotCount: 0,
        removedDepotCount: 1,
        depots: [
            {
                depotId: 301,
                depotName: "Chennai Depot",
                isExtende: false,
                isAdded: false,
                isRemoved: true,
            },
        ],
    },
];

const renderComponent = (props = {}) => {
    const defaultProps = {
        clusterReviewDom,
        businessJustification: "Need geo extension for business growth",
        setBusinessJustification: vi.fn(),
    };

    const mergedProps = {
        ...defaultProps,
        ...props,
    };

    return {
        ...render(<GeoExtensionReview {...(mergedProps as any)} />),
        props: mergedProps,
    };
};

describe("GeoExtensionReview", () => {
    it("renders review indicators", () => {
        renderComponent();

        expect(screen.getByText("Existing")).toBeInTheDocument();
        expect(screen.getByText("Added")).toBeInTheDocument();
        expect(screen.getByText("Removed")).toBeInTheDocument();
    });


    it("renders static section headings", () => {
        renderComponent();

        expect(screen.getByText("Changes Requested")).toBeInTheDocument();
        expect(screen.getByText(/Business Justification/i)).toBeInTheDocument();
        expect(screen.getByText("Approval Chain")).toBeInTheDocument();
        expect(screen.getByText("Network Planner")).toBeInTheDocument();
    });


    it("renders existing geography section with existing non-removed depot", () => {
        renderComponent();

        expect(screen.getByText("Existing Geography")).toBeInTheDocument();

        expect(screen.getAllByText("East").length).toBeGreaterThan(0);
        expect(screen.getByText("Kolkata Depot")).toBeInTheDocument();
    });

    it("renders added geography section with added depots", () => {
        renderComponent();

        expect(screen.getByText("Added Geography")).toBeInTheDocument();

        expect(screen.getByText("Durgapur Depot")).toBeInTheDocument();
        expect(screen.getByText("North")).toBeInTheDocument();
        expect(screen.getByText("Delhi Depot")).toBeInTheDocument();
    });

    it("renders removed geography section with removed depots", () => {
        renderComponent();

        expect(screen.getByText("Removed Geography")).toBeInTheDocument();

        expect(screen.getByText("Siliguri Depot")).toBeInTheDocument();
        expect(screen.getByText("South")).toBeInTheDocument();
        expect(screen.getByText("Chennai Depot")).toBeInTheDocument();
    });

    it("renders table headers for review sections", () => {
        renderComponent();

        expect(screen.getAllByText("Geography").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Depots").length).toBeGreaterThan(0);
    });

    it("renders business justification value in textarea", () => {
        renderComponent({
            businessJustification: "Expansion required for eastern region",
        });

        expect(
            screen.getByLabelText("Business Justification")
        ).toHaveValue("Expansion required for eastern region");
    });

    it("calls setBusinessJustification when textarea value changes", () => {
        const setBusinessJustification = vi.fn();

        renderComponent({
            businessJustification: "",
            setBusinessJustification,
        });

        fireEvent.change(screen.getByLabelText("Business Justification"), {
            target: {
                value: "Need approval",
            },
        });

        expect(setBusinessJustification).toHaveBeenCalledTimes(1);
        expect(setBusinessJustification).toHaveBeenCalledWith("Need approval");
    });
});