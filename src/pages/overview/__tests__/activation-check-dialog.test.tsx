import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import ActivationCheckDialog from "../activation-check-dialog";

// ─── Mock: tanstack query ─────────────────────────────────────────────────────

const mockUseQuery = vi.fn();

vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@tanstack/react-query")>();
    return {
        ...actual,
        useQuery: (...args: any[]) => mockUseQuery(...args),
        keepPreviousData: actual.keepPreviousData,
    };
});

// ─── Mock: UI primitives ──────────────────────────────────────────────────────

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children, onOpenChange }: any) =>
        open ? <div role="dialog" onClick={onOpenChange}>{children}</div> : null,
    DialogContent:     ({ children }: any) => <div>{children}</div>,
    DialogHeader:      ({ children }: any) => <div>{children}</div>,
    DialogTitle:       ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
    DialogFooter:      ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/table", () => ({
    Table:       ({ children }: any) => <table>{children}</table>,
    TableHeader: ({ children }: any) => <thead>{children}</thead>,
    TableBody:   ({ children }: any) => <tbody>{children}</tbody>,
    TableRow:    ({ children, ...p }: any) => <tr {...p}>{children}</tr>,
    TableHead:   ({ children }: any) => <th>{children}</th>,
    TableCell:   ({ children, ...p }: any) => <td {...p}>{children}</td>,
}));

vi.mock("@/components/Tooltips", () => ({
    TitleCell: ({ title }: any) => <span>{title}</span>,
}));

vi.mock("@/utils/paidbible_utils", () => ({
    formatDate: (d: string) => `fmt:${d}`,
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "",
}));

vi.mock("@/services/api", () => ({
    apiFetch: vi.fn(),
}));

vi.mock("@mui/material", () => ({
    Skeleton: ({ children }: any) => <div data-testid="skeleton">{children}</div>,
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});

vi.mock("clsx", () => ({ default: (...a: any[]) => a.filter(Boolean).join(" ") }));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const makeDetails = (overrides: Partial<any> = {}) => ({
    basepack_code: "BP-001",
    basepack_description: "Test Basepack",
    criteria_met: true,
    mstn_moc_code: "MOC-01",
    approvals_required: ["NCSM"],
    cbu_details: [],
    ...overrides,
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("ActivationCheckDialog", () => {
    const onOpenChange = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        mockUseQuery.mockReturnValue({ data: undefined, isLoading: false });
    });

    it("renders nothing when bpId is null", () => {
        render(<ActivationCheckDialog bpId={null} onOpenChange={onOpenChange} />);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders dialog when bpId is set", () => {
        mockUseQuery.mockReturnValue({ data: makeDetails(), isLoading: false });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        expect(screen.getByText("Activation Criteria Check")).toBeInTheDocument();
    });

    it("shows skeletons while loading", () => {
        mockUseQuery.mockReturnValue({ data: undefined, isLoading: true });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
    });

    it("shows basepack description and code when loaded", () => {
        mockUseQuery.mockReturnValue({ data: makeDetails(), isLoading: false });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText(/Test Basepack/)).toBeInTheDocument();
        expect(screen.getByText(/BP-001/)).toBeInTheDocument();
    });

    it("shows approval message for all criteria met (1 NCSM approver)", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({ criteria_met: true, approvals_required: ["NCSM"] }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText(/NCSM approval only required/)).toBeInTheDocument();
    });

    it("shows 4-approvals message when approvals_required has 4 items", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({ criteria_met: false, approvals_required: ["A", "B", "C", "D"] }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText(/all 4 approvals required/)).toBeInTheDocument();
    });

    it("shows 2/3-approvals message for partial criteria", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({ criteria_met: false, approvals_required: ["A", "B"] }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText(/2 approvals required/)).toBeInTheDocument();
    });

    it("shows 'All criteria met' fallback for 0 approvers", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({ criteria_met: true, approvals_required: [] }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText("All criteria met")).toBeInTheDocument();
    });

    it("shows CBU rows when cbu_details are provided", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({
                cbu_details: [
                    {
                        cbu_code: "CBU-1",
                        description: "CBU One",
                        network_change_date: "2024-01-01",
                        mstn_cleared: true,
                        last_updated: "2024-02-01",
                        depots: [],
                    },
                ],
            }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText("CBU-1")).toBeInTheDocument();
        expect(screen.getByText("Yes")).toBeInTheDocument();
    });

    it("shows empty-state row when cbu_details is empty", () => {
        mockUseQuery.mockReturnValue({
            data: makeDetails({ cbu_details: [] }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        expect(screen.getByText("No CBU found")).toBeInTheDocument();
    });

    it("calls onOpenChange when Cancel is clicked", async () => {
        const user = userEvent.setup();
        mockUseQuery.mockReturnValue({ data: makeDetails(), isLoading: false });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        await user.click(screen.getByText("Cancel"));
        expect(onOpenChange).toHaveBeenCalled();
    });

    it("expands depot detail row on CBU row click", async () => {
        const user = userEvent.setup();
        mockUseQuery.mockReturnValue({
            data: makeDetails({
                cbu_details: [
                    {
                        cbu_code: "CBU-2",
                        description: "CBU Two",
                        network_change_date: null,
                        mstn_cleared: false,
                        last_updated: null,
                        depots: [{ depot_code: "DEL", mstn_percentage: 90 }],
                    },
                ],
            }),
            isLoading: false,
        });
        render(<ActivationCheckDialog bpId="BP-001" onOpenChange={onOpenChange} />);
        // Click the expand cell (first td of CBU row)
        const cells = screen.getAllByRole("cell");
        await user.click(cells[0]);
        expect(screen.getByText("DEL")).toBeInTheDocument();
        expect(screen.getByText("90%")).toBeInTheDocument();
    });
});
