import React from "react";
import { describe, it, expect, vi } from "vitest";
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
});
