import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MultiSelect } from "../multi-select";

// ── Radix mocks ────────────────────────────────────────────────────────────────

vi.mock("@radix-ui/react-popover", () => ({
  Root: ({ children }: any) => <>{children}</>,
  Trigger: ({ children }: any) => <>{children}</>,
  Portal: ({ children }: any) => <>{children}</>,
  Content: ({ children, ...props }: any) => <div {...props}>{children}</div>,
}));

vi.mock("@radix-ui/react-checkbox", () => ({
  Root: ({ checked, onCheckedChange, disabled, children, ...rest }: any) => (
    <>
      <input
        type="checkbox"
        checked={Boolean(checked)}
        disabled={disabled}
        onChange={(event) => {
          if (!disabled) {
            onCheckedChange?.(event.target.checked);
          }
        }}
        {...rest}
      />
      {children}
    </>
  ),
  Indicator: ({ children }: any) => <>{children}</>,
}));

// ── Helpers ───────────────────────────────────────────────────────────────────

const OPTIONS_WITH_ALL = [
  { label: "All", value: "all" },
  { label: "Alpha", value: "alpha" },
  { label: "Beta", value: "beta" },
  { label: "Gamma", value: "gamma" },
];

const BASIC_OPTIONS = [
  { label: "Alpha", value: "alpha" },
  { label: "Beta", value: "beta" },
  { label: "Gamma", value: "gamma" },
];

const DISABLED_OPTIONS = [
  { label: "Alpha", value: "alpha" },
  { label: "Beta", value: "beta", disabled: true },
];

const renderMultiSelect = (
  props: Partial<React.ComponentProps<typeof MultiSelect>> = {}
) => {
  return render(
    <MultiSelect
      name="fruit"
      options={BASIC_OPTIONS}
      value={[]}
      onChange={vi.fn()}
      onValueChange={vi.fn()}
      {...props}
    />
  );
};

// ── Tests ──────────────────────────────────────────────────────────────────────

