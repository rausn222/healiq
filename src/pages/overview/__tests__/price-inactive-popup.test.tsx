import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import PriceInactivePopup from "../price-inactive-popup";

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});
vi.mock("clsx", () => ({ default: (...a: any[]) => a.filter(Boolean).join(" ") }));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) => open ? <div role="dialog">{children}</div> : null,
    DialogContent:     ({ children }: any) => <div>{children}</div>,
    DialogHeader:      ({ children }: any) => <div>{children}</div>,
    DialogTitle:       ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
}));

vi.mock("@/components/ui/table", () => ({
    Table:      ({ children }: any) => <table>{children}</table>,
    TableHeader:({ children }: any) => <thead>{children}</thead>,
    TableBody:  ({ children }: any) => <tbody>{children}</tbody>,
    TableRow:   ({ children, ...p }: any) => <tr {...p}>{children}</tr>,
    TableHead:  ({ children }: any) => <th>{children}</th>,
    TableCell:  ({ children, ...p }: any) => <td {...p}>{children}</td>,
}));

vi.mock("@/components/Tooltips", () => ({
    TitleCell: ({ title }: any) => <span>{title}</span>,
}));

vi.mock("@/components/Badges", () => ({
    MatStatusBadge: ({ status }: any) => <span data-testid="mat-status">{status}</span>,
}));

vi.mock("@/utils/paidbible_utils", () => ({
    formatDate: (d: string) => `formatted:${d}`,
}));

vi.mock("@/components/ui/pagination", () => ({
    default: ({ page, totalPages, handlePageChange }: any) => (
        <div data-testid="pagination">
            <span>page:{page}/total:{totalPages}</span>
            <button onClick={() => handlePageChange(page + 1)}>Next</button>
        </div>
    ),
}));

const makeItems = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
        cbu_code: `CBU-${i + 1}`,
        description: `Desc ${i + 1}`,
        mat_status: "Active",
        price_active: true,
        price_end: "2024-12-31",
    }));

describe("PriceInactivePopup", () => {
    const onOpenChange = vi.fn();

    beforeEach(() => vi.clearAllMocks());

    it("renders nothing when open is false", () => {
        render(<PriceInactivePopup open={false} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders dialog when open is true", () => {
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(screen.getByText("Price Inactive")).toBeInTheDocument();
    });

    it("renders each item row", () => {
        const items = makeItems(3);
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={items} total={3} pageSize={10} />);
        expect(screen.getByText("CBU-1")).toBeInTheDocument();
        expect(screen.getByText("CBU-2")).toBeInTheDocument();
        expect(screen.getByText("CBU-3")).toBeInTheDocument();
    });

    it("renders mat status badge for non-null mat_status", () => {
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={makeItems(1)} total={1} pageSize={10} />);
        expect(screen.getByTestId("mat-status")).toHaveTextContent("Active");
    });

    it("renders '—' for null mat_status", () => {
        const items = [{ cbu_code: "CBU-X", description: "Test", mat_status: null, price_active: null, price_end: null }];
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={items as any} total={1} pageSize={10} />);
        // Three null fields = three em-dashes
        expect(screen.getAllByText("—")).toHaveLength(3);
    });

    it("renders price_active as Yes/No", () => {
        const items = [
            { cbu_code: "A", description: "D", mat_status: null, price_active: true, price_end: null },
            { cbu_code: "B", description: "D", mat_status: null, price_active: false, price_end: null },
        ];
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={items as any} total={2} pageSize={10} />);
        expect(screen.getByText("Yes")).toBeInTheDocument();
        expect(screen.getByText("No")).toBeInTheDocument();
    });

    it("renders formatted price_end", () => {
        const items = [{ cbu_code: "A", description: "D", mat_status: null, price_active: null, price_end: "2024-12-31" }];
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={items as any} total={1} pageSize={10} />);
        expect(screen.getByText("formatted:2024-12-31")).toBeInTheDocument();
    });

    it("shows pagination when items exist", () => {
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={makeItems(2)} total={2} pageSize={10} />);
        expect(screen.getByTestId("pagination")).toBeInTheDocument();
    });

    it("does not show pagination when items list is empty", () => {
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={[]} total={0} pageSize={10} />);
        expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    });

    it("increments page on pagination next click", async () => {
        const user = userEvent.setup();
        render(<PriceInactivePopup open={true} onOpenChange={onOpenChange} items={makeItems(2)} total={20} pageSize={10} />);
        expect(screen.getByText(/page:1/)).toBeInTheDocument();
        await user.click(screen.getByText("Next"));
        expect(screen.getByText(/page:2/)).toBeInTheDocument();
    });
});
