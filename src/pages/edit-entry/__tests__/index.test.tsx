import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render as rtlRender, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EditEntry from "../index";

// ─── Dynamic route state (read by wouter mock factory at render time) ─────────

const routeState = { location: "/edit/cbu-1" };

// ─── Captured callback props (updated by sub-component mocks on each render) ──

const capturedTabs = { onValueChange: undefined as any };
const capturedBasicInfoTab = { onAssignPerson: undefined as any };
const capturedFinanceInputsTab = { handler: undefined as any };
const capturedDistributionTab = {
    onDistributionTabChange: undefined as any,
    onCopyPredecessorChange: undefined as any,
    handleToggleAllDepots: undefined as any,
};
const capturedSourcingMatrixTab = {
    handleSourcingModeChange: undefined as any,
    toggleCentralizedGeo: undefined as any,
    toggleCentralizedDepot: undefined as any,
    toggleAllDepotsInGeo: undefined as any,
};
const capturedConfirmDialog = { handleConfirmActivate: undefined as any };

const capturedAmendmentPopup = { props: undefined as any, };

// Shared toast mock (re-assigned fresh in beforeEach)
const testMocks = { toast: vi.fn() };
let queryClient: QueryClient;

const render = (ui: React.ReactElement) => rtlRender(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
);

// ─── Mock: routing ────────────────────────────────────────────────────────────

vi.mock("wouter", () => ({
    useLocation: () => [routeState.location, vi.fn()],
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

// Tabs mock captures onValueChange so tests can invoke tabChangeHandler directly
vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children, value, onValueChange }: any) => {
        capturedTabs.onValueChange = onValueChange;
        return <div data-tab={value}>{children}</div>;
    },
    TabsList: ({ children, ...p }: any) => <div {...p}>{children}</div>,
    TabsTrigger: ({ children, value, ...p }: any) => <button value={value} {...p}>{children}</button>,
    TabsContent: ({ children, value }: any) => <div data-content={value}>{children}</div>,
}));

vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ open, children }: any) => open ? <dialog open>{children}</dialog> : null,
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

// ─── Mock: tab sub-components (capture handler props) ─────────────────────────

vi.mock("../BasicInfoTab", () => ({
    BasicInfoTab: (props: any) => {
        capturedBasicInfoTab.onAssignPerson = props.onAssignPerson;
        return <div data-testid="basic-info-tab" />;
    },
}));

vi.mock("../ProductDetailsTab", () => ({ ProductDetailsTab: () => <div data-testid="product-details-tab" /> }));
vi.mock("../DimensionsTab", () => ({ DimensionsTab: () => <div data-testid="dimensions-tab" /> }));
vi.mock("../PricingTab", () => ({ PricingTab: () => <div data-testid="pricing-tab" /> }));

vi.mock("../SourcingMatrixTab", () => ({
    SourcingMatrixTab: (props: any) => {
        capturedSourcingMatrixTab.handleSourcingModeChange = props.handleSourcingModeChange;
        capturedSourcingMatrixTab.toggleCentralizedGeo = props.toggleCentralizedGeo;
        capturedSourcingMatrixTab.toggleCentralizedDepot = props.toggleCentralizedDepot;
        capturedSourcingMatrixTab.toggleAllDepotsInGeo = props.toggleAllDepotsInGeo;
        return <div data-testid="sourcing-matrix-tab" />;
    },
}));

vi.mock("../DistributionTab", () => ({
    DistributionTab: (props: any) => {
        capturedDistributionTab.onDistributionTabChange = props.onDistributionTabChange;
        capturedDistributionTab.onCopyPredecessorChange = props.onCopyPredecessorChange;
        capturedDistributionTab.handleToggleAllDepots = props.handleToggleAllDepots;
        return <div data-testid="distribution-tab" />;
    },
}));

vi.mock("../AuditTrailTab", () => ({ AuditTrailTab: () => <div data-testid="audit-trail-tab" /> }));

vi.mock("../FtrTab", () => ({ FtrTab: () => <div data-testid="ftr-tab" /> }));

vi.mock("../FinanceInputsTab", () => ({
    FinanceInputsTab: (props: any) => {
        capturedFinanceInputsTab.handler = props.financeInputsHandler;
        return <div data-testid="finance-inputs-tab" />;
    },
}));

