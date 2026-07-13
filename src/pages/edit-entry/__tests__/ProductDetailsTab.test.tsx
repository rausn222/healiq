import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { ProductDetailsTab } from "../ProductDetailsTab";

/* ======================
   MOCKS
====================== */

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardHeader: ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/helpers/edit-entry/edit-entry-helper", () => ({
    ReadOnlyField: ({ label, value, testId }: any) => (
        <div>
            <label>{label}</label>
            <input data-testid={testId} value={value ?? ""} readOnly />
        </div>
    ),
}));

/* Select mock — calls onValueChange when an item is clicked */
const cloneWithValueChange = (element: any, onValueChange: any) => {
    if (!React.isValidElement(element)) {
        return element;
    }

    const children = element.props?.children;
    const clonedChildren = typeof children === "function"
        ? children(onValueChange)
        : React.Children.map(children, (child: any) => cloneWithValueChange(child, onValueChange));

    return React.cloneElement(element as React.ReactElement<any>, { _onValueChange: onValueChange }, clonedChildren);
};

vi.mock("@/components/ui/select", () => ({
    Select: ({ children, value, onValueChange }: any) => (
        <div data-testid="select-root" data-value={value}>
            {typeof children === "function"
                ? children(onValueChange)
                : React.Children.map(children, (child: any) => cloneWithValueChange(child, onValueChange))}
        </div>
    ),
    SelectTrigger: ({ children, id, "data-testid": testId, _onValueChange }: any) => (
        <button id={id} data-testid={testId}>{children}</button>
    ),
    SelectValue: ({ placeholder }: any) => <span>{placeholder}</span>,
    SelectContent: ({ children, _onValueChange }: any) => (
        <div data-testid="select-content">
            {React.Children.map(children, (child: any) => cloneWithValueChange(child, _onValueChange))}
        </div>
    ),
    SelectItem: ({ children, value, _onValueChange }: any) => (
        <option
            data-testid={`select-item-${value}`}
            value={value}
            onClick={() => _onValueChange?.(value)}
            onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    _onValueChange?.(value);
                }
            }}
        >
            {children}
        </option>
    ),
}));

vi.mock("@/components/ui/tooltip", () => ({
    TooltipProvider: ({ children }: any) => <div>{children}</div>,
    Tooltip: ({ children }: any) => <div data-testid="tooltip-root">{children}</div>,
    TooltipTrigger: ({ children, asChild }: any) => (
        <div data-testid="tooltip-trigger">{children}</div>
    ),
    TooltipContent: ({ children, side }: any) => (
        <div data-testid="tooltip-content" data-side={side}>{children}</div>
    ),
}));

vi.mock("@/lib/constants", () => ({
    PREDECESSOR_TOOLTIP_MESSAGE: "Predecessor code cannot be changed here.",
}));

import React from "react";

/* ======================
   FIXTURES
====================== */

const baseForm = {
    basepack: "BP001",
    basepackDescription: "Basepack Desc",
    bg: "BG01",
    bgDescription: "Business Group One",
    profitCentre: "PC100",
    salesCategory: "SC01",
    salesCategoryDescription: "Sales Cat Desc",
    smallC: "SC",
    brandName: "BrandX",
    brand: "RawBrand",
    format: "500ml",
    predecessorCode: "PRED001",
    successorCode: "SUCC001",
    headerCode: "HEAD001",
    csdIndexNo: "CSD123",
    typeOfNetwork: "NEW-001",
};

const baseEntry = {
    network_type_code: "NEW-001",
    list_predecessors: [],
};

const mockUpdateField = vi.fn();

function renderTab(overrides: {
    form?: Partial<typeof baseForm>;
    entry?: any;
    isReadOnly?: boolean;
    savePredecessorButton?: React.ReactNode;
} = {}) {
    return render(
        <ProductDetailsTab
            form={{ ...baseForm, ...overrides.form }}
            entry={overrides.entry ?? baseEntry}
            isReadOnly={overrides.isReadOnly ?? false}
            updateField={mockUpdateField}
            savePredecessorButton={overrides.savePredecessorButton}
        />
    );
}

/* ======================
   TESTS
====================== */

