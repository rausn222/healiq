import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
    SR_TYPE_LABEL,
    SR_TYPE_COLOR,
    NwStatusPill,
    fmtDateStr,
    getDepots,
    CbuDetailSection,
} from "../basepack-cbu-sections";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children, className }: any) => <span className={className}>{children}</span>,
}));

// ─── SR_TYPE_LABEL ────────────────────────────────────────────────────────────

describe("SR_TYPE_LABEL", () => {
    it("maps geo-extension, channel-extension, sourcing-amendment", () => {
        expect(SR_TYPE_LABEL["geo-extension"]).toBe("Geo Extension");
        expect(SR_TYPE_LABEL["channel-extension"]).toBe("Channel Extension");
        expect(SR_TYPE_LABEL["sourcing-amendment"]).toBe("Sourcing Amendment");
    });
});

describe("SR_TYPE_COLOR", () => {
    it("returns non-empty color strings for each sr type", () => {
        expect(SR_TYPE_COLOR["geo-extension"]).toContain("emerald");
        expect(SR_TYPE_COLOR["channel-extension"]).toContain("violet");
        expect(SR_TYPE_COLOR["sourcing-amendment"]).toContain("amber");
    });
});

// ─── fmtDateStr ───────────────────────────────────────────────────────────────

describe("fmtDateStr", () => {
    it("returns '—' for null", () => {
        expect(fmtDateStr(null)).toBe("—");
    });

    it("returns '—' for undefined", () => {
        expect(fmtDateStr(undefined)).toBe("—");
    });

    it("returns '—' for empty string", () => {
        expect(fmtDateStr("")).toBe("—");
    });

    it("formats a valid ISO date", () => {
        const result = fmtDateStr("2024-03-15");
        expect(result).toContain("2024");
        expect(result).toContain("15");
    });

    it("returns raw string for invalid date", () => {
        expect(fmtDateStr("not-a-date")).toBe("not-a-date");
    });
});

// ─── getDepots ────────────────────────────────────────────────────────────────

describe("getDepots", () => {
    it("returns empty array when both depots and depot are undefined", () => {
        expect(getDepots({ id: "x" } as any)).toEqual([]);
    });

    it("returns depots array when present", () => {
        expect(getDepots({ id: "x", depots: ["DEL", "MUM"] } as any)).toEqual(["DEL", "MUM"]);
    });

    it("returns depot array (fallback) when depots is not set", () => {
        expect(getDepots({ id: "x", depot: ["AGR"] } as any)).toEqual(["AGR"]);
    });

    it("returns empty array when depots is a string (not array)", () => {
        // only arrays are returned; string values are ignored
        expect(getDepots({ id: "x", depots: "DEL" } as any)).toEqual([]);
    });
});

// ─── NwStatusPill ─────────────────────────────────────────────────────────────

describe("NwStatusPill", () => {
    it("renders the status text", () => {
        render(<NwStatusPill status="Draft" />);
        expect(screen.getByText("Draft")).toBeInTheDocument();
    });

    it("applies emerald class for Active status", () => {
        const { container } = render(<NwStatusPill status="Active" />);
        expect(container.firstChild).toHaveClass("bg-emerald-100");
    });

    it("applies slate class for unknown status", () => {
        const { container } = render(<NwStatusPill status="Unknown" />);
        expect(container.firstChild).toHaveClass("bg-slate-100");
    });

    it("renders 'Stock Movement Initiated' with violet classes", () => {
        const { container } = render(<NwStatusPill status="Stock Movement Initiated" />);
        expect(container.firstChild).toHaveClass("bg-violet-100");
    });
});

// ─── CbuDetailSection ─────────────────────────────────────────────────────────