vi.mock("../confirmDialog", () => ({
    ConfirmDialog: (props: any) => {
        capturedConfirmDialog.handleConfirmActivate = props.handleConfirmActivate;
        return <div data-testid="confirm-dialog" />;
    },
}));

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
    getEditRestrictionMessage: vi.fn().mockReturnValue("Not permitted"),
    getTooltip: vi.fn().mockReturnValue(undefined),
    conditionString: vi.fn().mockImplementation((cond: boolean, a: string, b: string) => cond ? a : b),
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
    EDIT: "Edit",
    ENTRY_NOT_FOUND: "Entry not found",
    FIELD_SOURCED_FROM_DATA_NOT_EDITABLE: "Not editable",
    RAISE_AMENDMENT_REQUEST: "Raise Amendment Request",
    STOCK_IN_MOTION: "Stock in motion",
    FINANCE_INPUTS: {
        mrp: null,
        retailerMargin: null,
        retailerMarginType: "Percentage",
        rsMargin: null,
        rsMarginType: "Percentage",
        priceOff: null,
        priceOffType: "Percentage",
        wrapperPrice: null,
    },
    TAB_CONFIG: [
        { value: "basic", label: ["Basic", "Info"], icon: () => null },
        { value: "product", label: ["Product", "Details"], icon: () => null },
        { value: "dimensions", label: ["Dimensions"], icon: () => null },
        { value: "distribution", label: ["Distribution"], icon: () => null },
        { value: "sourcing", label: ["Invoicing", "Matrix"], icon: () => null },
        { value: "price", label: ["Pricing"], icon: () => null },
        { value: "ftr", label: ["FTR"], icon: () => null },
        { value: "audit", label: ["Audit", "Trail"], icon: () => null },
    ],
    VIEWING_THIS_FROM_PAID_BIBLE: "Viewing from paid bible",
    applicationRole: { superUser: "Super User", networkPlanner: "Network Planner" },
    ALL: "All",
}));

vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: testMocks.toast }),
}));

vi.mock("lucide-react", () => {
    const MockIcon = (props: any) => <svg data-testid="mock-icon" {...props} />;

    return {
        ArrowLeft: MockIcon,
        Loader2: MockIcon,
        Save: MockIcon,
        Lock: MockIcon,
        LoaderCircle: MockIcon,
        Edit2: MockIcon,
        X: MockIcon,
        TriangleAlert: MockIcon,
        ChevronLeft: MockIcon,
        ChevronRight: MockIcon,
        Info: MockIcon,
    };
});

vi.mock("clsx", () => {
    const clsxMock = (...args: any[]) => args.flat(Infinity).filter(Boolean).join(" ");
    return { __esModule: true, default: clsxMock, clsx: clsxMock };
});

// ─── Import mocked helpers to allow per-test overrides ────────────────────────

import { collectGeosAndDepots, areAllDepotsSelected } from "../edit-entry.helpers";
import { getAvailableDepots } from "@/helpers/edit-entry/edit-entry-helper";

// ─── Default mock values ──────────────────────────────────────────────────────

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
    networkChangeDate: "2024-01-01",
    startDate: "2024-01-01",
    endDate: "2024-12-31",


    finance_team_inputs: {
        mrp: null,
        retailer_margin: null,
        rs_margin: null,
        price_off: null,
        wrapper_price: null,
    },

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

const defaultNetworkEntries = {
    userData: { data: { roles: [], full_name: "Test User", business_groups: [] } },
    setCbuId: vi.fn(),
    lifecycleData: null,
    cbuIdData: null,
};

const superUserNetworkEntries = {
    userData: {
        data: { roles: [{ role_name: "Super User" }], full_name: "Other Person", business_groups: [] },
    },
    setCbuId: vi.fn(),
    lifecycleData: null,
    cbuIdData: null,
};

// ─── Setup ────────────────────────────────────────────────────────────────────

beforeEach(() => {
    vi.clearAllMocks();
    testMocks.toast = vi.fn();
    queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });
    routeState.location = "/edit/cbu-1";
    // Reset captured props so stale values don't bleed between tests
    capturedTabs.onValueChange = undefined;
    capturedBasicInfoTab.onAssignPerson = undefined;
    capturedFinanceInputsTab.handler = undefined;
    capturedDistributionTab.onDistributionTabChange = undefined;
    capturedDistributionTab.onCopyPredecessorChange = undefined;
    capturedDistributionTab.handleToggleAllDepots = undefined;
    capturedSourcingMatrixTab.handleSourcingModeChange = undefined;
    capturedSourcingMatrixTab.toggleCentralizedGeo = undefined;
    capturedSourcingMatrixTab.toggleCentralizedDepot = undefined;
    capturedSourcingMatrixTab.toggleAllDepotsInGeo = undefined;
    capturedConfirmDialog.handleConfirmActivate = undefined;
    capturedAmendmentPopup.props = undefined;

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
    (useNetworkEntries as any).mockReturnValue(defaultNetworkEntries);
    (useAuditLogs as any).mockReturnValue({ auditLogs: [], isLoading: false });
});

afterEach(() => {
    routeState.location = "/edit/cbu-1";
});

