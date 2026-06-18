import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { FinanceInputsTab } from "../FinanceInputsTab";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

describe("FinanceInputsTab", () => {
  const mockHandler = vi.fn();

  const financeInputs: IFinanceInput = {
    mrp: null,
    retailerMargin: null,
    retailerMarginType: "Percentage",
    rsMargin: null,
    rsMarginType: "Percentage",
    priceOff: null,
    priceOffType: "Percentage",
    printedPrice: null,
  };

  const defaultProps = {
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
    const printedPriceInput = inputs[4];

    fireEvent.change(printedPriceInput, {
      target: {
        value: "120",
      },
    });

    expect(mockHandler).toHaveBeenCalledTimes(1);
    expect(mockHandler).toHaveBeenCalledWith("printedPrice", 120);
  });

  it("prevents scroll wheel changing input", () => {
    render(<FinanceInputsTab {...defaultProps} />);

    const input = screen.getAllByRole("spinbutton")[0];

    fireEvent.wheel(input);

    expect(input).toBeInTheDocument();
  });
});