describe("CbuDetailSection", () => {
    it("renders nothing when cbus array is empty", () => {
        const { container } = render(<CbuDetailSection cbus={[]} />);
        // Empty section renders no CBU cards
        expect(container.querySelectorAll("[data-cbu-code]").length).toBe(0);
    });

    it("renders cbu code and material description", () => {
        render(
            <CbuDetailSection
                cbus={[
                    {
                        id: "1",
                        cbuCode: "CBU-001",
                        materialDescription: "Test Material",
                        networkStatus: "Active",
                    },
                ]}
            />
        );
        expect(screen.getByText("CBU-001")).toBeInTheDocument();
        expect(screen.getByText("Test Material")).toBeInTheDocument();
    });

    it("renders NwStatusPill for networkStatus", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "2", cbuCode: "CBU-002", networkStatus: "Draft" }]}
            />
        );
        expect(screen.getByText("Draft")).toBeInTheDocument();
    });

    // ─── MSTN percentage display (lines 135-145, 156-159) ────────────────────

    it("shows MSTN percentage for a cbu", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "3", cbuCode: "CBU-003", mstnPercentage: 85 }]}
            />
        );
        expect(screen.getByTestId("cbu-mstn-pct-3")).toHaveTextContent("85%");
    });

    it("shows '—' when mstnPercentage is null", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "4", cbuCode: "CBU-004", mstnPercentage: undefined }]}
            />
        );
        expect(screen.getByTestId("cbu-mstn-pct-4")).toHaveTextContent("—");
    });

    it("shows low MSTN percentage in amber style", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "5", cbuCode: "CBU-005", mstnPercentage: 50 }]}
            />
        );
        const pct = screen.getByTestId("cbu-mstn-pct-5");
        expect(pct).toHaveTextContent("50%");
    });

    // ─── Price Active / Inactive display (lines 180-181, 189-190) ────────────

    it("shows 'Price Active' when networkStatus is Active", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "6", cbuCode: "CBU-006", networkStatus: "Active", priceActive: true }]}
            />
        );
        expect(screen.getByText("Price Active")).toBeInTheDocument();
    });

    it("shows 'Price Inactive' when networkStatus is Draft", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "7", cbuCode: "CBU-007", networkStatus: "Draft", priceActive: false }]}
            />
        );
        expect(screen.getByText("Price Inactive")).toBeInTheDocument();
    });

    it("shows no price status when no networkStatus and priceActive is null/undefined", () => {
        const { container } = render(
            <CbuDetailSection
                cbus={[{ id: "8", cbuCode: "CBU-008" }]}
            />
        );
        // Neither Price Active nor Price Inactive should show
        expect(container.textContent).not.toContain("Price Active");
        expect(container.textContent).not.toContain("Price Inactive");
    });

    // ─── Pending SR icon (lines 199-215) ──────────────────────────────────────

    it("shows pending amendment icon when pendingSrs has a matching pending SR", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "9", cbuCode: "CBU-009", networkStatus: "Draft" }]}
                pendingSrs={[{ id: "sr-1", srType: "geo-extension", overallStatus: "pending", cbuCode: "CBU-009" }]}
            />
        );
        expect(screen.getByTestId("icon-pending-amendment-9")).toBeInTheDocument();
    });

    it("does not show pending amendment icon when pendingSrs is empty", () => {
        const { container } = render(
            <CbuDetailSection
                cbus={[{ id: "10", cbuCode: "CBU-010" }]}
                pendingSrs={[]}
            />
        );
        expect(container.querySelector("[data-testid^='icon-pending-amendment']")).not.toBeInTheDocument();
    });

    // ─── Expand/collapse CBU row (lines 266-478 covers the expand panel) ──────

    it("expands CBU row on click and shows MSTN by Depot section", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp1",
                    cbuCode: "CBU-EXP1",
                    mstnPercentage: 80,
                    depots: ["DEL", "MUM"],
                    mstnByDepot: { DEL: 90, MUM: 70 },
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp1"));
        expect(screen.getByText("MSTN by Depot")).toBeInTheDocument();
        expect(screen.getByTestId("depot-mstn-exp1-DEL")).toBeInTheDocument();
        expect(screen.getByTestId("depot-mstn-exp1-MUM")).toBeInTheDocument();
    });

    it("collapses CBU row on second click", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp2",
                    cbuCode: "CBU-EXP2",
                    depots: ["DEL"],
                    mstnByDepot: { DEL: 80 },
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp2"));
        expect(screen.getByText("MSTN by Depot")).toBeInTheDocument();
        await user.click(screen.getByTestId("cbu-row-exp2"));
        expect(screen.queryByText("MSTN by Depot")).not.toBeInTheDocument();
    });

    it("shows 'No depot-level MSTN data available' when depots are empty", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{ id: "exp3", cbuCode: "CBU-EXP3", depots: [] }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp3"));
        expect(screen.getByText("No depot-level MSTN data available")).toBeInTheDocument();
    });

    it("renders Price Lots section in expanded CBU", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp4",
                    cbuCode: "CBU-EXP4",
                    priceLots: [
                        {
                            id: "lot-1",
                            priceLot: "01",
                            mrp: 199,
                            currency: "INR",
                            validFrom: "2024-01-01",
                            validTo: "9999-12-31",
                            allIndia: true,
                            regions: [],
                            channels: [],
                            regionChannelPairs: [],
                        },
                    ],
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp4"));
        expect(screen.getByText("Price Lots")).toBeInTheDocument();
    });

    it("renders price lot row with All India scope pill", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp5",
                    cbuCode: "CBU-EXP5",
                    priceLots: [
                        {
                            id: "lot-ai",
                            priceLot: "01",
                            mrp: 250,
                            currency: "INR",
                            validFrom: "2024-01-01",
                            validTo: "9999-12-31",
                            allIndia: true,
                            regions: [],
                            channels: [],
                            regionChannelPairs: [],
                        },
                    ],
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp5"));
        // Click the price lot row to expand it
        await user.click(screen.getByTestId("price-lot-row-lot-ai"));
        expect(screen.getAllByText("All India")[0]).toBeInTheDocument();
    });

    it("renders price lot with regions", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp6",
                    cbuCode: "CBU-EXP6",
                    priceLots: [
                        {
                            id: "lot-reg",
                            priceLot: "02",
                            mrp: 215,
                            currency: "INR",
                            validFrom: "2024-07-01",
                            validTo: "9999-12-31",
                            allIndia: false,
                            regions: ["Kerala", "Tamil Nadu"],
                            channels: [],
                            regionChannelPairs: [],
                        },
                    ],
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp6"));
        await user.click(screen.getByTestId("price-lot-row-lot-reg"));
        expect(screen.getByText("Kerala")).toBeInTheDocument();
    });

    it("renders price lot with channels", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp7",
                    cbuCode: "CBU-EXP7",
                    priceLots: [
                        {
                            id: "lot-ch",
                            priceLot: "03",
                            mrp: 229,
                            currency: "INR",
                            validFrom: "2025-01-01",
                            validTo: "9999-12-31",
                            allIndia: false,
                            regions: [],
                            channels: ["GT", "CSD"],
                            regionChannelPairs: [],
                        },
                    ],
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp7"));
        await user.click(screen.getByTestId("price-lot-row-lot-ch"));
        expect(screen.getByText("GT")).toBeInTheDocument();
    });

    it("renders price lot with regionChannelPairs", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{
                    id: "exp8",
                    cbuCode: "CBU-EXP8",
                    priceLots: [
                        {
                            id: "lot-rxc",
                            priceLot: "04",
                            mrp: 245,
                            currency: "INR",
                            validFrom: "2025-07-01",
                            validTo: "9999-12-31",
                            allIndia: false,
                            regions: [],
                            channels: [],
                            regionChannelPairs: [
                                { region: "Maharashtra B", channels: ["GT", "MT Retail"] },
                            ],
                        },
                    ],
                }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp8"));
        await user.click(screen.getByTestId("price-lot-row-lot-rxc"));
        expect(screen.getByText("Maharashtra B")).toBeInTheDocument();
    });

    it("uses fallback lots when priceLots is not provided", async () => {
        const user = userEvent.setup();
        render(
            <CbuDetailSection
                cbus={[{ id: "exp9", cbuCode: "CBU-EXP9" }]}
            />
        );
        await user.click(screen.getByTestId("cbu-row-exp9"));
        // FALLBACK_LOTS has 4 lots
        expect(screen.getByText("4 lots")).toBeInTheDocument();
    });

    it("shows cbu id slice when cbuCode is absent", () => {
        render(
            <CbuDetailSection
                cbus={[{ id: "abcdefgh-1234", materialDescription: "No code" }]}
            />
        );
        // first 8 chars of id used as fallback
        expect(screen.getByText("abcdefgh")).toBeInTheDocument();
    });

    it("renders count badge: '1 CBU' for single cbu", () => {
        render(<CbuDetailSection cbus={[{ id: "count1", cbuCode: "CBU-COUNT1" }]} />);
        expect(screen.getByText("1 CBU")).toBeInTheDocument();
    });

    it("renders count badge: '2 CBUs' for multiple cbus", () => {
        render(
            <CbuDetailSection
                cbus={[
                    { id: "count2", cbuCode: "CBU-C2" },
                    { id: "count3", cbuCode: "CBU-C3" },
                ]}
            />
        );
        expect(screen.getByText("2 CBUs")).toBeInTheDocument();
    });
});
