import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";

import { PricingTab } from "../PricingTab";
import { PREV_TAB_LINK_LABEL } from "@/lib/constants";

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children }: any) => <div>{children}</div>,
    TabsList: ({ children }: any) => <div>{children}</div>,
    TabsTrigger: ({ value, children }: any) => (
        <button data-testid={`tab-${value}`}>{children}</button>
    ),
    TabsContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/PricingData", () => ({
    PricingData: () => <div data-testid="pricing-data" />,
}));

let mockPricingSummary: any = {
    data: {
        channels: ["KA", "RD"],
        region_pricing: [
            {
                region_code: "1",
                region_name: "Tamil Nadu",
                cluster_name: "Cluster A",
                pricing: { KA: "₹100", RD: null },
            },
        ],
    },
};

vi.mock("@/controllers/useNetworkEntryForm", () => ({
    useNetworkEntryForm: () => ({
        pricingSummary: mockPricingSummary,
    }),
}));

/* ================= PROPS ================= */

const baseProps = {
    pricingData: {
        data: {
            price_lots: [{ id: 1 }],
        },
    },
    prevTabBasic: false,
    setPrevTabBasic: vi.fn(),
    setActiveTab: vi.fn(),
};

describe("PricingTab", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockPricingSummary = {
            data: {
                channels: ["KA", "RD"],
                region_pricing: [
                    {
                        region_code: "1",
                        region_name: "Tamil Nadu",
                        cluster_name: "Cluster A",
                        pricing: { KA: "₹100", RD: null },
                    },
                ],
            },
        };
    });

    it("renders tabs and headers", () => {
        render(<PricingTab {...baseProps} />);

        expect(screen.getAllByText("Price Lots").length).toBeGreaterThan(0);
        expect(screen.getByText("pricing Summary", { exact: false })).toBeInTheDocument();
    });

    it("shows PricingData when price lots exist", () => {
        render(<PricingTab {...baseProps} />);

        expect(screen.getByTestId("pricing-data")).toBeInTheDocument();
    });

    it("shows empty message when no price lots", () => {
        render(
            <PricingTab
                {...baseProps}
                pricingData={{ data: { price_lots: [] } }}
            />
        );

        expect(
            screen.getByText("Pricing data not available for this CBU")
        ).toBeInTheDocument();
    });

    it("calls setPrevTabBasic and setActiveTab on back click", () => {
        const setPrevTabBasic = vi.fn();
        const setActiveTab = vi.fn();

        render(
            <PricingTab
                {...baseProps}
                prevTabBasic={true}
                setPrevTabBasic={setPrevTabBasic}
                setActiveTab={setActiveTab}
            />
        );

        fireEvent.click(screen.getByText(PREV_TAB_LINK_LABEL));

        expect(setPrevTabBasic).toHaveBeenCalledWith(false);
        expect(setActiveTab).toHaveBeenCalledWith("basic");
    });

    it("switches to price-summary tab and renders table", () => {
        render(<PricingTab {...baseProps} />);

        fireEvent.click(screen.getByTestId("tab-price-summary"));

        expect(screen.getByText("Tamil Nadu")).toBeInTheDocument();
        expect(screen.getByText("₹100")).toBeInTheDocument();
    });

    it("renders summary table headers", () => {
        render(<PricingTab {...baseProps} />);

        fireEvent.click(screen.getByTestId("tab-price-summary"));

        expect(screen.getByText("Geography", { exact: false })).toBeInTheDocument();
        expect(screen.getByRole("columnheader", { name: /Cluster/i })).toBeInTheDocument();
    });

    it("renders '-' when pricing is null", () => {
        render(<PricingTab {...baseProps} />);

        fireEvent.click(screen.getByTestId("tab-price-summary"));

        const placeholderCells = screen.getAllByText("-");
        expect(placeholderCells.some((element) => element.className.includes("text-gray-400"))).toBe(true);
    });

    it("orders pricing summary channels by precedence and keeps MT channels grouped", () => {
        mockPricingSummary = {
            data: {
                channels: ["MT2", "KA", "MT1"],
                region_pricing: [
                    {
                        region_code: "1",
                        region_name: "Tamil Nadu",
                        cluster_name: "Cluster A",
                        pricing: { KA: "₹100", MT1: "₹50", MT2: "₹75" },
                    },
                ],
            },
        };

        render(
            <PricingTab
                {...baseProps}
                topChannels={[{ code: "KA", name: "General Trade" }]}
                mtSubChannels={[{ code: "MT1", name: "Modern Trade 1" }, { code: "MT2", name: "Modern Trade 2" }]}
            />
        );

        fireEvent.click(screen.getByTestId("tab-price-summary"));

        const headerCells = screen.getAllByRole("columnheader").map((header) => header.textContent?.replace(/\s+/g, " ").trim() || "");
        const indexOf = (label: string) => headerCells.findIndex((text) => text.includes(label));

        expect(indexOf("KA")).toBeGreaterThanOrEqual(0);
        expect(indexOf("MT1")).toBeGreaterThanOrEqual(0);
        expect(indexOf("MT2")).toBeGreaterThanOrEqual(0);
        expect(indexOf("KA")).toBeLessThan(indexOf("MT1"));
        expect(indexOf("MT1")).toBeLessThan(indexOf("MT2"));
    });

    it("applies spacing class m-1 on price value", () => {
        render(<PricingTab {...baseProps} prevTabBasic={true} />);

        const span = screen.getAllByTestId("price-value")[0];

        expect(span).toHaveClass("m-1");
    });
});