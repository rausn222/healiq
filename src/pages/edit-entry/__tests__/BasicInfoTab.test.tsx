import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { BasicInfoTab } from "../BasicInfoTab";

/* ======================
   MOCKS
====================== */

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardHeader: ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, disabled, "data-testid": testId, type }: any) => (
        <button
            onClick={onClick}
            disabled={disabled}
            data-testid={testId}
            type={type}
        >
            {children}
        </button>
    ),
}));

vi.mock("@/components/ui/input", () => ({
    Input: ({ value, onChange, disabled, "data-testid": testId, type, min, max, placeholder }: any) => (
        <input
            value={value}
            onChange={onChange}
            disabled={disabled}
            data-testid={testId}
            type={type}
            min={min}
            max={max}
            placeholder={placeholder}
        />
    ),
}));

vi.mock("@/helpers/edit-entry/edit-entry-helper", () => ({
    ReadOnlyField: ({ label, value, testId }: any) => (
        <div>
            <label>{label}</label>
            <input data-testid={testId} value={value ?? ""} readOnly />
        </div>
    ),
    FormField: ({ label, hint, children }: any) => (
        <div>
            <label>{label}</label>
            {hint && <p data-testid={`hint-${label.replace(/\s+/g, "-").toLowerCase()}`}>{hint}</p>}
            {children}
        </div>
    ),
}));

vi.mock("@/components/people-picker", () => ({
    PeoplePicker: ({ value, onChange, testId, disabled, businessGroup }: any) => (
        <input
            data-testid={testId}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            data-business-group={businessGroup}
        />
    ),
}));

vi.mock("@/lib/constants", () => ({
    NETWORK_CHANGE_DATE_HINT: "Set the date when the network change takes effect.",
}));

/* ======================
   FIXTURES
====================== */

const mockFormatDateDisplay = vi.fn((date: string) => `formatted(${date})`);
const mockAddDays = vi.fn((date: string, days: number) => `${date}+${days}`);
const mockUpdateField = vi.fn();
const mockOnAssignPerson = vi.fn();
const mockSetActiveTab = vi.fn();
const mockSetPrevTabBasic = vi.fn();

const baseForm = {
    cbuCode: "CBU001",
    materialDescription: "Material One",
    annexureNumber: "ANN-001",
    typeOfNetwork: "NEW-001",
    copyCbu: "COPY001",
    cbuCreatedDate: "2024-01-15",
    networkChangeDate: "2024-06-01",
    startDate: "2024-05-01",
    endDate: "2024-05-31",
    productionStart: "2024-06-15",
    assignedPerson: "Alice",
    networkStatus: "Draft",
    bg: "B&W",
};

const baseEntry = {
    networkStatus: "Draft",
};

function renderTab(overrides: {
    form?: Partial<typeof baseForm>;
    entry?: any;
    isReadOnly?: boolean;
    computedYear?: number | null | undefined;
    isAssignedPersonChanged?: boolean;
} = {}) {
    const computedYearValue = "computedYear" in overrides ? overrides.computedYear : 2024;
    return render(
        <BasicInfoTab
            form={{ ...baseForm, ...overrides.form }}
            entry={overrides.entry ?? baseEntry}
            isReadOnly={overrides.isReadOnly ?? false}
            updateField={mockUpdateField}
            computedYear={computedYearValue as number | null}
            isAssignedPersonChanged={overrides.isAssignedPersonChanged ?? false}
            onAssignPerson={mockOnAssignPerson}
            setActiveTab={mockSetActiveTab}
            formatDateDisplay={mockFormatDateDisplay}
            addDays={mockAddDays}
            setPrevTabBasic={mockSetPrevTabBasic}
        />
    );
}

/* ======================
   TESTS
====================== */