describe("MultiSelect", () => {
  const onChangeMock = vi.fn();
  const onValueChangeMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ────────────────────────────────────────────────────────────────

  it("renders trigger button", () => {
    renderMultiSelect();

    expect(screen.getByRole("button", { name: /select/i })).toBeInTheDocument();
  });

  it("renders label when provided", () => {
    renderMultiSelect({
      label: "My Label",
    });

    expect(screen.getByText("My Label")).toBeInTheDocument();
  });

    it("connects label htmlFor with trigger id", () => {
        renderMultiSelect({
            name: "countries",
            label: "Countries",
        });

        const label = screen.getByText("Countries");
        const trigger = document.getElementById("multi-select-countries");

        expect(label).toHaveAttribute("for", "multi-select-countries");
        expect(trigger).toBeInTheDocument();
        expect(trigger).toHaveAttribute("id", "multi-select-countries");
    });

  it("shows default placeholder when nothing is selected", () => {
    renderMultiSelect();

    expect(screen.getByText("Select")).toBeInTheDocument();
  });

  it("shows custom placeholder when provided", () => {
    renderMultiSelect({
      placeholder: "Pick one",
    });

    expect(screen.getByText("Pick one")).toBeInTheDocument();
  });

  it("shows single selected label when one item is selected", () => {
    renderMultiSelect({
      value: ["alpha"],
    });

    expect(screen.getAllByText("Alpha").length).toBeGreaterThanOrEqual(1);
  });

  it("shows comma-joined labels when selected count is within maxDisplayCount", () => {
    renderMultiSelect({
      value: ["alpha", "beta"],
      maxDisplayCount: 2,
    });

    expect(screen.getByText("Alpha, Beta")).toBeInTheDocument();
  });

  it("shows selected count when selected count exceeds maxDisplayCount", () => {
    renderMultiSelect({
      value: ["alpha", "beta", "gamma"],
      maxDisplayCount: 1,
    });

    expect(screen.getByText("3 selected")).toBeInTheDocument();
  });

  it("renders options list", () => {
    renderMultiSelect();

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("Gamma")).toBeInTheDocument();
  });

  it("renders No options available when options array is empty", () => {
    renderMultiSelect({
      options: [],
    });

    expect(screen.getByText("No options available")).toBeInTheDocument();
  });

  it("applies custom className to wrapper", () => {
    const { container } = renderMultiSelect({
      className: "custom-wrapper",
    });

    expect(container.firstChild).toHaveClass("custom-wrapper");
  });

  it("applies custom triggerClassName to trigger button", () => {
    renderMultiSelect({
      triggerClassName: "custom-trigger",
    });

    expect(screen.getByRole("button", { name: /select/i })).toHaveClass(
      "custom-trigger"
    );
  });

  it("applies custom contentClassName to popover content", () => {
    const { container } = renderMultiSelect({
      contentClassName: "custom-content",
    });

    expect(container.querySelector(".custom-content")).toBeInTheDocument();
  });

  it("applies custom width class to trigger and content", () => {
    const { container } = renderMultiSelect({
      width: "w-[400px]",
    });

    expect(screen.getByRole("button", { name: /select/i })).toHaveClass(
      "w-[400px]"
    );
    expect(container.querySelector(".w-\\[400px\\]")).toBeInTheDocument();
  });

  // ── Search ───────────────────────────────────────────────────────────────────

  it("does not render search input when isSearchable is false", () => {
    renderMultiSelect();

    expect(screen.queryByPlaceholderText("Search...")).not.toBeInTheDocument();
  });

  it("renders search input when isSearchable is true", () => {
    renderMultiSelect({
      isSearchable: true,
    });

    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
  });

  it("filters options by label when searching", () => {
    renderMultiSelect({
      isSearchable: true,
    });

    fireEvent.change(screen.getByPlaceholderText("Search..."), {
      target: { value: "alp" },
    });

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
    expect(screen.queryByText("Gamma")).not.toBeInTheDocument();
  });

  it("filters options by value when searching", () => {
    renderMultiSelect({
      isSearchable: true,
    });

    fireEvent.change(screen.getByPlaceholderText("Search..."), {
      target: { value: "gam" },
    });

    expect(screen.getByText("Gamma")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("search is case-insensitive", () => {
    renderMultiSelect({
      isSearchable: true,
    });

    fireEvent.change(screen.getByPlaceholderText("Search..."), {
      target: { value: "ALPHA" },
    });

    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(screen.queryByText("Beta")).not.toBeInTheDocument();
  });

  it("shows No options available when search has no matches", () => {
    renderMultiSelect({
      isSearchable: true,
    });

    fireEvent.change(screen.getByPlaceholderText("Search..."), {
      target: { value: "zzz" },
    });

    expect(screen.getByText("No options available")).toBeInTheDocument();
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
  });

  // ── onChange / onValueChange ────────────────────────────────────────────────

  it("calls onValueChange and onChange when adding a value", () => {
    renderMultiSelect({
      name: "fruit",
      onChange: onChangeMock,
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha"]);
    expect(onChangeMock).toHaveBeenCalledWith({
      target: {
        name: "fruit",
        value: ["alpha"],
      },
    });
  });

  it("removes value when selected option is clicked again", () => {
    renderMultiSelect({
      value: ["alpha", "beta"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["beta"]);
  });

  it("works with only onValueChange provided", () => {
    renderMultiSelect({
      value: [],
      onChange: undefined,
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /gamma/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["gamma"]);
  });

  it("works with only onChange provided", () => {
    renderMultiSelect({
      name: "test",
      value: [],
      onChange: onChangeMock,
      onValueChange: undefined,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));

    expect(onChangeMock).toHaveBeenCalledWith({
      target: {
        name: "test",
        value: ["alpha"],
      },
    });
  });

  it("does not throw when no change handlers are provided", () => {
    renderMultiSelect({
      onChange: undefined,
      onValueChange: undefined,
    });

    expect(() => {
      fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));
    }).not.toThrow();
  });

  // ── Manual All option behavior ──────────────────────────────────────────────

  it("treats empty value as All selected when manual All option exists", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: [],
    });

    const checkboxes = screen.getAllByRole("checkbox");

    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
    expect(checkboxes[2]).toBeChecked();
    expect(checkboxes[3]).toBeChecked();
  });

  it("displays All when empty value is used with manual All option", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: [],
    });

    expect(screen.getAllByText("All").length).toBeGreaterThanOrEqual(1);
  });

  it("selecting manual All clears selected values", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: ["alpha", "beta"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /all/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith([]);
  });

  it("unchecking manual All emits empty array", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: [],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /all/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith([]);
  });

  it("selecting a specific option while manual All is selected removes only that option", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: [],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha", "gamma"]);
  });

  it("manual All becomes checked when all non-All values are selected", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: ["alpha", "beta", "gamma"],
    });

    expect(screen.getByRole("checkbox", { name: /all/i })).toBeChecked();
  });

  it("manual All converts all manually selected values to empty array when the last option is selected", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      value: ["alpha", "beta"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /gamma/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith([]);
  });

  // ── Auto All option behavior ────────────────────────────────────────────────

  it("does not add All option when isAllCheck is false", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: false,
    });

    expect(screen.queryByRole("checkbox", { name: /all/i })).not.toBeInTheDocument();
  });

  it("automatically adds All option when isAllCheck is true and no All option exists", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
    });

    expect(screen.getByRole("checkbox", { name: /all/i })).toBeInTheDocument();
  });

  it("does not duplicate All option when isAllCheck is true and All already exists", () => {
    renderMultiSelect({
      options: OPTIONS_WITH_ALL,
      isAllCheck: true,
    });

    expect(screen.getAllByText("All")).toHaveLength(2);
  });

  it("auto All is unchecked by default when value is empty", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: [],
    });

    expect(screen.getByRole("checkbox", { name: /all/i })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /alpha/i })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /beta/i })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /gamma/i })).not.toBeChecked();
  });

  it("checking auto All emits all non-All option values", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: [],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /all/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha", "beta", "gamma"]);
  });

  it("unchecking auto All emits empty array", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: ["alpha", "beta", "gamma"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /all/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith([]);
  });

  it("auto All checkbox is checked when all non-All values are selected", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: ["alpha", "beta", "gamma"],
    });

    expect(screen.getByRole("checkbox", { name: /all/i })).toBeChecked();
  });

  it("auto All displays All when all non-All values are selected", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: ["alpha", "beta", "gamma"],
    });

    expect(screen.getAllByText("All").length).toBeGreaterThanOrEqual(1);
  });

  it("selecting one option while auto All is selected removes only that option", () => {
    renderMultiSelect({
      options: BASIC_OPTIONS,
      isAllCheck: true,
      value: ["alpha", "beta", "gamma"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha", "gamma"]);
  });

  it("auto All gets checked after selecting every option manually", () => {
    const TestWrapper = () => {
      const [value, setValue] = React.useState<string[]>([]);

      return (
        <MultiSelect
          name="fruit"
          options={BASIC_OPTIONS}
          value={value}
          isAllCheck
          onValueChange={setValue}
        />
      );
    };

    render(<TestWrapper />);

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));
    fireEvent.click(screen.getByRole("checkbox", { name: /gamma/i }));

    expect(screen.getByRole("checkbox", { name: /all/i })).toBeChecked();
  });

  it("auto All includes disabled option values when selecting All", () => {
    renderMultiSelect({
      options: DISABLED_OPTIONS,
      isAllCheck: true,
      value: [],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /all/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha", "beta"]);
  });

  // ── Disabled states ─────────────────────────────────────────────────────────

  it("disables trigger button when disabled prop is true", () => {
    renderMultiSelect({
      disabled: true,
    });

    expect(screen.getByRole("button", { name: /select/i })).toBeDisabled();
  });

  it("marks disabled option checkbox as disabled", () => {
    renderMultiSelect({
      options: DISABLED_OPTIONS,
    });

    expect(screen.getByRole("checkbox", { name: /beta/i })).toBeDisabled();
  });

  it("does not call onValueChange when disabled option is clicked", () => {
    renderMultiSelect({
      options: DISABLED_OPTIONS,
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));

    expect(onValueChangeMock).not.toHaveBeenCalled();
  });

  it("allows enabled option to be selected when another option is disabled", () => {
    renderMultiSelect({
      options: DISABLED_OPTIONS,
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith(["alpha"]);
  });

  // ── Clear button ────────────────────────────────────────────────────────────

  it("renders Clear button when clearable is true and items are selected", () => {
    renderMultiSelect({
      value: ["alpha"],
      clearable: true,
    });

    expect(screen.getByRole("button", { name: /clear/i })).toBeInTheDocument();
  });

  it("does not render Clear button when no items are selected", () => {
    renderMultiSelect({
      value: [],
    });

    expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
  });

  it("does not render Clear button when clearable is false", () => {
    renderMultiSelect({
      value: ["alpha"],
      clearable: false,
    });

    expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
  });

  it("calls onValueChange with empty array when Clear is clicked", () => {
    renderMultiSelect({
      value: ["alpha", "beta"],
      onValueChange: onValueChangeMock,
    });

    fireEvent.click(screen.getByRole("button", { name: /clear/i }));

    expect(onValueChangeMock).toHaveBeenCalledWith([]);
  });

  it("calls onChange with empty array when Clear is clicked", () => {
    renderMultiSelect({
      name: "fruit",
      value: ["alpha"],
      onChange: onChangeMock,
    });

    fireEvent.click(screen.getByRole("button", { name: /clear/i }));

    expect(onChangeMock).toHaveBeenCalledWith({
      target: {
        name: "fruit",
        value: [],
      },
    });
  });

  // ── Hidden inputs ───────────────────────────────────────────────────────────

  it("renders hidden inputs for selected values", () => {
    const { container } = renderMultiSelect({
      name: "fruit",
      value: ["alpha", "beta"],
    });

    const hiddenInputs = container.querySelectorAll('input[type="hidden"]');

    expect(hiddenInputs).toHaveLength(2);
    expect(hiddenInputs[0]).toHaveAttribute("name", "fruit");
    expect(hiddenInputs[0]).toHaveAttribute("value", "alpha");
    expect(hiddenInputs[1]).toHaveAttribute("name", "fruit");
    expect(hiddenInputs[1]).toHaveAttribute("value", "beta");
  });

  it("does not render hidden inputs when no values are selected", () => {
    const { container } = renderMultiSelect({
      value: [],
    });

    expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
  });

  // ── Checked states ──────────────────────────────────────────────────────────

  it("marks selected option checkbox as checked", () => {
    renderMultiSelect({
      value: ["alpha"],
    });

    expect(screen.getByRole("checkbox", { name: /alpha/i })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /beta/i })).not.toBeChecked();
  });

  it("keeps unchecked options unchecked", () => {
    renderMultiSelect({
      value: ["beta"],
    });

    expect(screen.getByRole("checkbox", { name: /alpha/i })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /beta/i })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /gamma/i })).not.toBeChecked();
  });

  // ── Controlled behavior ─────────────────────────────────────────────────────

  it("updates displayed value through controlled parent state", () => {
    const TestWrapper = () => {
      const [value, setValue] = React.useState<string[]>([]);

      return (
        <MultiSelect
          name="fruit"
          options={BASIC_OPTIONS}
          value={value}
          onValueChange={setValue}
        />
      );
    };

    render(<TestWrapper />);

    expect(screen.getByText("Select")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));

    expect(screen.getAllByText("Alpha").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("checkbox", { name: /alpha/i })).toBeChecked();
  });
});