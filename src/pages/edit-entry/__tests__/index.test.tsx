import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import EditEntry from "../index";

// ─── Mock: routing ────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: () => ["/edit/cbu-1", vi.fn()],
    useParams: () => ({ id: "cbu-1" }),
}));

// ─── Mock: controllers ────────────────────────────────────────────────────────

vi.mock("@/controllers/useNetworkEntryForm", () => ({
    useNetworkEntryForm: vi.fn(),
}));

vi.mock("@/controllers/useReferenceData", () => ({
    useReferenceData: vi.fn(),
}));

vi.mock("@/controllers/useUserManagementEntries", () => ({
    useUserManagementEntries: vi.fn(),
}));

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: vi.fn(),
}));

vi.mock("@/controllers/useAuditLogs", () => ({
    useAuditLogs: vi.fn(),
}));

import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { useReferenceData } from "@/controllers/useReferenceData";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useAuditLogs } from "@/controllers/useAuditLogs";

// ─── Mock: UI ─────────────────────────────────────────────────────────────────

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, disabled, ...p }: any) => (
        <button onClick={onClick} disabled={disabled} {...p}>{children}</button>
    ),
}));

vi.mock("@/components/ui/badge", () => ({
    Badge: ({ children, ...p }: any) => <span {...p}>{children}</span>,
}));

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children, value, onValueChange }: any) => <div data-tab={value}>{children}</div>,
    TabsList: ({ children, ...p }: any) => <div {...p}>{children}</div>,
    TabsTrigger: ({ children, value, ...p }: any) => <button value={value} {...p}>{children}</button>,
    TabsContent: ({ children, value }: any) => <div data-content={value}>{children}</div>,
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) => open ? <div role="dialog">{children}</div> : null,
    DialogContent: ({ children }: any) => <div>{children}</div>,
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/tooltip", () => ({
    Tooltip: ({ children }: any) => <>{children}</>,
    TooltipTrigger: ({ children }: any) => <>{children}</>,
    TooltipContent: ({ children }: any) => <div>{children}</div>,
    TooltipProvider: ({ children }: any) => <>{children}</>,
}));

vi.mock("@/components/status-flow", () => ({
    StatusFlow: () => <div data-testid="status-flow" />,
}));

// ─── Mock: tab sub-components ─────────────────────────────────────────────────

vi.mock("../BasicInfoTab", () => ({ BasicInfoTab: () => <div data-testid="basic-info-tab" /> }));
vi.mock("../ProductDetailsTab", () => ({ ProductDetailsTab: () => <div data-testid="product-details-tab" /> }));
vi.mock("../DimensionsTab", () => ({ DimensionsTab: () => <div data-testid="dimensions-tab" /> }));
vi.mock("../PricingTab", () => ({ PricingTab: () => <div data-testid="pricing-tab" /> }));
vi.mock("../SourcingMatrixTab", () => ({ SourcingMatrixTab: () => <div data-testid="sourcing-matrix-tab" /> }));
vi.mock("../DistributionTab", () => ({ DistributionTab: () => <div data-testid="distribution-tab" /> }));
vi.mock("../AuditTrailTab", () => ({ AuditTrailTab: () => <div data-testid="audit-trail-tab" /> }));
vi.mock("../confirmDialog", () => ({ ConfirmDialog: () => <div data-testid="confirm-dialog" /> }));
vi.mock("../saveAsDraftButton", () => ({ SaveAsDraftButton: () => <button data-testid="save-draft-btn">Save Draft</button> }));
vi.mock("../savePredecessorButton", () => ({ SavePredecessorButton: () => <button data-testid="save-predecessor-btn">Save Predecessor</button> }));

// ─── Mock: helpers and lib ────────────────────────────────────────────────────

vi.mock("@/helpers/edit-entry/edit-entry-helper", () => ({
    getAvailableDepots: vi.fn().mockReturnValue([]),
    getStatusVariant: vi.fn().mockReturnValue("default"),
    sortChannels: vi.fn().mockReturnValue([]),
}));

vi.mock("../edit-entry.helpers", () => ({
    collectGeosAndDepots: vi.fn().mockReturnValue({ geos: new Set(), depots: new Set() }),
    areAllDepotsSelected: vi.fn().mockReturnValue(true),
    getEditRestrictionMessage: vi.fn().mockReturnValue(""),
    getTooltip: vi.fn().mockReturnValue(""),
    conditionString: vi.fn().mockReturnValue(""),
    chooseResponse: vi.fn().mockImplementation((cond: boolean, a: any, b: any) => cond ? a : b),
}));