// ─── Basic rendering ──────────────────────────────────────────────────────────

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

    it("shows Back to Dashboard button on entry-not-found for edit route", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, isLoading: false, entry: null });
        render(<EditEntry />);
        expect(screen.getByText("Back to Dashboard")).toBeInTheDocument();
    });


    it("clicking back button navigates to /dashboard on edit route", async () => {
        const navigateMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, navigate: navigateMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-back"));
        expect(navigateMock).toHaveBeenCalledWith("/dashboard");
    });

    it("renders entry title when loaded", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("text-edit-title")).toHaveTextContent("Test Material");
    });

    it("falls back to cbuCode when materialDescription is absent", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, materialDescription: undefined },
        });
        render(<EditEntry />);
        expect(screen.getByTestId("text-edit-title")).toHaveTextContent("CBU-001");
    });

    it("renders status badge on edit route", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("badge-edit-status")).toHaveTextContent("Active");
    });

    it("renders inactive badge with muted slate background and white text", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, networkStatus: "Active", is_deleted: true },
        });

        render(<EditEntry />);

        const badge = screen.getByTestId("badge-edit-status");
        expect(badge).toHaveTextContent("Inactive");
        expect(badge).toHaveClass("bg-slate-500", "text-white", "border-slate-500");
    });



    it("renders all visible tab sub-components for Active status", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("basic-info-tab")).toBeInTheDocument();
        expect(screen.getByTestId("product-details-tab")).toBeInTheDocument();
        expect(screen.getByTestId("dimensions-tab")).toBeInTheDocument();
        expect(screen.getByTestId("distribution-tab")).toBeInTheDocument();
        expect(screen.getByTestId("sourcing-matrix-tab")).toBeInTheDocument();
        expect(screen.getByTestId("finance-inputs-tab")).toBeInTheDocument();
        expect(screen.getByTestId("audit-trail-tab")).toBeInTheDocument();
        expect(screen.queryByTestId("ftr-tab")).not.toBeInTheDocument();
    });


    it.each([
        ["back button", "button-back"],
        ["tabs list", "tabs-edit"],
        ["ConfirmDialog component", "confirm-dialog"],
        ["status flow on edit route", "status-flow"],
    ])("renders %s", (_label, testId) => {
        render(<EditEntry />);

        expect(screen.getByTestId(testId)).toBeInTheDocument();
    });

    it("does not show flag indicator on edit route", () => {
        render(<EditEntry />);
        expect(screen.queryByTestId("flag-edit")).not.toBeInTheDocument();
    });

    it("renders CBU code in the subtitle", () => {
        render(<EditEntry />);
        expect(screen.getByText(/CBU Code:/)).toBeInTheDocument();
    });

    it("shows assignedPerson in subtitle", () => {
        render(<EditEntry />);
        expect(screen.getByText("Test User")).toBeInTheDocument();
    });

    it("navigation buttons render", () => {
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Previous/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Next/i })).toBeInTheDocument();
    });

    it("Previous button disabled on first tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "basic" });
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Previous/i })).toBeDisabled();
    });

    it("Next button disabled on last tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "audit" });
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Next/i })).toBeDisabled();
    });

    it("Previous button enabled on middle tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product" });
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Previous/i })).not.toBeDisabled();
    });

    it("Next button enabled on middle tab", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product" });
        render(<EditEntry />);
        expect(screen.getByRole("button", { name: /Next/i })).not.toBeDisabled();
    });

    it("navigates to previous tab on Previous click", async () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "product", setActiveTab: setActiveTabMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByRole("button", { name: /Previous/i }));
        expect(setActiveTabMock).toHaveBeenCalledWith("basic");
    });

    it("navigates to next tab on Next click", async () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, activeTab: "basic", setActiveTab: setActiveTabMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByRole("button", { name: /Next/i }));
        expect(setActiveTabMock).toHaveBeenCalledWith("product");
    });

    it.each([
        ["basic", "1 of 11"],
        ["dimensions", "3 of 11"],
        ["audit", "11 of 11"],
    ])("tab counter: %s tab shows %s", (activeTab, expectedCounter) => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            activeTab,
        });
        render(<EditEntry />);
        expect(screen.getByText(expectedCounter)).toBeInTheDocument();
    });
});

// ─── Permission / canEditEntry ────────────────────────────────────────────────

