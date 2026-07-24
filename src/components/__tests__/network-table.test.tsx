import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { NetworkTable } from "../network-table";

/* ======================================================
   MOCKS
====================================================== */

vi.mock("@/components/ui/table", () => ({
    Table: ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody: ({ children }: any) => <tbody>{children}</tbody>,
    TableRow: ({ children, ...p }: any) => <tr {...p}>{children}</tr>,
    TableHead: ({ children }: any) => <th>{children}</th>,
    TableCell: ({ children, ...p }: any) => <td {...p}>{children}</td>,
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children, className, ...props }: any) => <span className={className} {...props}>{children}</span>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, ...p }: any) => <button {...p}>{children}</button>,
}));

vi.mock("@/components/ui/tooltip", () => ({
    TooltipProvider: ({ children }: any) => <div>{children}</div>,
    Tooltip: ({ children }: any) => <div>{children}</div>,
    TooltipTrigger: ({ children }: any) => <span>{children}</span>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/controllers/useLifecycleData", () => ({
    getLifecycleFlagClasses: () => "bg-red-500",
}));

vi.mock("@/lib/constants", () => ({
    getNetworkChangeTypeName: (code: string) => `Name for ${code}`,
}));

/* ======================================================
   TEST DATA
====================================================== */

const baseEntry = {
    id: "1",
    cbuCode: "CBU001",
    materialDescription: "Test Material",
    brand_name: "BrandX",
    business_group: "BG1",
    business_group_description: "BG1",
    typeOfNetwork: "N01",
    assignedPerson: "John Doe",
    cbuCreatedDate: "2024-01-01",
    networkStatus: "Draft",
};

const baseUser = {
    data: {
        full_name: "John Doe",
        roles: [{ role_name: "Network Planner" }],
        business_groups: [{ bg: "BG1", bg_lead: true }],
    },
};

const dashboardMeta = { total: 1 };

/* ======================================================
   TESTS
====================================================== */