describe("ProductDetailsTab", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    /* ── Rendering structure ────────────────────────────────────── */

    it("renders two cards", () => {
        renderTab();
        expect(screen.getAllByTestId("card")).toHaveLength(2);
    });

    it("renders Product Classification heading", () => {
        renderTab();
        expect(screen.getByText("Product Classification")).toBeInTheDocument();
    });

    it("renders Brand & References heading", () => {
        renderTab();
        expect(screen.getByText("Brand & References")).toBeInTheDocument();
    });

    /* ── Product Classification fields ─────────────────────────── */

    it("renders Basepack field with correct value", () => {
        renderTab();
        expect(screen.getByTestId("input-basepack")).toHaveValue("BP001");
    });

    it("renders Basepack Description field", () => {
        renderTab();
        expect(screen.getByTestId("input-basepack-description")).toHaveValue("Basepack Desc");
    });

    it("renders BG field using bgDescription when available", () => {
        renderTab();
        expect(screen.getByTestId("input-bg")).toHaveValue("Business Group One");
    });

    it("renders BG field using bg fallback when bgDescription is absent", () => {
        renderTab({ form: { bgDescription: undefined } });
        expect(screen.getByTestId("input-bg")).toHaveValue("BG01");
    });

    it("renders Profit Centre field", () => {
        renderTab();
        expect(screen.getByTestId("input-profit-centre")).toHaveValue("PC100");
    });

    it("renders Sales Category using salesCategoryDescription when available", () => {
        renderTab();
        expect(screen.getByTestId("input-sales-category")).toHaveValue("Sales Cat Desc");
    });

    it("renders Sales Category using salesCategory fallback when description absent", () => {
        renderTab({ form: { salesCategoryDescription: undefined } });
        expect(screen.getByTestId("input-sales-category")).toHaveValue("SC01");
    });

    it("renders Small C field", () => {
        renderTab();
        expect(screen.getByTestId("input-small-c")).toHaveValue("SC");
    });

    /* ── Brand & References fields ──────────────────────────────── */

    it("renders Brand field using brandName when available", () => {
        renderTab();
        expect(screen.getByTestId("input-brand")).toHaveValue("BrandX");
    });

    it("renders Brand field using brand fallback when brandName is absent", () => {
        renderTab({ form: { brandName: undefined } });
        expect(screen.getByTestId("input-brand")).toHaveValue("RawBrand");
    });

    it("renders Format field", () => {
        renderTab();
        expect(screen.getByTestId("input-format")).toHaveValue("500ml");
    });

    it("renders Successor Code field", () => {
        renderTab();
        expect(screen.getByTestId("input-successor-code")).toHaveValue("SUCC001");
    });

    it("renders Header Code field", () => {
        renderTab();
        expect(screen.getByTestId("input-header-code")).toHaveValue("HEAD001");
    });

    it("renders CSD Index No. field", () => {
        renderTab();
        expect(screen.getByTestId("input-csd-index")).toHaveValue("CSD123");
    });

    /* ── Predecessor Code — read-only mode (isReadOnly=true) ────── */

    it("renders plain ReadOnlyField for predecessor when isReadOnly=true (non-relaunch)", () => {
        renderTab({ isReadOnly: true });
        expect(screen.getByTestId("input-predecessor-code")).toBeInTheDocument();
        expect(screen.queryByTestId("select-predecessor-code")).not.toBeInTheDocument();
        expect(screen.queryByTestId("tooltip-root")).not.toBeInTheDocument();
    });

    it("renders predecessor ReadOnlyField with correct value when isReadOnly=true", () => {
        renderTab({ isReadOnly: true });
        expect(screen.getByTestId("input-predecessor-code")).toHaveValue("PRED001");
    });

    it("renders plain ReadOnlyField for predecessor when isReadOnly=true AND relaunch CBU", () => {
        renderTab({
            isReadOnly: true,
            form: { typeOfNetwork: "REL-001" },
            entry: { ...baseEntry, network_type_code: "REL-001" },
        });
        // isReadOnly=true always falls through to plain ReadOnlyField for relaunch
        expect(screen.getByTestId("input-predecessor-code")).toBeInTheDocument();
        expect(screen.queryByTestId("select-predecessor-code")).not.toBeInTheDocument();
    });

    /* ── Predecessor Code — edit mode, NOT relaunch (tooltip) ───── */

    it("renders tooltip wrapper for predecessor when isReadOnly=false and not a relaunch CBU", () => {
        renderTab({ isReadOnly: false });
        expect(screen.getByTestId("tooltip-root")).toBeInTheDocument();
    });

    it("renders TooltipContent with correct PREDECESSOR_TOOLTIP_MESSAGE", () => {
        renderTab({ isReadOnly: false });
        expect(screen.getByTestId("tooltip-content")).toHaveTextContent(
            "Predecessor code cannot be changed here."
        );
    });

    it("tooltip content has side='bottom'", () => {
        renderTab({ isReadOnly: false });
        expect(screen.getByTestId("tooltip-content")).toHaveAttribute("data-side", "bottom");
    });

    it("renders ReadOnlyField inside tooltip trigger for predecessor", () => {
        renderTab({ isReadOnly: false });
        expect(screen.getByTestId("input-predecessor-code")).toBeInTheDocument();
    });

    it("does not render Select when isReadOnly=false and NOT relaunch CBU", () => {
        renderTab({ isReadOnly: false });
        expect(screen.queryByTestId("select-predecessor-code")).not.toBeInTheDocument();
    });

    /* ── Predecessor Code — edit mode, IS relaunch (Select) ─────── */

    it("renders Select for predecessor when isReadOnly=false and typeOfNetwork starts with REL-", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-RELAUNCH" },
        });
        expect(screen.getByTestId("select-predecessor-code")).toBeInTheDocument();
    });

    it("renders Select for predecessor when entry.network_type_code starts with REL-", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: undefined },
            entry: { ...baseEntry, network_type_code: "REL-XYZ" },
        });
        expect(screen.getByTestId("select-predecessor-code")).toBeInTheDocument();
    });

    it("renders Predecessor Code label for the select", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001" },
        });
        expect(screen.getByText("Predecessor Code")).toBeInTheDocument();
    });

    it("select trigger has correct id", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001" },
        });
        expect(document.getElementById("predecessor-code-select")).toBeInTheDocument();
    });

    it("renders savePredecessorButton alongside Select when provided", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001" },
            savePredecessorButton: <button data-testid="save-predecessor-btn">Save</button>,
        });
        expect(screen.getByTestId("save-predecessor-btn")).toBeInTheDocument();
    });

    it("does not crash when savePredecessorButton is not provided", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001" },
        });
        expect(screen.getByTestId("select-predecessor-code")).toBeInTheDocument();
    });

    /* ── Predecessor options — fallback when no list_predecessors ── */

    it("renders fallback option from predecessorCode when no list_predecessors", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "PRED001" },
            entry: { ...baseEntry, list_predecessors: [] },
        });
        expect(screen.getByTestId("select-item-PRED001")).toBeInTheDocument();
    });

    it("renders no options when predecessorCode is empty and no list_predecessors", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: { ...baseEntry, list_predecessors: [] },
        });
        // No select items should be present
        expect(screen.queryByRole("option")).not.toBeInTheDocument();
    });

    /* ── Predecessor options — from list_predecessors ────────────── */

    it("renders options from list_predecessors when available", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [
                    { code: "P001", material_description: "Product One" },
                    { code: "P002", material_description: "Product Two" },
                ],
            },
        });
        expect(screen.getByTestId("select-item-P001")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-P002")).toBeInTheDocument();
    });

    it("renders option label as 'code: material_description'", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [{ code: "P001", material_description: "My Product" }],
            },
        });
        expect(screen.getByTestId("select-item-P001")).toHaveTextContent("P001: My Product");
    });

    it("filters predecessor options by code when searching", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [
                    { code: "P001", material_description: "Product One" },
                    { code: "P002", material_description: "Product Two" },
                ],
            },
        });

        fireEvent.change(screen.getByTestId("input-predecessor-search"), {
            target: { value: "P002" },
        });

        expect(screen.getByTestId("select-item-P002")).toBeInTheDocument();
        expect(screen.queryByTestId("select-item-P001")).not.toBeInTheDocument();
    });

    it("keeps focus on the search input while typing", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [{ code: "P001", material_description: "Product One" }],
            },
        });

        const input = screen.getByTestId("input-predecessor-search");
        input.focus();

        fireEvent.change(input, {
            target: { value: "P001" },
        });

        expect(document.activeElement).toBe(input);
    });

    it("trims label when material_description is empty", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [{ code: "P003", material_description: "" }],
            },
        });
        expect(screen.getByTestId("select-item-P003")).toHaveTextContent("P003:");
    });

    /* ── Predecessor options — merging current value with list ───── */

    it("merges current predecessorCode with list_predecessors (deduplicated by code)", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "P001" },
            entry: {
                ...baseEntry,
                list_predecessors: [
                    { code: "P001", material_description: "Product One" },
                    { code: "P002", material_description: "Product Two" },
                ],
            },
        });
        // P001 appears once (deduplicated), P002 also present
        const p001Items = screen.getAllByTestId("select-item-P001");
        expect(p001Items).toHaveLength(1);
        expect(screen.getByTestId("select-item-P002")).toBeInTheDocument();
    });

    it("includes predecessorCode as extra option when not already in list_predecessors", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "EXTRA" },
            entry: {
                ...baseEntry,
                list_predecessors: [{ code: "P001", material_description: "Product One" }],
            },
        });
        expect(screen.getByTestId("select-item-EXTRA")).toBeInTheDocument();
        expect(screen.getByTestId("select-item-P001")).toBeInTheDocument();
    });

    /* ── handlePredecessorChange ────────────────────────────────── */

    it("calls updateField with predecessorCode and copyCbu when a Select item is chosen", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "" },
            entry: {
                ...baseEntry,
                list_predecessors: [{ code: "P001", material_description: "Product One" }],
            },
        });
        fireEvent.click(screen.getByTestId("select-item-P001"));

        expect(mockUpdateField).toHaveBeenCalledWith("predecessorCode", "P001");
        expect(mockUpdateField).toHaveBeenCalledWith("copyCbu", "P001");
        expect(mockUpdateField).toHaveBeenCalledTimes(2);
    });

    it("calls updateField with correct value when fallback option is selected", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "PRED001" },
            entry: { ...baseEntry, list_predecessors: [] },
        });
        fireEvent.click(screen.getByTestId("select-item-PRED001"));

        expect(mockUpdateField).toHaveBeenCalledWith("predecessorCode", "PRED001");
        expect(mockUpdateField).toHaveBeenCalledWith("copyCbu", "PRED001");
    });

    /* ── list_predecessors undefined / null edge cases ──────────── */

    it("handles entry.list_predecessors being undefined gracefully", () => {
        renderTab({
            isReadOnly: false,
            form: { typeOfNetwork: "REL-001", predecessorCode: "PRED001" },
            entry: { network_type_code: "REL-001" }, // no list_predecessors key
        });
        // Falls back to fallback list from predecessorCode
        expect(screen.getByTestId("select-item-PRED001")).toBeInTheDocument();
    });

    it("handles entry being null gracefully (non-relaunch path)", () => {
        render(
            <ProductDetailsTab
                form={baseForm}
                entry={null}
                isReadOnly={false}
                updateField={mockUpdateField}
            />
        );
        // Neither relaunch nor null crash — tooltip path renders
        expect(screen.getByTestId("tooltip-root")).toBeInTheDocument();
    });

    /* ── No tooltip when isReadOnly=true ────────────────────────── */

    it("does not render tooltip when isReadOnly=true", () => {
        renderTab({ isReadOnly: true });
        expect(screen.queryByTestId("tooltip-root")).not.toBeInTheDocument();
    });

    /* ── All fields present simultaneously ──────────────────────── */

    it("renders all 12 ReadOnlyField inputs in a full non-relaunch read-only render", () => {
        renderTab({ isReadOnly: true });
        const testIds = [
            "input-basepack",
            "input-basepack-description",
            "input-bg",
            "input-profit-centre",
            "input-sales-category",
            "input-small-c",
            "input-brand",
            "input-format",
            "input-predecessor-code",
            "input-successor-code",
            "input-header-code",
            "input-csd-index",
        ];
        testIds.forEach((id) => {
            expect(screen.getByTestId(id)).toBeInTheDocument();
        });
    });
});