vi.mock("@/lib/date-utils", () => ({
    addDays: vi.fn().mockReturnValue("2025-01-01"),
    formatDateDisplay: vi.fn().mockReturnValue("01 Jan 2025"),
}));

vi.mock("@/lib/distribution-data", () => ({
    TOP_CHANNELS: [],
    MT_SUB_CHANNELS: [],
}));

vi.mock("@/lib/constants", () => ({
    BACK_TO_DASHBOARD: "Back to Dashboard",
    BACK_TO_OVERVIEW: "Back to Overview",
    cancelButtonLabel: "Cancel",
    CENTRALIZED_TO_DECENTRALIZED_SWITCH_MESSAGE: "Switch message",
    EDIT: "Edit",
    ENTRY_NOT_FOUND: "Entry not found",
    FIELD_SOURCED_FROM_DATA_NOT_EDITABLE: "Not editable",
    KEEP_SELECTING: "Keep selecting",
    RAISE_AMENDMENT_REQUEST: "Raise Amendment Request",
    STOCK_IN_MOTION: "Stock in motion",
    SWITCH_TO_DECENTRALIZED: "Switch to Decentralized",
    FINANCE_INPUTS: {
        mrp: null,
        retailerMargin: null,
        retailerMarginType: "Percentage",
        rsMargin: null,
        rsMarginType: "Percentage",
        priceOff: null,
        priceOffType: "Percentage",
        printedPrice: null,
    },
    // label is an array (e.g. ["Basic","Info"]), icon is a component
    TAB_CONFIG: [
        { value: "basic", label: ["Basic", "Info"], icon: () => null },
        { value: "product", label: ["Product", "Details"], icon: () => null },
        { value: "dimensions", label: ["Dimensions"], icon: () => null },
        { value: "distribution", label: ["Distribution"], icon: () => null },
        { value: "sourcing", label: ["Sourcing", "Matrix"], icon: () => null },
        { value: "price", label: ["Pricing"], icon: () => null },
        { value: "audit", label: ["Audit", "Trail"], icon: () => null },
    ],
    VIEWING_THIS_FROM_PAID_BIBLE: "Viewing from paid bible",
    applicationRole: { superUser: "Super User", networkPlanner: "Network Planner" },
    ALL: "All",
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: vi.fn() }),
}));

vi.mock("lucide-react", async (importOriginal) => {
    const actual = await importOriginal<typeof import("lucide-react")>();
    return { ...actual };
});


vi.mock("clsx", () => {
    const clsxMock = (...args: any[]) => args.flat(Infinity).filter(Boolean).join(" ");
    return {
        __esModule: true,
        default: clsxMock,
        clsx: clsxMock,
    };
});


// ─── Default mock return values ───────────────────────────────────────────────

const mockEntry = {
    id: "cbu-1",
    cbuCode: "CBU-001",
    materialDescription: "Test Material",
    networkStatus: "Active",
    assignedPerson: "Test User",
    bg: "PCBU",
    flag: false,
};

const mockForm = {
    assignedPerson: "Test User",
    startDate: "2024-01-01",
    endDate: "2024-12-31",
};

const mockFormReturn = {
    entry: mockEntry,
    form: mockForm,
    isLoading: false,
    activeTab: "basic-info",
    setActiveTab: vi.fn(),
    showConfirmDialog: false,
    setShowConfirmDialog: vi.fn(),
    updateField: vi.fn(),
    toggleArrayItem: vi.fn(),
    toggleGeoChannel: vi.fn(),
    toggleAllGeoChannels: vi.fn(),
    toggleColumnChannel: vi.fn(),
    toggleAllColumnsAllGeos: vi.fn(),
    toggleAllClusters: vi.fn(),
    handleSubmit: vi.fn(),
    handleConfirmSubmit: vi.fn(),
    handleAssigneeSubmit: vi.fn(),
    isPending: false,
    navigate: vi.fn(),
    selectedGeo: [],
    selectedDepotKeys: [],
    selectedDepots: [],
    channelMapping: {},
    allClustersSelected: false,
    selectedLeafCount: 0,
    computedYear: null,
    pricingData: null,
    setPrevTabBasic: vi.fn(),
    prevTabBasic: false,
    refetchEntry: vi.fn(),
    filteredSelectedDepots: [],
};

// ─── Setup ────────────────────────────────────────────────────────────────────