describe("NetworkTable – high coverage suite", () => {
    const onEdit = vi.fn();
    const setPage = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders table headers and one row", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("CBU Code")).toBeInTheDocument();
        expect(screen.getByTestId("row-entry-1")).toBeInTheDocument();
        expect(screen.getByText("CBU001")).toBeInTheDocument();
    });

    it("renders empty state when no entries", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[]}
                onEdit={onEdit}
                dashboardMeta={{ total: 0 }}
                userData={baseUser}
            />
        );

        expect(
            screen.getByText(/No network entries found/i)
        ).toBeInTheDocument();
    });

    it("calls onEdit when row clicked (non-bulk mode)", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        fireEvent.click(screen.getByTestId("row-entry-1"));
        expect(onEdit).toHaveBeenCalledWith(baseEntry);
    });

    it("renders checkbox column in bulk mode and toggles selection", () => {
        const toggle = vi.fn();

        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
                bulkActionMode
                selectedEntries={new Set()}
                onToggleEntrySelection={toggle}
            />
        );

        const checkboxes = screen.getAllByRole("checkbox");

        // index 1 = row checkbox (index 0 is header)
        fireEvent.click(checkboxes[1]);
        expect(toggle).toHaveBeenCalledWith("1");
    });

    it("select-all checkbox toggles all", () => {
        const toggleAll = vi.fn();

        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
                bulkActionMode
                selectedEntries={new Set(["1"])}
                onToggleSelectAll={toggleAll}
            />
        );

        const checkboxes = screen.getAllByRole("checkbox");

        // index 0 = header checkbox
        fireEvent.click(checkboxes[0]);

        expect(toggleAll).toHaveBeenCalled();
    });

    it("shows ageing days for Draft entries", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText(/days/)).toBeInTheDocument();
    });

    it("shows dash for ageing when status is not Draft", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[{ ...baseEntry, networkStatus: "Active" }]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("renders formatted date or dash", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[{ ...baseEntry, cbuCreatedDate: null }]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("-")).toBeInTheDocument();
    });

    it("renders inactive status with the muted badge styling", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[{ ...baseEntry, networkStatus: "Inactive" }]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        const badge = screen.getByTestId("badge-status-1");
        expect(badge).toHaveTextContent("Inactive");
        expect(badge).toHaveClass("bg-slate-500", "text-white", "border-slate-500");
    });

    it("renders NetworkChangeType tooltip with fallback name", () => {
        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("N01")).toBeInTheDocument();
        expect(screen.getByText(/Name for N01/)).toBeInTheDocument();
    });

    it("pagination buttons work", () => {
        render(
            <NetworkTable
                page={1}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={{ total: 25 }}
                userData={baseUser}
            />
        );

        fireEvent.click(screen.getByTestId("button-prev-page"));
        fireEvent.click(screen.getByTestId("button-next-page"));

        expect(setPage).toHaveBeenCalled();
    });

    it("viewer role still triggers row click (edit permission handled elsewhere)", () => {
        const viewerUser = {
            data: {
                ...baseUser.data,
                roles: [{ role_name: "Viewer" }],
            },
        };

        render(
            <NetworkTable
                page={0}
                setPage={setPage}
                paged={[baseEntry]}
                onEdit={onEdit}
                dashboardMeta={dashboardMeta}
                userData={viewerUser}
            />
        );

        fireEvent.click(screen.getByTestId("row-entry-1"));

        // Correct behaviour: click still fires
        expect(onEdit).toHaveBeenCalledWith(baseEntry);
    });
    it("renders different status badge variants", () => {
        const statuses = [
            "Active",
            "Draft",
            "Production Started",
            "Pricing Updated",
            "FTR Approved",
            "Stock Movement Initiated",
            "Network Transition Complete",
            "Unknown",
        ];

        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={statuses.map((s, i) => ({
                    ...baseEntry,
                    id: String(i),
                    networkStatus: s,
                }))}
                onEdit={vi.fn()}
                dashboardMeta={{ total: statuses.length }}
                userData={baseUser}
            />
        );

        statuses.forEach((_, i) => {
            expect(screen.getByTestId(`row-entry-${i}`)).toBeInTheDocument();
        });
    });

    it("renders dash for invalid CBU date", () => {
        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[{ ...baseEntry, cbuCreatedDate: "invalid-date" }]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("-")).toBeInTheDocument();
    });
    it("shows 0 days when cbuCreatedDate is null", () => {
        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[{ ...baseEntry, cbuCreatedDate: null, networkStatus: "Draft" }]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("0 days")).toBeInTheDocument();
    });
    it("renders dash when network type code is missing", () => {
        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[{ ...baseEntry, typeOfNetwork: null }]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByText("-")).toBeInTheDocument();
    });
    it("renders dash when no assigned person", () => {
        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[{ ...baseEntry, assignedPerson: null }]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
            />
        );

        expect(screen.getByTestId("text-assigned-1")).toHaveTextContent("-");
    });
    it("row click toggles selection in bulk mode", () => {
        const toggle = vi.fn();

        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[baseEntry]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
                bulkActionMode
                selectedEntries={new Set()}
                onToggleEntrySelection={toggle}
            />
        );

        fireEvent.click(screen.getByTestId("row-entry-1"));
        expect(toggle).toHaveBeenCalledWith("1");
    });
    it("renders multiple visible page buttons when pages > 1", () => {
        render(
            <NetworkTable
                page={1}
                setPage={vi.fn()}
                paged={[baseEntry]}
                onEdit={vi.fn()}
                dashboardMeta={{ total: 50 }} // 5 pages
                userData={baseUser}
            />
        );

        expect(screen.getByText("1")).toBeInTheDocument();
        expect(screen.getByText("2")).toBeInTheDocument();
        expect(screen.getByText("3")).toBeInTheDocument();
    });
    it("shows 'Deselect all' when all entries selected", () => {
        render(
            <NetworkTable
                page={0}
                setPage={vi.fn()}
                paged={[baseEntry]}
                onEdit={vi.fn()}
                dashboardMeta={dashboardMeta}
                userData={baseUser}
                bulkActionMode
                selectedEntries={new Set(["1"])}
                onToggleSelectAll={vi.fn()}
            />
        );

        expect(
            screen.getByTitle("Deselect all")
        ).toBeInTheDocument();
    });
});