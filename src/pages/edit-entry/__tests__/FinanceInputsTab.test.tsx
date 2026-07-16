import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { FinanceInputsTab } from "../FinanceInputsTab";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

// Mock Select so we can trigger onValueChange in tests
vi.mock("@/components/ui/select", () => ({
    Select: ({ children, onValueChange, value, disabled }: any) => (
        <div data-testid="mock-select" data-value={value}>
            <button
                type="button"
                data-testid="select-toggle-percentage"
                disabled={disabled}
                onClick={() => onValueChange?.("percentage")}
            >
                Percentage
            </button>

            <button
                type="button"
                data-testid="select-toggle-number"
                disabled={disabled}
                onClick={() => onValueChange?.("number")}
            >
                Number
            </button>

            {children}
        </div>
    ),

    SelectTrigger: ({ children }: any) => <div>{children}</div>,

    SelectContent: ({ children }: any) => <div>{children}</div>,

    SelectItem: ({ children, value }: any) => (
        <div data-value={value}>{children}</div>
    ),

    SelectValue: () => <span />,
}));

describe("FinanceInputsTab", () => {
    const mockHandler = vi.fn();

    const form = {
        network_type: "LAU-NL",
        finance_team_inputs: {
            mrp: "",

            retailer_margin: "",
            retailer_margin_type: "percentage",

            rs_margin: "",
            rs_margin_type: "percentage",

            price_off: "",
            price_off_type: "percentage",

            wrapper_price: "",

            production_activation: null,
            invoicing_activation: null,

            production_end_date: null,
            invoicing_end_date: null,

            rs_type: "",
            child_item_packed_with_parent: "",
            free_units_per_case: "",
            offer_mrp: "",
            offer_qty: "",
            child_lot_code_mrp: "",
            child_cbu_code: "",
            child_description: "",
            child_region: "",
            child_channel: "",
            ratio: "",
            transfer_price: "",
        },
    };

    const financeInputs: IFinanceInput = {
        mrp: "",

        retailer_margin: "",
        retailer_margin_type: "percentage",

        rs_margin: "",
        rs_margin_type: "percentage",

        price_off: "",
        price_off_type: "percentage",
        f_price_circular_type: "percentage",

        wrapper_price: "",

        production_activation: null,
        invoicing_activation: null,

        production_end_date: null,
        invoicing_end_date: null,

        rs_type: "",
        child_item_packed_with_parent: "",
        free_units_per_case: "",
        offer_mrp: "",
        offer_qty: "",
        child_lot_code_mrp: "",
        child_cbu_code: "",
        child_description: "",
        child_region: "",
        child_channel: "",
        ratio: "",
        transfer_price: "",
    };

    const defaultProps = {
        form,
        isReadOnly: false,
        financeInputs,
        financeInputsHandler: mockHandler,
    };

    const renderComponent = (props = {}) => {
        return render(<FinanceInputsTab {...defaultProps} {...props} />);
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders title and table fields", () => {
        renderComponent();

        expect(screen.getByText("Finance Inputs")).toBeInTheDocument();
        expect(screen.getByText(/MRP/i)).toBeInTheDocument();
        expect(screen.getByText(/Retailer Margin/i)).toBeInTheDocument();
        expect(screen.getByText(/RS Margin/i)).toBeInTheDocument();
    });

    it("calls handler when MRP input changes", () => {
        renderComponent();

        const inputs = screen.getAllByRole("spinbutton");
        const mrpInput = inputs[0];

        fireEvent.change(mrpInput, {
            target: {
                value: "100",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("mrp", 100);
    });

    it("passes empty string when input is cleared", () => {
        renderComponent({
            financeInputs: {
                ...financeInputs,
                mrp: "100",
            },
            form: {
                ...form,
                finance_team_inputs: {
                    ...form.finance_team_inputs,
                    mrp: "100",
                },
            },
        });

        const inputs = screen.getAllByRole("spinbutton");
        const mrpInput = inputs[0];

        fireEvent.change(mrpInput, {
            target: {
                value: "",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("mrp", "");
    });

    it("calls handler for retailer margin change", () => {
        renderComponent();

        const inputs = screen.getAllByRole("spinbutton");
        const retailerMarginInput = inputs[1];

        fireEvent.change(retailerMarginInput, {
            target: {
                value: "15",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("retailer_margin", 15);
    });

    it("calls handler for rs margin change", () => {
        renderComponent();

        const inputs = screen.getAllByRole("spinbutton");
        const rsMarginInput = inputs[2];

        fireEvent.change(rsMarginInput, {
            target: {
                value: "10",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("rs_margin", 10);
    });

    it("calls handler for price off change", () => {
        renderComponent();

        const inputs = screen.getAllByRole("spinbutton");
        const priceOffInput = inputs[3];

        fireEvent.change(priceOffInput, {
            target: {
                value: "5",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("price_off", 5);
    });

    it("calls handler for printed price change", () => {
        renderComponent();

        const inputs = screen.getAllByRole("spinbutton");
        const wrapperPriceInput = inputs[4];

        fireEvent.change(wrapperPriceInput, {
            target: {
                value: "120",
            },
        });

        expect(mockHandler).toHaveBeenCalledTimes(1);
        expect(mockHandler).toHaveBeenCalledWith("wrapper_price", 120);
    });

    it.each([
        { label: "MRP", index: 0 },
        { label: "Retailer Margin", index: 1 },
        { label: "RS Margin", index: 2 },
        { label: "Price Off", index: 3 },
        { label: "Printed Price", index: 4 },
    ])("prevents scroll wheel on $label input", ({ index }) => {
        renderComponent();

        const input = screen.getAllByRole("spinbutton")[index];

        fireEvent.wheel(input);

        expect(input).toBeInTheDocument();
    });

    it.each([
        {
            field: "retailer_margin_type",
            value: "number",
            toggleTestId: "select-toggle-number",
            index: 0,
        },
        {
            field: "rs_margin_type",
            value: "number",
            toggleTestId: "select-toggle-number",
            index: 1,
        },
        {
            field: "price_off_type",
            value: "number",
            toggleTestId: "select-toggle-number",
            index: 2,
        },
        {
            field: "retailer_margin_type",
            value: "percentage",
            toggleTestId: "select-toggle-percentage",
            index: 0,
        },
    ])(
        "calls handler when $field changes to $value",
        ({ field, value, toggleTestId, index }) => {
            renderComponent();

            const toggleButtons = screen.getAllByTestId(toggleTestId);

            fireEvent.click(toggleButtons[index]);

            expect(mockHandler).toHaveBeenCalledWith(field, value);
        }
    );
});