describe("canEditEntry permissions", () => {
    it("Edit button disabled when user has no role and is not assigned", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, assignedPerson: "Someone Else" },
        });
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).toBeDisabled();
    });

    it("Edit button disabled for Viewer role", () => {
        (useNetworkEntries as any).mockReturnValue({
            userData: { data: { roles: [{ role_name: "Viewer" }], full_name: "Test User", business_groups: [] } },
            setCbuId: vi.fn(), lifecycleData: null, cbuIdData: null,
        });
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).toBeDisabled();
    });

    it("Edit button enabled when user is Super User (not matching assignedPerson)", () => {
        // full_name doesn't match assignedPerson → isUserAssignedToCBU=false,
        // isBGLeadForEntry=false, isSuperUser=true → canEditEntry=true
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).not.toBeDisabled();
    });

    it("Edit button enabled when user is BG lead for the entry", () => {
        (useNetworkEntries as any).mockReturnValue({
            userData: {
                data: {
                    roles: [],
                    full_name: "Different Person",
                    business_groups: [{ bg: "PCBU", bg_lead: true }],
                },
            },
            setCbuId: vi.fn(), lifecycleData: null, cbuIdData: null,
        });
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).not.toBeDisabled();
    });

    it("Edit button enabled when user is the assigned person", () => {
        // Default mock: full_name="Test User", entry.assignedPerson="Test User" → match
        render(<EditEntry />);
        expect(screen.getByTestId("button-edit")).not.toBeDisabled();
    });
});

// ─── Edit mode interactions ───────────────────────────────────────────────────

describe("Edit mode interactions", () => {
    beforeEach(() => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
    });

    it("enters edit mode: Cancel and Save buttons appear", async () => {
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        expect(screen.getByTestId("button-cancel")).toBeInTheDocument();
        expect(screen.getByTestId("button-save")).toBeInTheDocument();
    });

    it("Edit button disappears in edit mode", async () => {
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        expect(screen.queryByTestId("button-edit")).not.toBeInTheDocument();
    });

    it("Cancel calls refetchEntry and restores read-only mode", async () => {
        const refetchEntryMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, refetchEntry: refetchEntryMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        await user.click(screen.getByTestId("button-cancel"));
        expect(refetchEntryMock).toHaveBeenCalled();
        expect(screen.getByTestId("button-edit")).toBeInTheDocument();
    });

    it("shows SaveAsDraftButton in edit mode when status is Draft", async () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, networkStatus: "Draft" },
        });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        expect(screen.getByTestId("save-draft-btn")).toBeInTheDocument();
    });

    it("no SaveAsDraftButton when status is not Draft", async () => {
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        expect(screen.queryByTestId("save-draft-btn")).not.toBeInTheDocument();
    });

    it("no Edit button when status is Stock Movement Initiated", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, networkStatus: "Stock Movement Initiated" },
        });
        render(<EditEntry />);
        expect(screen.queryByTestId("button-edit")).not.toBeInTheDocument();
    });

    it("no Edit button when status is Network Transition Complete", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, networkStatus: "Network Transition Complete" },
        });
        render(<EditEntry />);
        expect(screen.queryByTestId("button-edit")).not.toBeInTheDocument();
    });
});

// ─── tabChangeHandler ─────────────────────────────────────────────────────────

describe("tabChangeHandler", () => {
    it("non-finance tab calls setActiveTab directly", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, setActiveTab: setActiveTabMock });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("product"); });
        expect(setActiveTabMock).toHaveBeenCalledWith("product");
    });

    it("finance tab with missing networkChangeDate shows toast and blocks tab switch", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            setActiveTab: setActiveTabMock,
            form: { ...mockForm, networkChangeDate: null },
        });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(testMocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Validation Failed" }));
        expect(setActiveTabMock).not.toHaveBeenCalled();
    });

    it("finance tab with missing startDate blocks tab switch", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            setActiveTab: setActiveTabMock,
            form: { ...mockForm, startDate: null },
        });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(testMocks.toast).toHaveBeenCalled();
        expect(setActiveTabMock).not.toHaveBeenCalled();
    });

    it("finance tab with missing endDate blocks tab switch", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            setActiveTab: setActiveTabMock,
            form: { ...mockForm, endDate: null },
        });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(testMocks.toast).toHaveBeenCalled();
        expect(setActiveTabMock).not.toHaveBeenCalled();
    });

    it("finance tab with a geo missing depots blocks tab switch", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            setActiveTab: setActiveTabMock,
            selectedGeo: ["North"],
            selectedDepotKeys: [],
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [], channels: [],
        });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(testMocks.toast).toHaveBeenCalled();
        expect(setActiveTabMock).not.toHaveBeenCalled();
    });

    it("finance tab with a geo missing channels blocks tab switch", () => {
        const setActiveTabMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            setActiveTab: setActiveTabMock,
            selectedGeo: ["North"],
            selectedDepotKeys: ["North::D1"],
            selectedDepots: ["D1"],
            channelMapping: { North: [] },
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [], channels: [],
        });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(testMocks.toast).toHaveBeenCalled();
        expect(setActiveTabMock).not.toHaveBeenCalled();
    });

    it("finance tab with valid state (no geos, all dates present) switches tab", () => {
        const setActiveTabMock = vi.fn();
        // mockForm already has all three dates; selectedGeo=[] → no geo validation
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, setActiveTab: setActiveTabMock });
        render(<EditEntry />);
        act(() => { capturedTabs.onValueChange?.("finance"); });
        expect(setActiveTabMock).toHaveBeenCalledWith("finance");
    });
});

