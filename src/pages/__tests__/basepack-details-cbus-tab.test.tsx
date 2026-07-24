import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import { CbusTab } from "../basepack-details-cbus-tab";

// ─── Mocks ────────────────────────────────────────────────────────────────────

vi.mock("@/components/ui/table", () => ({
    Table:       ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody:   ({ children }: any) => <tbody>{children}</tbody>,
    TableRow:    ({ children, ...p }: any) => <tr {...p}>{children}</tr>,
    TableHead:   ({ children }: any) => <th>{children}</th>,
    TableCell:   ({ children, ...p }: any) => <td {...p}>{children}</td>,
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children }: any) => <span>{children}</span>,
}));

vi.mock("@/components/Badges", () => ({
    NwStatusBadge: ({ status }: any) => <span data-testid="nw-status">{status}</span>,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

vi.mock("clsx", () => ({ default: (...a: any[]) => a.filter(Boolean).join(" ") }));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeCbu = (id: string, overrides: Partial<any> = {}): any => ({
    id,
    cbuCode: `CBU-${id}`,
    materialDescription: `Material ${id}`,
    networkStatus: "Active",
    geography: ["North"],
    depots: ["DEL"],
    channel: ["GT"],
    mstnPercentage: 85,
    mstnByDepot: {},
    ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("CbusTab", () => {
    it("renders empty state when cbus is empty", () => {
        render(<CbusTab cbus={[]} />);
        expect(screen.getByText(/No CBU records found/)).toBeInTheDocument();
    });

    it("renders table headers", () => {
        render(<CbusTab cbus={[makeCbu("1")]} />);
        expect(screen.getByText("CBU Code")).toBeInTheDocument();
        expect(screen.getByText("Description")).toBeInTheDocument();
        expect(screen.getByText("Network Status")).toBeInTheDocument();
    });

    it("renders cbu code and material description", () => {
        render(<CbusTab cbus={[makeCbu("A")]} />);
        expect(screen.getByText("CBU-A")).toBeInTheDocument();
        expect(screen.getByText("Material A")).toBeInTheDocument();
    });

    it("renders NwStatusBadge for each CBU", () => {
        render(<CbusTab cbus={[makeCbu("B", { networkStatus: "Draft" })]} />);
        expect(screen.getByTestId("nw-status")).toHaveTextContent("Draft");
    });

    it("renders multiple CBU rows", () => {
        render(<CbusTab cbus={[makeCbu("1"), makeCbu("2"), makeCbu("3")]} />);
        expect(screen.getByText("CBU-1")).toBeInTheDocument();
        expect(screen.getByText("CBU-2")).toBeInTheDocument();
        expect(screen.getByText("CBU-3")).toBeInTheDocument();
    });

    it("shows depot geo suffix when more than 2 geos", () => {
        const cbu = makeCbu("C", { geography: ["North", "South", "East", "West"] });
        render(<CbusTab cbus={[cbu]} />);
        expect(screen.getByText(/\+2/)).toBeInTheDocument();
    });

    it("expands depot MSTN breakdown on row click when mstnByDepot has entries", async () => {
        const user = userEvent.setup();
        const cbu = makeCbu("D", {
            mstnByDepot: { DEL: 90, MUM: 75 },
            depots: ["DEL", "MUM"],
        });
        render(<CbusTab cbus={[cbu]} />);
        const row = screen.getByTestId("cbu-row-D");
        await user.click(row);
        expect(screen.getByTestId("depot-mstn-DEL")).toBeInTheDocument();
        expect(screen.getByTestId("depot-mstn-MUM")).toBeInTheDocument();
    });

    it("collapses expanded row on second click", async () => {
        const user = userEvent.setup();
        const cbu = makeCbu("E", { mstnByDepot: { AGR: 80 }, depots: ["AGR"] });
        render(<CbusTab cbus={[cbu]} />);
        const row = screen.getByTestId("cbu-row-E");
        await user.click(row); // expand
        await user.click(row); // collapse
        expect(screen.queryByTestId("depot-mstn-AGR")).not.toBeInTheDocument();
    });

    it("renders '—' for missing materialDescription", () => {
        const cbu = makeCbu("F", { materialDescription: undefined });
        render(<CbusTab cbus={[cbu]} />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });
});