beforeEach(() => {
    vi.clearAllMocks();
    (useNetworkEntryForm as any).mockReturnValue(mockFormReturn);
    (useReferenceData as any).mockReturnValue({
        clusters: [],
        geographyDepotMap: {},
        topChannels: [],
        mtSubChannels: [],
        leafChannels: [],
        depots: [],
        channels: [],
    });
    (useUserManagementEntries as any).mockReturnValue({ userDataFinal: [] });
    (useNetworkEntries as any).mockReturnValue({
        userData: { data: { roles: [], full_name: "Test User", business_groups: [] } },
        setCbuId: vi.fn(),
        lifecycleData: null,
        cbuIdData: null,
    });
    (useAuditLogs as any).mockReturnValue({ auditLogs: [], isLoading: false });
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("EditEntry", () => {
    it("shows loading spinner when entry is loading", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, isLoading: true, entry: null });
        render(<EditEntry />);
        expect(screen.queryByTestId("text-edit-title")).not.toBeInTheDocument();
    });

    it("shows not-found message when entry is null and not loading", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, isLoading: false, entry: null });
        render(<EditEntry />);
        expect(screen.getByText("Entry not found")).toBeInTheDocument();
    });

    it("renders back button", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("button-back")).toBeInTheDocument();
    });

    it("renders entry title when loaded", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("text-edit-title")).toHaveTextContent("Test Material");
    });

    it("renders status badge", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("badge-edit-status")).toHaveTextContent("Active");
    });

    it("renders the tabs", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("tabs-edit")).toBeInTheDocument();
    });

    it("renders Edit button when in read-only mode and user can edit", () => {
        (useNetworkEntries as any).mockReturnValue({
            userData: {
                data: {
                    roles: [{ role_name: "Super User" }],
                    full_name: "Test User",
                    business_groups: [],
                },
            },
            setCbuId: vi.fn(),
            lifecycleData: null,
            cbuIdData: null,
        });
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).toBeInTheDocument();
    });

    it("renders status flow component", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("status-flow")).toBeInTheDocument();
    });

    it("does not show flag indicator on /edit/ routes (only shown on /view/ with SMI status)", () => {
        // Route is /edit/cbu-1 (isViewRoute=false), so flag indicator never renders
        render(<EditEntry />);
        expect(screen.queryByTestId("flag-edit")).not.toBeInTheDocument();
    });

    it("renders entry cbu code in the subtitle", () => {
        render(<EditEntry />);
        expect(screen.getByText(/CBU Code:/)).toBeInTheDocument();
    });

    it("renders navigation buttons at the bottom", () => {
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Previous/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Next/i })).toBeInTheDocument();
    });

    it("disables Previous button when on the first tab (basic)", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "basic" });
        render(<EditEntry />);
        const prevButton = screen.getByRole("button", { name: /Previous/i });
        expect(prevButton).toBeDisabled();
    });

    it("disables Next button when on the last tab (audit)", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "audit" });
        render(<EditEntry />);
        const nextButton = screen.getByRole("button", { name: /Next/i });
        expect(nextButton).toBeDisabled();
    });

    it("enables Previous button when on a middle tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product" });
        render(<EditEntry />);
        const prevButton = screen.getByRole("button", { name: /Previous/i });
        expect(prevButton).not.toBeDisabled();
    });

    it("enables Next button when on a middle tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product" });
        render(<EditEntry />);
        const nextButton = screen.getByRole("button", { name: /Next/i });
        expect(nextButton).not.toBeDisabled();
    });

    it("navigates to previous tab when Previous button is clicked", async () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product", setActiveTab: setActiveTabMock });
        const user = userEvent.setup();
        render(<EditEntry />);

        const prevButton = screen.getByRole("button", { name: /Previous/i });
        await user.click(prevButton);

        expect(setActiveTabMock).toHaveBeenCalledWith("basic");
    });

    it("navigates to next tab when Next button is clicked", async () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "basic", setActiveTab: setActiveTabMock });
        const user = userEvent.setup();
        render(<EditEntry />);

        const nextButton = screen.getByRole("button", { name: /Next/i });
        await user.click(nextButton);

        expect(setActiveTabMock).toHaveBeenCalledWith("product");
    });

    it("displays correct tab position counter", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "basic" });
        render(<EditEntry />);
        expect(screen.getByText("1 of 7")).toBeInTheDocument();
    });

    it("displays correct tab position counter for middle tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "dimensions" });
        render(<EditEntry />);
        expect(screen.getByText("3 of 7")).toBeInTheDocument();
    });

    it("displays correct tab position counter for last tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "audit" });
        render(<EditEntry />);
        expect(screen.getByText("7 of 7")).toBeInTheDocument();
    });
});