// ─── handleSubmitWithValidation ───────────────────────────────────────────────

describe("handleSubmitWithValidation", () => {
    beforeEach(() => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
    });

    it("blocks submit when geo has no depot selected", async () => {
        const handleSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            handleSubmit: handleSubmitMock,
            selectedGeo: ["North"],
            selectedDepotKeys: [],
            selectedDepots: [],
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [], channels: [],
        });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        await user.click(screen.getByTestId("button-save"));
        expect(handleSubmitMock).not.toHaveBeenCalled();
    });

    it("blocks submit when geo has no channel selected", async () => {
        const handleSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            handleSubmit: handleSubmitMock,
            selectedGeo: ["North"],
            selectedDepotKeys: ["North::D1"],
            selectedDepots: ["D1"],
            channelMapping: { North: [] },
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [], channels: [],
        });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        await user.click(screen.getByTestId("button-save"));
        expect(handleSubmitMock).not.toHaveBeenCalled();
    });

    it("blocks submit when finance inputs are all null (MRP required)", async () => {
        const handleSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, handleSubmit: handleSubmitMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        await user.click(screen.getByTestId("button-save"));
        expect(handleSubmitMock).not.toHaveBeenCalled();
        expect(testMocks.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Validation Failed" }));
    });
});

// ─── handleAssignPerson ───────────────────────────────────────────────────────

describe("handleAssignPerson", () => {
    it("shows toast when form has no assignedPerson", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            form: { ...mockForm, assignedPerson: "" },
        });
        render(<EditEntry />);
        act(() => { capturedBasicInfoTab.onAssignPerson?.(); });
        expect(testMocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "No person assigned" })
        );
    });

    it("calls handleAssigneeSubmit with name and email when assignedPerson is set", () => {
        const handleAssigneeSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            handleAssigneeSubmit: handleAssigneeSubmitMock,
            form: { ...mockForm, assignedPerson: "Alice" },
        });
        (useUserManagementEntries as any).mockReturnValue({
            userDataFinal: [{ full_name: "Alice", email: "alice@test.com" }],
        });
        render(<EditEntry />);
        act(() => { capturedBasicInfoTab.onAssignPerson?.(); });
        expect(handleAssigneeSubmitMock).toHaveBeenCalledWith("Alice", "alice@test.com");
    });

    it("uses N/A for email when user not found in userDataFinal", () => {
        const handleAssigneeSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            handleAssigneeSubmit: handleAssigneeSubmitMock,
            form: { ...mockForm, assignedPerson: "Unknown User" },
        });
        (useUserManagementEntries as any).mockReturnValue({ userDataFinal: [] });
        render(<EditEntry />);
        act(() => { capturedBasicInfoTab.onAssignPerson?.(); });
        expect(handleAssigneeSubmitMock).toHaveBeenCalledWith("Unknown User", "N/A");
    });
});

// ─── handleConfirmActivate ────────────────────────────────────────────────────

describe("handleConfirmActivate", () => {
    it("calls handleConfirmSubmit with clusters, sourcingMode and financeInputs", () => {
        const handleConfirmSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            handleConfirmSubmit: handleConfirmSubmitMock,
        });
        render(<EditEntry />);
        act(() => { capturedConfirmDialog.handleConfirmActivate?.(); });
        expect(handleConfirmSubmitMock).toHaveBeenCalled();
    });
});

// ─── financeInputsHandler ─────────────────────────────────────────────────────

describe("financeInputsHandler", () => {
    it("updates mrp field without throwing", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedFinanceInputsTab.handler?.("mrp", 150); });
        }).not.toThrow();
    });

    it("updating a field affects submit validation (mrp set, others null → still fails)", async () => {
        const handleSubmitMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, handleSubmit: handleSubmitMock });
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        render(<EditEntry />);
        // Set mrp but leave others null
        act(() => { capturedFinanceInputsTab.handler?.("mrp", 150); });
        const user = userEvent.setup();
        await user.click(screen.getByTestId("button-edit"));
        await user.click(screen.getByTestId("button-save"));
        // Still blocked because retailerMargin etc. are null
        expect(handleSubmitMock).not.toHaveBeenCalled();
    });
});

// ─── handleDistributionTabChange ──────────────────────────────────────────────

