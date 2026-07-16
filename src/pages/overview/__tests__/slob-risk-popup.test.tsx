import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import SlobRiskPopup from "../slob-risk-popup";

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) => (open ? <dialog open>{children}</dialog> : null),
    DialogContent: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
}));

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children }: any) => <tr>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children }: any) => <td>{children}</td>,
}));

vi.mock("@/components/Tooltips", () => ({
    TitleCell: ({ title }: { title?: string | null }) => <span>{title ?? "—"}</span>,
}));

vi.mock("@/components/Badges", () => ({
    MatStatusBadge: ({ status }: { status: string }) => <span>{status}</span>,
}));

vi.mock("@/utils/paidbible_utils", () => ({
    formatDate: (date: string) => `formatted-${date}`,
}));

vi.mock("@/components/ui/pagination", () => ({
    default: ({
        page,
        pageSize,
        totalPages,
        totalRecords,
        handlePageChange,
    }: any) => (
        <div data-testid="pagination">
            <span>{`Page ${page} of ${totalPages}`}</span>
            <span>{`Page size ${pageSize}`}</span>
            <span>{`Records ${totalRecords}`}</span>
            <button type="button" onClick={() => handlePageChange(page + 1)}>
                Next page
            </button>
        </div>
    ),
}));

describe("SlobRiskPopup", () => {
    const onOpenChange = vi.fn();

    const defaultProps = {
        open: true,
        onOpenChange,
        items: [],
        total: 0,
        pageSize: 10,
    };

    const renderComponent = (props = {}) =>
        render(<SlobRiskPopup {...defaultProps} {...props} />);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders nothing when open is false", () => {
        renderComponent({ open: false });

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders the dialog when open is true", () => {
        renderComponent();

        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(screen.getByTestId("slob-risk-popup")).toBeInTheDocument();
    });

    it("renders the title and description", () => {
        renderComponent();

        expect(screen.getByRole("heading", { name: "SLOB Risk" })).toBeInTheDocument();
        expect(
            screen.getByText(/Predecessor DOH exceeds Successor DOH by more than 5 days/i),
        ).toBeInTheDocument();
    });

    it("renders all table column headers", () => {
        renderComponent();

        [
            "CBU Code",
            "Description",
            "Mat. Status",
            "Predecessor Code",
            "Predecessor DOH",
            "Successor DOH",
            "Last Updated",
        ].forEach((header) => {
            expect(screen.getByRole("columnheader", { name: header })).toBeInTheDocument();
        });
    });

    it("renders SLOB risk item values", () => {
        renderComponent({
            items: [
                {
                    cbu_code: "CBU-001",
                    description: "Sample CBU description",
                    mat_status: "Active",
                    predecessor_code: "PRE-001",
                    predecessor_doh: 20,
                    successor_doh: 10,
                    last_updated: "2026-06-24",
                },
            ],
            total: 1,
        });

        expect(screen.getByText("CBU-001")).toBeInTheDocument();
        expect(screen.getByText("Sample CBU description")).toBeInTheDocument();
        expect(screen.getByText("Active")).toBeInTheDocument();
        expect(screen.getByText("PRE-001")).toBeInTheDocument();
        expect(screen.getByText("20")).toBeInTheDocument();
        expect(screen.getByText("10")).toBeInTheDocument();
        expect(screen.getByText("formatted-2026-06-24")).toBeInTheDocument();
    });

    it("renders em dash for nullable item fields", () => {
        renderComponent({
            items: [
                {
                    cbu_code: "CBU-002",
                    description: null,
                    mat_status: null,
                    predecessor_code: null,
                    predecessor_doh: null,
                    successor_doh: null,
                    last_updated: null,
                },
            ],
            total: 1,
        });

        expect(screen.getByText("CBU-002")).toBeInTheDocument();
        expect(screen.getAllByText("—").length).toBeGreaterThanOrEqual(6);
    });

    it("does not render pagination when there are no items", () => {
        renderComponent({ items: [], total: 0 });

        expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
    });

    it("renders pagination when items exist and updates page on page change", () => {
        renderComponent({
            items: [
                {
                    cbu_code: "CBU-003",
                    description: "Another CBU",
                    mat_status: "Inactive",
                    predecessor_code: "PRE-003",
                    predecessor_doh: 30,
                    successor_doh: 15,
                    last_updated: "2026-06-24",
                },
            ],
            total: 25,
            pageSize: 10,
        });

        expect(screen.getByTestId("pagination")).toBeInTheDocument();
        expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
        expect(screen.getByText("Page size 10")).toBeInTheDocument();
        expect(screen.getByText("Records 25")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Next page" }));

        expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    });
});