describe("BasicInfoTab", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    /* ── Rendering structure ────────────────────────────────────── */

    it("renders two cards", () => {
        renderTab();
        expect(screen.getAllByTestId("card")).toHaveLength(2);
    });

    it("renders heading", () => {
        renderTab();
        expect(screen.getByText("Identification")).toBeInTheDocument();
        expect(screen.getByText("Dates & Timeline")).toBeInTheDocument();
    });

    /* ── Identification card — ReadOnlyFields ───────────────────── */

    it("renders CBU Code field with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-cbu-code")).toHaveValue("CBU001");
    });

    it("renders Material Description field", () => {
        renderTab();
        expect(screen.getByTestId("input-material-description")).toHaveValue("Material One");
    });

    it("renders Annexure Number field", () => {
        renderTab();
        expect(screen.getByTestId("input-annexure-number")).toHaveValue("ANN-001");
    });

    it("renders Type of Network field", () => {
        renderTab();
        expect(screen.getByTestId("input-type-of-network")).toHaveValue("NEW-001");
    });

    it("renders Copy from Existing CBU field", () => {
        renderTab();
        expect(screen.getByTestId("input-copy-cbu")).toHaveValue("COPY001");
    });

    /* ── See Pricing Matrix button ──────────────────────────────── */

    it("renders 'See Pricing Matrix' button", () => {
        renderTab();
        expect(screen.getByText("See Pricing Matrix")).toBeInTheDocument();
        fireEvent.click(screen.getByText("See Pricing Matrix"));
        expect(mockSetPrevTabBasic).toHaveBeenCalledWith(true);
        expect(mockSetActiveTab).toHaveBeenCalledWith("price");
    });

    it("calls both setPrevTabBasic and setActiveTab in a single click", () => {
        renderTab();
        fireEvent.click(screen.getByText("See Pricing Matrix"));
        expect(mockSetPrevTabBasic).toHaveBeenCalledTimes(1);
        expect(mockSetActiveTab).toHaveBeenCalledTimes(1);
    });

    /* ── Dates & Timeline — ReadOnlyFields ──────────────────────── */

    it("renders CBU Created Date using formatDateDisplay", () => {
        renderTab();
        expect(mockFormatDateDisplay).toHaveBeenCalledWith("2024-01-15");
        expect(screen.getByTestId("input-cbu-created-date")).toHaveValue("formatted(2024-01-15)");
    });

    it("renders Year field with computedYear as string", () => {
        renderTab({ computedYear: 2025 });
        expect(screen.getByTestId("input-year")).toHaveValue("2025");
    });

    it("renders Year field as empty when computedYear is null", () => {
        renderTab({ computedYear: null });
        expect(screen.getByTestId("input-year")).toHaveValue("");
    });

    it("renders Year field as empty when computedYear is undefined", () => {
        renderTab({ computedYear: undefined as any });
        expect(screen.getByTestId("input-year")).toHaveValue("");
    });

    it("renders Year field with zero as '0'", () => {
        renderTab({ computedYear: 0 });
        expect(screen.getByTestId("input-year")).toHaveValue("0");
    });

    it("renders Network Status field", () => {
        renderTab();
        expect(screen.getByTestId("input-network-status")).toHaveValue("Draft");
    });

    /* ── PeoplePicker ───────────────────────────────────────────── */

    it("renders PeoplePicker with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-assigned-person")).toHaveValue("Alice");
    });

    it("renders PeoplePicker with businessGroup from form.bg", () => {
        renderTab();
        expect(screen.getByTestId("input-assigned-person")).toHaveAttribute(
            "data-business-group",
            "B&W"
        );
    });

    it.each([
        {
            desc: "PeoplePicker enabled when isReadOnly=false and networkStatus=Draft",
            testId: "input-assigned-person",
            props: { isReadOnly: false, entry: { networkStatus: "Draft" } },
            expectDisabled: false,
        },
        {
            desc: "PeoplePicker disabled when isReadOnly=true",
            testId: "input-assigned-person",
            props: { isReadOnly: true, entry: { networkStatus: "Draft" } },
            expectDisabled: true,
        },
        {
            desc: "PeoplePicker disabled when networkStatus is not Draft",
            testId: "input-assigned-person",
            props: { isReadOnly: false, entry: { networkStatus: "Production Started" } },
            expectDisabled: true,
        },
        {
            desc: "PeoplePicker disabled when isReadOnly=true AND networkStatus is not Draft",
            testId: "input-assigned-person",
            props: { isReadOnly: true, entry: { networkStatus: "FTR Approved" } },
            expectDisabled: true,
        },
        {
            desc: "Assign Person button enabled when isReadOnly=false",
            testId: "button-assign-person",
            props: { isReadOnly: false, isAssignedPersonChanged: true },
            expectDisabled: false,
        },
        {
            desc: "Assign Person button disabled when isReadOnly=true",
            testId: "button-assign-person",
            props: { isReadOnly: true, isAssignedPersonChanged: true },
            expectDisabled: true,
        },
    ])("disabled state — $desc", ({ testId, props, expectDisabled }) => {
        renderTab(props);
        const el = screen.getByTestId(testId);
        expectDisabled ? expect(el).toBeDisabled() : expect(el).not.toBeDisabled();
    });

    it("calls updateField with 'assignedPerson' when PeoplePicker value changes", () => {
        renderTab({ entry: { networkStatus: "Draft" } });
        fireEvent.change(screen.getByTestId("input-assigned-person"), {
            target: { value: "Bob" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("assignedPerson", "Bob");
    });

    /* ── Assign Person button ───────────────────────────────────── */

    it("does not render Assign Person button when isAssignedPersonChanged=false", () => {
        renderTab({ isAssignedPersonChanged: false });
        expect(screen.queryByTestId("button-assign-person")).not.toBeInTheDocument();
    });

    it("renders Assign Person button when isAssignedPersonChanged=true", () => {
        renderTab({ isAssignedPersonChanged: true });
        expect(screen.getByTestId("button-assign-person")).toBeInTheDocument();
    });

    it("calls onAssignPerson when Assign Person button is clicked", () => {
        renderTab({ isAssignedPersonChanged: true });
        fireEvent.click(screen.getByTestId("button-assign-person"));
        expect(mockOnAssignPerson).toHaveBeenCalledTimes(1);
    });

    /* ── Network Change Date input ──────────────────────────────── */

    it("renders Network Change Date input with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-network-change-date")).toHaveValue("2024-06-01");
    });

    it("renders Network Change Date with empty value when form.networkChangeDate is null", () => {
        renderTab({ form: { networkChangeDate: null as any } });
        expect(screen.getByTestId("input-network-change-date")).toHaveValue("");
    });

    it("calls updateField with null when Network Change Date is cleared", () => {
        renderTab();
        fireEvent.change(screen.getByTestId("input-network-change-date"), {
            target: { value: "" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("networkChangeDate", null);
    });

    it("calls updateField with date string when Network Change Date is set", () => {
        renderTab();
        fireEvent.change(screen.getByTestId("input-network-change-date"), {
            target: { value: "2024-07-01" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("networkChangeDate", "2024-07-01");
    });

    it.each([
        {
            desc: "enabled when isReadOnly=false and status is not Stock Movement Initiated",
            props: { isReadOnly: false, entry: { networkStatus: "Draft" } },
            expectDisabled: false,
        },
        {
            desc: "disabled when isReadOnly=true",
            props: { isReadOnly: true },
            expectDisabled: true,
        },
        {
            desc: "disabled when networkStatus is Stock Movement Initiated",
            props: { isReadOnly: false, entry: { networkStatus: "Stock Movement Initiated" } },
            expectDisabled: true,
        },
    ])("Network Change Date — $desc", ({ props, expectDisabled }) => {
        renderTab(props);
        const input = screen.getByTestId("input-network-change-date");
        expectDisabled ? expect(input).toBeDisabled() : expect(input).not.toBeDisabled();
    });

    it("renders NETWORK_CHANGE_DATE_HINT for Network Change Date field", () => {
        renderTab();
        expect(
            screen.getByText("Set the date when the network change takes effect.")
        ).toBeInTheDocument();
        expect(screen.getByTestId("input-start-date")).toHaveValue("2024-05-01");
    });

    it("renders Pricing Start Date with empty string when form.startDate is falsy", () => {
        renderTab({ form: { startDate: "" } });
        expect(screen.getByTestId("input-start-date")).toHaveValue("");
    });

    it("calls updateField when Pricing Start Date changes", () => {
        renderTab();
        fireEvent.change(screen.getByTestId("input-start-date"), {
            target: { value: "2024-05-10" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("startDate", "2024-05-10");
    });

    it.each([
        {
            desc: "Pricing Start Date disabled when isReadOnly=true",
            testId: "input-start-date",
            props: { isReadOnly: true },
        },
        {
            desc: "Pricing Start Date disabled when networkStatus is Stock Movement Initiated",
            testId: "input-start-date",
            props: { isReadOnly: false, entry: { networkStatus: "Stock Movement Initiated" } },
        },
        {
            desc: "Pricing End Date disabled when isReadOnly=true",
            testId: "input-end-date",
            props: { isReadOnly: true },
        },
        {
            desc: "Pricing End Date disabled when networkStatus is Stock Movement Initiated",
            testId: "input-end-date",
            props: { isReadOnly: false, entry: { networkStatus: "Stock Movement Initiated" } },
        },
    ])("date input disabled state — $desc", ({ testId, props }) => {
        renderTab(props);
        expect(screen.getByTestId(testId)).toBeDisabled();
    });

    it("renders startDateHint when form.networkChangeDate is set", () => {
        renderTab();
        expect(mockFormatDateDisplay).toHaveBeenCalledWith("2024-06-01");
        expect(
            screen.getByText("Must be on or before (formatted(2024-06-01))")
        ).toBeInTheDocument();
    });

    it("does not render startDateHint when form.networkChangeDate is absent", () => {
        renderTab({ form: { networkChangeDate: "" as any } });
        expect(screen.queryByText(/Must be on or before/)).not.toBeInTheDocument();
    });

    it("Pricing Start Date has max set to networkChangeDate", () => {
        renderTab();
        expect(screen.getByTestId("input-start-date")).toHaveAttribute("max", "2024-06-01");
    });

    it("Pricing Start Date has no max when networkChangeDate is absent", () => {
        renderTab({ form: { networkChangeDate: "" as any } });
        expect(screen.getByTestId("input-start-date")).not.toHaveAttribute("max");
    });

    /* ── Pricing End Date input ─────────────────────────────────── */

    it("renders Pricing End Date input with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-end-date")).toHaveValue("2024-05-31");
    });

    it("renders Pricing End Date with empty string when form.endDate is falsy", () => {
        renderTab({ form: { endDate: "" } });
        expect(screen.getByTestId("input-end-date")).toHaveValue("");
    });

    it("calls updateField when Pricing End Date changes", () => {
        renderTab();
        fireEvent.change(screen.getByTestId("input-end-date"), {
            target: { value: "2024-06-10" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("endDate", "2024-06-10");
    });

    it("renders endDateHint when form.startDate is set", () => {
        renderTab();
        expect(
            screen.getByText("Must be on or after (formatted(2024-05-01))")
        ).toBeInTheDocument();
    });

    it("does not render endDateHint when form.startDate is absent", () => {
        renderTab({ form: { startDate: "", endDate: "" } });
        expect(screen.queryByText(/Must be on or after \(formatted/)).not.toBeInTheDocument();
    });

    it("Pricing End Date has min set to form.startDate", () => {
        renderTab();
        expect(screen.getByTestId("input-end-date")).toHaveAttribute("min", "2024-05-01");
    });

    it("Pricing End Date has no min when startDate is absent", () => {
        renderTab({ form: { startDate: "" } });
        expect(screen.getByTestId("input-end-date")).not.toHaveAttribute("min");
    });

    /* ── Production Start Date input ────────────────────────────── */

    it("renders Production Start Date input with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-production-start-date")).toHaveValue("2024-06-15");
    });

    it("renders Production Start Date with empty string when form.productionStart is falsy", () => {
        renderTab({ form: { productionStart: "" } });
        expect(screen.getByTestId("input-production-start-date")).toHaveValue("");
    });

    it("calls updateField when Production Start Date changes", () => {
        renderTab();
        fireEvent.change(screen.getByTestId("input-production-start-date"), {
            target: { value: "2024-07-01" },
        });
        expect(mockUpdateField).toHaveBeenCalledWith("productionStart", "2024-07-01");
    });

    it("Production Start Date is disabled when isReadOnly=true", () => {
        renderTab({ isReadOnly: true });
        expect(screen.getByTestId("input-production-start-date")).toBeDisabled();
    });

    it("Production Start Date is disabled when networkStatus is 'Stock Movement Initiated'", () => {
        renderTab({
            isReadOnly: false,
            entry: { networkStatus: "Stock Movement Initiated" },
        });
        expect(screen.getByTestId("input-production-start-date")).toBeDisabled();
    });

    it("renders productionStartDateHint when form.endDate is set", () => {
        renderTab();
        expect(
            screen.getByText("Must be on or after (formatted(2024-05-31))")
        ).toBeInTheDocument();
    });

    it("does not render productionStartDateHint when form.endDate is absent", () => {
        renderTab({ form: { endDate: "", startDate: "" } });
        const hints = screen.queryAllByText(/Must be on or after/);
        expect(hints).toHaveLength(0);
    });

    it("Production Start Date has min set to form.endDate", () => {
        renderTab();
        expect(screen.getByTestId("input-production-start-date")).toHaveAttribute(
            "min",
            "2024-05-31"
        );
    });

    it("Production Start Date has no min when endDate is absent", () => {
        renderTab({ form: { endDate: "" } });
        expect(screen.getByTestId("input-production-start-date")).not.toHaveAttribute("min");
    });

    /* ── All inputs enabled when isReadOnly=false and status=Draft ─ */

    it("all date inputs are enabled when isReadOnly=false and entry.networkStatus=Draft", () => {
        renderTab({ isReadOnly: false, entry: { networkStatus: "Draft" } });
        expect(screen.getByTestId("input-network-change-date")).not.toBeDisabled();
        expect(screen.getByTestId("input-start-date")).not.toBeDisabled();
        expect(screen.getByTestId("input-end-date")).not.toBeDisabled();
        expect(screen.getByTestId("input-production-start-date")).not.toBeDisabled();
    });

    /* ── All date inputs disabled when Stock Movement Initiated ───── */

    it("all date inputs are disabled when networkStatus is 'Stock Movement Initiated'", () => {
        renderTab({
            isReadOnly: false,
            entry: { networkStatus: "Stock Movement Initiated" },
        });
        expect(screen.getByTestId("input-network-change-date")).toBeDisabled();
        expect(screen.getByTestId("input-start-date")).toBeDisabled();
        expect(screen.getByTestId("input-end-date")).toBeDisabled();
        expect(screen.getByTestId("input-production-start-date")).toBeDisabled();
    });

    /* ── toNullableString edge cases ────────────────────────────── */

    it("renders Year as '0' string when computedYear is 0", () => {
        renderTab({ computedYear: 0 });
        expect(screen.getByTestId("input-year")).toHaveValue("0");
    });

    /* ── formatDateDisplay called for all date-based hints ──────── */

    it.each([
        { desc: "networkChangeDate hint", date: "2024-06-01" },
        { desc: "startDate hint", date: "2024-05-01" },
        { desc: "endDate hint", date: "2024-05-31" },
    ])("calls formatDateDisplay for $desc", ({ date }) => {
        renderTab();
        expect(mockFormatDateDisplay).toHaveBeenCalledWith(date);
    });

    /* ── All labels render ──────────────────────────────────────── */

    it("renders all expected field labels", () => {
        renderTab();
        const labels = [
            "CBU Code / Material ID",
            "Material Description",
            "Annexure Number",
            "Type of Network / Annexure",
            "Copy from Existing CBU",
            "CBU Created Date",
            "Year (auto-calculated)",
            "Network Status (calculated)",
            "Assigned Person",
            "Network Change Date",
            "Pricing Start Date",
            "Pricing End Date",
            "Production Start Date",
        ];
        labels.forEach((label) => {
            expect(screen.getByText(label)).toBeInTheDocument();
        });
    });
});