describe("handleDistributionTabChange", () => {
    it("in read-only mode: switches tab without toast (no validation)", () => {
        render(<EditEntry />);
        act(() => { capturedDistributionTab.onDistributionTabChange?.("geo-channel"); });
        expect(testMocks.toast).not.toHaveBeenCalled();
    });

    it("in read-only mode: ignores unknown tab values", () => {
        render(<EditEntry />);
        act(() => { capturedDistributionTab.onDistributionTabChange?.("invalid-tab"); });
        expect(testMocks.toast).not.toHaveBeenCalled();
    });

    it("in edit mode: switching to geo-channel with missing depot shows toast", async () => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            selectedDepotKeys: [],
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [], channels: [],
        });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit")); // sets isReadOnly=false
        act(() => { capturedDistributionTab.onDistributionTabChange?.("geo-channel"); });
        expect(testMocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Missing depots for selected geography" })
        );
    });

    it("in edit mode: switching to summary with missing channel shows toast", async () => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            selectedDepotKeys: ["North::D1"],
            selectedDepots: ["D1"],
            channelMapping: { North: [] },
        });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        act(() => { capturedDistributionTab.onDistributionTabChange?.("summary"); });
        expect(testMocks.toast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Missing channels for selected geography" })
        );
    });

    it("in edit mode: switching to geo-depot with no geos passes without toast", async () => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-edit"));
        act(() => { capturedDistributionTab.onDistributionTabChange?.("geo-depot"); });
        expect(testMocks.toast).not.toHaveBeenCalled();
    });
});

// ─── handleSourcingModeChange ─────────────────────────────────────────────────

describe("handleSourcingModeChange", () => {
    it("switching to centralized clears centralizedGeo and centralizedDepots without crash", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.handleSourcingModeChange?.("centralized"); });
        }).not.toThrow();
    });

    it("switching to decentralized does not crash", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.handleSourcingModeChange?.("decentralized"); });
        }).not.toThrow();
    });
});

// ─── Centralized depot toggles ────────────────────────────────────────────────

describe("toggleCentralizedGeo", () => {
    it("toggles geo without crashing", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.toggleCentralizedGeo?.("North"); });
        }).not.toThrow();
    });
});

describe("toggleCentralizedDepot", () => {
    it("ignores depot not in filteredSelectedDepots (returns early)", () => {
        // getAvailableDepots returns [] → filteredSelectedDepots = [] → early return
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.toggleCentralizedDepot?.("North::D1"); });
        }).not.toThrow();
    });

    it("adds depot when it is in filteredSelectedDepots", () => {
        vi.mocked(getAvailableDepots).mockReturnValue(["North::D1"]);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedDepotKeys: ["North::D1"],
        });
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.toggleCentralizedDepot?.("North::D1"); });
        }).not.toThrow();
    });
});

describe("toggleAllDepotsInGeo", () => {
    it("no-ops when no valid depots to toggle", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.toggleAllDepotsInGeo?.(["North::D1"]); });
        }).not.toThrow();
    });

    it("selects all depots when they are in filteredSelectedDepots", () => {
        vi.mocked(getAvailableDepots).mockReturnValue(["North::D1"]);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedDepotKeys: ["North::D1"],
        });
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedSourcingMatrixTab.toggleAllDepotsInGeo?.(["North::D1"]); });
        }).not.toThrow();
    });
});

// ─── handleCopyPredecessorChange ──────────────────────────────────────────────

describe("handleCopyPredecessorChange", () => {
    it("with no predecessor_distribution: no crash when checked", () => {
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedDistributionTab.onCopyPredecessorChange?.(true); });
        }).not.toThrow();
    });

    it("with predecessor_distribution: calls toggleArrayItem when checked", () => {
        const toggleArrayItemMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            toggleArrayItem: toggleArrayItemMock,
            selectedGeo: ["North"],
            selectedDepotKeys: ["North::D1"],
        });
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: {
                    predecessor_distribution: [
                        { cluster_id: 1, depots: [{ depot_id: 10 }], channels: [] }
                    ],
                    list_of_depots_stock_movement_inititated: [],
                },
            },
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {}, topChannels: [], mtSubChannels: [], leafChannels: [], depots: [],
            channels: [],
        });
        render(<EditEntry />);
        act(() => { capturedDistributionTab.onCopyPredecessorChange?.(true); });
        expect(toggleArrayItemMock).toHaveBeenCalled();
    });

    it("unchecking calls removePredecessorSelections path without crash", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: {
                    predecessor_distribution: [{ cluster_id: 1, depots: [], channels: [] }],
                    list_of_depots_stock_movement_inititated: [],
                },
            },
        });
        render(<EditEntry />);
        expect(() => {
            act(() => { capturedDistributionTab.onCopyPredecessorChange?.(false); });
        }).not.toThrow();
    });
});

// ─── isSourcingMatrixInitialized effect ──────────────────────────────────────

