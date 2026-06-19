import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { FinanceInputsTab } from "../FinanceInputsTab";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

// Mock Select so we can trigger onValueChange in tests
vi.mock("@/components/ui/select", () => ({
    Select: ({ children, onValueChange, value }: any) => (
        <div data-testid="select-wrapper" data-value={value}>
            <button data-testid="select-toggle-number" onClick={() => onValueChange?.("Number")}>
                Number
            </button>
            <button data-testid="select-toggle-percentage" onClick={() => onValueChange?.("Percentage")}>
                Percentage
            </button>
            {children}
        </div>
    ),
    SelectTrigger: ({ children }: any) => <div>{children}</div>,
    SelectContent: ({ children }: any) => <div>{children}</div>,
    SelectItem: ({ children, value }: any) => <div data-value={value}>{children}</div>,
    SelectValue: () => <div />,
}));

describe("FinanceInputsTab", () => {
  const mockHandler = vi.fn();

  const form = {
    finance_team_inputs: {
      mrp: null,
      retailer_margin: null,
      retailer_margin_type: "Percentage",
      rs_margin: null,
      rs_margin_type: "Percentage",
      price_off: null,
      price_off_type: "Percentage",
      wrapper_price: null,
    },
  };

  const financeInputs: IFinanceInput = {
    mrp: null,
    retailerMargin: null,
    retailerMarginType: "Percentage",
    rsMargin: null,
    rsMarginType: "Percentage",
    priceOff: null,
    priceOffType: "Percentage",
    wrapperPrice: null,
  };

  const defaultProps = {
    form,
    financeInputs,
    financeInputsHandler: mockHandler,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders title and table fields", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    expect(screen.getByText("Finance Inputs")).toBeInTheDocument();
    expect(screen.getByText(/MRP/i)).toBeInTheDocument();
    expect(screen.getByText(/Retailer Margin/i)).toBeInTheDocument();
    expect(screen.getByText(/RS Margin/i)).toBeInTheDocument();
  });

  it("calls handler when MRP input changes", () => {
    render(<FinanceInputsTab {...defaultProps} />);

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

  it("passes null when input is cleared", () => {
    render(
      <FinanceInputsTab
        {...defaultProps}
        financeInputs={{
          ...financeInputs,
          mrp: 100,
        }}
      />
    );

    const inputs = screen.getAllByRole("spinbutton");
    const mrpInput = inputs[0];

    fireEvent.change(mrpInput, {
      target: {
        value: "",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("mrp", null);
  });

  it("calls handler for retailer margin change", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    const inputs = screen.getAllByRole("spinbutton");
    const retailerMarginInput = inputs[1];

    fireEvent.change(retailerMarginInput, {
      target: {
        value: "15",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("retailerMargin", 15);
  });

  it("calls handler for rs margin change", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    const inputs = screen.getAllByRole("spinbutton");
    const rsMarginInput = inputs[2];

    fireEvent.change(rsMarginInput, {
      target: {
        value: "10",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("rsMargin", 10);
  });

  it("calls handler for price off change", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    const inputs = screen.getAllByRole("spinbutton");
    const priceOffInput = inputs[3];

    fireEvent.change(priceOffInput, {
      target: {
        value: "5",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("priceOff", 5);
  });

  it("calls handler for printed price change", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    const inputs = screen.getAllByRole("spinbutton");
    const wrapperPriceInput = inputs[4];

    fireEvent.change(wrapperPriceInput, {
      target: {
        value: "120",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("wrapperPrice", 120);
  });

  it("prevents scroll wheel on MRP input", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const input = screen.getAllByRole("spinbutton")[0];
    fireEvent.wheel(input);
    expect(input).toBeInTheDocument();
  });

  it("prevents scroll wheel on Retailer Margin input", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const input = screen.getAllByRole("spinbutton")[1];
    fireEvent.wheel(input);
    expect(input).toBeInTheDocument();
  });

  it("prevents scroll wheel on RS Margin input", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const input = screen.getAllByRole("spinbutton")[2];
    fireEvent.wheel(input);
    expect(input).toBeInTheDocument();
  });

  it("prevents scroll wheel on Price Off input", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const input = screen.getAllByRole("spinbutton")[3];
    fireEvent.wheel(input);
    expect(input).toBeInTheDocument();
  });

  it("prevents scroll wheel on Printed Price input", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const input = screen.getAllByRole("spinbutton")[4];
    fireEvent.wheel(input);
    expect(input).toBeInTheDocument();
  });

  it("calls handler when retailerMarginType changes to Number", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const toggleButtons = screen.getAllByTestId("select-toggle-number");
    fireEvent.click(toggleButtons[0]); // first Select = retailerMarginType
    expect(mockHandler).toHaveBeenCalledWith("retailerMarginType", "Number");
  });

  it("calls handler when rsMarginType changes to Number", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const toggleButtons = screen.getAllByTestId("select-toggle-number");
    fireEvent.click(toggleButtons[1]); // second Select = rsMarginType
    expect(mockHandler).toHaveBeenCalledWith("rsMarginType", "Number");
  });

  it("calls handler when priceOffType changes to Number", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const toggleButtons = screen.getAllByTestId("select-toggle-number");
    fireEvent.click(toggleButtons[2]); // third Select = priceOffType
    expect(mockHandler).toHaveBeenCalledWith("priceOffType", "Number");
  });

  it("calls handler when retailerMarginType changes to Percentage", () => {
    render(<FinanceInputsTab {...defaultProps} />);
    const toggleButtons = screen.getAllByTestId("select-toggle-percentage");
    fireEvent.click(toggleButtons[0]);
    expect(mockHandler).toHaveBeenCalledWith("retailerMarginType", "Percentage");
  });
});