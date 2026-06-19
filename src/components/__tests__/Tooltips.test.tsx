import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { TitleCell, ClustersCell, ChannelsCell, ChangeCell, StatusPill } from "../Tooltips";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <>{children}</>,
    TooltipTrigger: ({ children }: any) => <>{children}</>,
    // Suppress TooltipContent so cluster/channel names only appear once in the DOM
    TooltipContent: () => null,
}));

vi.mock("@/utils/paidbible_utils", () => ({
    decodeHtml: (s: string) => s.replace(/&amp;amp;/g, "&amp;"),
    parseNumericVal: (s: string) => {
        const n = parseFloat(s.replace(/[^0-9.]/g, ""));
        return isNaN(n) ? null : n;
    },
}));

vi.mock("@/lib/constants", () => ({
    STATUS_FLOW: [
        "Draft",
        "Active",
        "Pricing Updated",
        "Production Started",
        "FTR Approved",
        "Stock Movement Initiated",
        "Network Transition Complete",
    ],
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

// ─── TitleCell ────────────────────────────────────────────────────────────────

describe("TitleCell", () => {
    it("renders the title text", () => {
        render(<TitleCell title="Dove Body Wash" />);
        expect(screen.getByText("Dove Body Wash")).toBeInTheDocument();
    });

    it("renders an em-dash for empty title", () => {
        render(<TitleCell title="" />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });
});

// ─── ClustersCell ─────────────────────────────────────────────────────────────

describe("ClustersCell", () => {
    it("renders '—' for empty array", () => {
        render(<ClustersCell clusters={[]} />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("renders first cluster from array", () => {
        render(<ClustersCell clusters={["North", "South"]} />);
        expect(screen.getByText("North")).toBeInTheDocument();
    });

    it("shows +N badge when more than one cluster", () => {
        render(<ClustersCell clusters={["North", "South", "East"]} />);
        expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("parses comma-separated string", () => {
        render(<ClustersCell clusters="North, South" />);
        expect(screen.getByText("North")).toBeInTheDocument();
        expect(screen.getByText("+1")).toBeInTheDocument();
    });

    it("renders single cluster with no badge", () => {
        render(<ClustersCell clusters={["North"]} />);
        expect(screen.getByText("North")).toBeInTheDocument();
        expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
    });
});

// ─── ChannelsCell ─────────────────────────────────────────────────────────────


describe("ChannelsCell", () => {
    it("renders '—' for empty array", () => {
        render(<ChannelsCell channels={[]} />);

        expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("renders first channel and +N badge for multiple channels", () => {
        render(<ChannelsCell channels={["GT", "MT"]} />);

        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.getByText("+1")).toBeInTheDocument();
    });

    it("renders first channel and +N badge for 3 channels", () => {
        render(<ChannelsCell channels={["GT", "MT", "Ecom"]} />);

        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("parses comma-separated channel string", () => {
        render(<ChannelsCell channels="GT, MT, Ecom" />);

        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.getByText("+2")).toBeInTheDocument();
    });

    it("renders single channel with no +N badge", () => {
        render(<ChannelsCell channels={["GT"]} />);

        expect(screen.getByText("GT")).toBeInTheDocument();
        expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
    });
});


// ─── ChangeCell ───────────────────────────────────────────────────────────────

describe("ChangeCell", () => {
    it("renders '—' when field.changed is false", () => {
        render(<ChangeCell field={{ changed: false }} />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("renders 'to' value when changed and only 'to' is set", () => {
        render(<ChangeCell field={{ changed: true, to: "Active" }} />);
        expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("renders both from and to values (no delta)", () => {
        render(<ChangeCell field={{ changed: true, from: "Draft", to: "Active" }} />);
        expect(screen.getByText("Draft")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("renders delta percentage when delta=true and numeric values", () => {
        render(<ChangeCell field={{ changed: true, from: "100", to: "120" }} delta />);
        expect(screen.getByText("120")).toBeInTheDocument();
        expect(screen.getByText("+20.0%")).toBeInTheDocument();
    });

    it("renders negative delta", () => {
        render(<ChangeCell field={{ changed: true, from: "200", to: "150" }} delta />);
        expect(screen.getByText("-25.0%")).toBeInTheDocument();
    });

    it("renders 'Changed' fallback when to is null", () => {
        render(<ChangeCell field={{ changed: true, from: null, to: null }} />);
        expect(screen.getByText("Changed")).toBeInTheDocument();
    });
});

// ─── StatusPill ───────────────────────────────────────────────────────────────

describe("StatusPill", () => {
    it("renders the status text", () => {
        render(<StatusPill status="Draft" />);
        expect(screen.getByText("Draft")).toBeInTheDocument();
    });

    it("applies amber class for early-stage statuses", () => {
        const { container } = render(<StatusPill status="Draft" />);
        expect(container.firstChild).toHaveClass("bg-amber-50");
    });

    it("applies emerald class for Stock Movement Initiated and beyond", () => {
        const { container } = render(<StatusPill status="Stock Movement Initiated" />);
        expect(container.firstChild).toHaveClass("bg-emerald-50");
    });

    it("applies slate class for unknown status", () => {
        const { container } = render(<StatusPill status="Unknown Status" />);
        expect(container.firstChild).toHaveClass("bg-slate-100");
    });
});