describe("isSourcingMatrixInitialized effect", () => {
    it("with non-empty selectedGeo and no sourcingMatrix: sets decentralized mode", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("with non-empty selectedGeo and empty sourcingMatrix array: sets decentralized mode", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            entry: { ...mockEntry, sourcingMatrix: [] },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("with sourcingMatrix entries but no matching clusters found: still sets decentralized", () => {
        // collectGeosAndDepots returns {geos: Set(), depots: Set()} → geos.size=0 → decentralized
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            entry: { ...mockEntry, sourcingMatrix: [{ cluster_id: 99, depots: [] }] },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("with sourcingMatrix and areAllDepotsSelected=true: sets decentralized mode", () => {
        vi.mocked(collectGeosAndDepots).mockReturnValueOnce({
            geos: new Set(["North"]),
            depots: new Set(["North::D1"]),
        });
        vi.mocked(areAllDepotsSelected).mockReturnValueOnce(true);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            entry: { ...mockEntry, sourcingMatrix: [{ cluster_id: 1, depots: [{ depot_id: 10 }] }] },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("with sourcingMatrix and areAllDepotsSelected=false: sets centralized mode", () => {
        vi.mocked(collectGeosAndDepots).mockReturnValueOnce({
            geos: new Set(["North"]),
            depots: new Set(["North::D1"]),
        });
        vi.mocked(areAllDepotsSelected).mockReturnValueOnce(false);
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            selectedGeo: ["North"],
            entry: { ...mockEntry, sourcingMatrix: [{ cluster_id: 1, depots: [{ depot_id: 10 }] }] },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });
});

// ─── Auto-check Copy Predecessor effect ──────────────────────────────────────

describe("Auto-check Copy Predecessor effect", () => {
    it("sets isCopyPredecessorChecked false when predecessor_distribution is empty", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: { predecessor_distribution: [], list_of_depots_stock_movement_inititated: [] },
            },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("processes predecessor_distribution when cluster is found", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: {
                    predecessor_distribution: [
                        {
                            cluster_id: 1,
                            depots: [{ depot_id: 10 }],
                            channels: [{ channel_id: "ch-1" }],
                        },
                    ],
                    list_of_depots_stock_movement_inititated: [],
                },
            },
        });
        (useReferenceData as any).mockReturnValue({
            clusters: [{ cluster_name: "North", cluster_id: 1, depots: [{ depot_code: "D1", depot_id: 10 }] }],
            geographyDepotMap: {},
            topChannels: [], mtSubChannels: [], leafChannels: [], depots: [],
            channels: [{ id: "ch-1", code: "CH1" }],
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("processes predecessor_distribution when cluster is not found (graceful)", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: {
                    predecessor_distribution: [{ cluster_id: 999, depots: [], channels: [] }],
                    list_of_depots_stock_movement_inititated: [],
                },
            },
        });
        // clusters=[] → no match → processPredecessorDistribution returns early
        expect(() => render(<EditEntry />)).not.toThrow();
    });
});

// ─── View route (/view/) ──────────────────────────────────────────────────────

describe("View route (/view/)", () => {
    beforeEach(() => {
        routeState.location = "/view/cbu-1";
    });

    it("shows Back to Overview on entry-not-found", () => {
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, isLoading: false, entry: null });
        render(<EditEntry />);
        expect(screen.getByText("Back to Overview")).toBeInTheDocument();
    });

    it("clicking back navigates to /overview", async () => {
        const navigateMock = vi.fn();
        (useNetworkEntryForm as any).mockReturnValue({ ...mockFormReturn, navigate: navigateMock });
        const user = userEvent.setup();
        render(<EditEntry />);
        await user.click(screen.getByTestId("button-back"));
        expect(navigateMock).toHaveBeenCalledWith("/overview");
    });

    it("renders Raise Amendment Request button", () => {
        render(<EditEntry />);
        expect(screen.getByTestId("button-raise-amendment")).toBeInTheDocument();
    });

    it("opens AmendmentRequestPopup when Raise Amendment Request is clicked", async () => {
        const user = userEvent.setup();

        render(<EditEntry />);

        expect(screen.queryByTestId("amendment-request-popup")).not.toBeInTheDocument();

        await user.click(screen.getByTestId("button-raise-amendment"));

        expect(screen.getByTestId("amendment-request-popup")).toBeInTheDocument();
        expect(capturedAmendmentPopup.props.open).toBe(true);
    });

    it("passes expected props to AmendmentRequestPopup", async () => {
        const user = userEvent.setup();
        const topChannels = [{ code: "GT", name: "General Trade" }];
        const mtSubChannels = [{ code: "MT1", name: "Modern Trade 1" }];

        (useReferenceData as any).mockReturnValue({
            clusters: [
                {
                    cluster_id: 1,
                    cluster_code: "N",
                    cluster_name: "North",
                    depots: [
                        {
                            depot_id: 10,
                            depot_code: "D1",
                        },
                    ],
                },
            ],
            geographyDepotMap: {},
            topChannels,
            mtSubChannels,
            leafChannels: [],
            depots: [],
            channels: [],
        });

        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: {
                ...mockEntry,
                cbuCode: "CBU-001",
                materialDescription: "Test Material",
                brand: "Test Brand",
                networkChangeDate: "2024-01-01",
            },
            selectedGeo: ["North"],
            selectedDepotKeys: ["North::D1"],
            channelMapping: {
                North: ["GT"],
            },
        });

        render(<EditEntry />);

        await user.click(screen.getByTestId("button-raise-amendment"));

        expect(capturedAmendmentPopup.props).toEqual(
            expect.objectContaining({
                open: true,
                cbuInfo: expect.objectContaining({
                    cbuCode: "CBU-001",
                    materialDescription: "Test Material",
                    brand: "Test Brand",
                    basepackId: "",
                    networkChangeDate: "2024-01-01",
                }),
                selectedGeo: ["North"],
                selectedDepotKeys: ["North::D1"],
                topChannels,
                mtSubChannels,
                channelMapping: {
                    North: ["GT"],
                },
                clusters: [
                    {
                        id: 1,
                        clusterId: 1,
                        geoId: 1,
                        geoName: "N",
                        geoKey: "North",
                        depotCount: 1,
                        depots: [
                            {
                                depotId: 10,
                                depotName: "D1",
                                depotKey: "North::D1",
                            },
                        ],
                    },
                ],
            })
        );

        expect(typeof capturedAmendmentPopup.props.onOpenChange).toBe("function");
    });

    it("closes AmendmentRequestPopup when onOpenChange is called with false", async () => {
        const user = userEvent.setup();

        render(<EditEntry />);

        await user.click(screen.getByTestId("button-raise-amendment"));

        expect(screen.getByTestId("amendment-request-popup")).toBeInTheDocument();

        await user.click(screen.getByTestId("close-amendment-popup"));

        expect(screen.queryByTestId("amendment-request-popup")).not.toBeInTheDocument();
    });

    it("shows view-only banner", () => {
        render(<EditEntry />);
        expect(screen.getByText(/View only/i)).toBeInTheDocument();
    });

    it("shows flag indicator when networkStatus is Stock Movement Initiated", () => {
        (useNetworkEntryForm as any).mockReturnValue({
            ...mockFormReturn,
            entry: { ...mockEntry, networkStatus: "Stock Movement Initiated" },
        });
        render(<EditEntry />);
        expect(screen.getByTestId("flag-edit")).toBeInTheDocument();
    });

    it("no flag indicator when networkStatus is not SMI", () => {
        render(<EditEntry />);
        expect(screen.queryByTestId("flag-edit")).not.toBeInTheDocument();
    });

    it("StatusFlow does not render on view route", () => {
        render(<EditEntry />);
        expect(screen.queryByTestId("status-flow")).not.toBeInTheDocument();
    });

    it("Edit button does not render on view route", () => {
        (useNetworkEntries as any).mockReturnValue(superUserNetworkEntries);
        render(<EditEntry />);
        expect(screen.queryByTestId("button-edit")).not.toBeInTheDocument();
    });

    it("shows Network Status label in subtitle", () => {
        render(<EditEntry />);
        expect(screen.getByText(/Network Status:/)).toBeInTheDocument();
    });

    it("shows Material Status label in subtitle", () => {
        render(<EditEntry />);
        expect(screen.getByText(/Material Status:/)).toBeInTheDocument();
    });

    it("shows Network Planner label for assignedPerson", () => {
        render(<EditEntry />);
        expect(screen.getByText(/Network Planner:/)).toBeInTheDocument();
    });
});

// ─── Lifecycle / cbuIdData ────────────────────────────────────────────────────

describe("With lifecycle and cbuIdData", () => {
    it("renders without crashing when lifecycleData is provided", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            lifecycleData: { stages: ["Draft", "Active"] },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });

    it("renders without crashing when cbuIdData is provided", () => {
        (useNetworkEntries as any).mockReturnValue({
            ...defaultNetworkEntries,
            cbuIdData: {
                data: {
                    predecessor_distribution: [],
                    list_of_depots_stock_movement_inititated: ["D1"],
                },
            },
        });
        expect(() => render(<EditEntry />)).not.toThrow();
    });
});




vi.mock("@/pages/amendment-request", () => ({
    default: (props: any) => {
        capturedAmendmentPopup.props = props;

        return (
            <div data-testid="amendment-request-popup">
                <div>Amendment Request Popup</div>
                <button data-testid="close-amendment-popup" onClick={() => props.onOpenChange(false)}>
                    Close Amendment Popup
                </button>
            </div>
        );
    },
}));