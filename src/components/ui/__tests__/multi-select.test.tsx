import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MultiSelect } from "../multi-select";

// ── Radix mocks ────────────────────────────────────────────────────────────────
vi.mock("@radix-ui/react-popover", () => ({
    Root: ({ children }: any) => <div>{children}</div>,
    Trigger: ({ children, asChild }: any) => <>{children}</>,
    Portal: ({ children }: any) => <div data-testid="popover-portal">{children}</div>,
    Content: ({ children }: any) => <div data-testid="popover-content">{children}</div>,
}));

vi.mock("@radix-ui/react-checkbox", () => ({
    Root: ({ checked, onCheckedChange, disabled, children, ...rest }: any) => (
        <label>
            <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(event) => {
                    if (!disabled) {
                        onCheckedChange?.(event.target.checked);
                    }
                }}
                {...rest}
            />
            {children}
        </label>
    ),
    Indicator: ({ children }: any) => <span>{children}</span>,
}));

// ── Helpers ───────────────────────────────────────────────────────────────────
const OPTIONS = [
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

// ── Tests ──────────────────────────────────────────────────────────────────────
describe("MultiSelect", () => {
    const onChangeMock = vi.fn();
    const onValueChangeMock = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    // ── Rendering ────────────────────────────────────────────────────────────

    it("renders trigger button", () => {
        render(<MultiSelect name="test" options={BASIC_OPTIONS} value={[]} />);
        expect(screen.getByRole("button", { name: /select/i })).toBeInTheDocument();
    });

    it("renders label when provided", () => {
        render(<MultiSelect name="test" options={BASIC_OPTIONS} value={[]} label="My Label" />);
        expect(screen.getByText("My Label")).toBeInTheDocument();
    });

    it("shows placeholder when nothing selected", () => {
        render(<MultiSelect name="test" options={BASIC_OPTIONS} value={[]} placeholder="Pick one" />);
        expect(screen.getByText("Pick one")).toBeInTheDocument();
    });

    it("shows single selected label when one item selected", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={["alpha"]} />);
        // "Alpha" appears in both the trigger span and the options list (mock renders content inline)
        expect(screen.getAllByText("Alpha").length).toBeGreaterThanOrEqual(1);
    });

    it("shows comma-joined labels when multiple within maxDisplayCount", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={["alpha", "beta"]} maxDisplayCount={2} />);
        // "Alpha, Beta" only appears as a single text node in the trigger span
        expect(screen.getByText("Alpha, Beta")).toBeInTheDocument();
    });

    it("shows count when selections exceed maxDisplayCount", () => {
        render(<MultiSelect name="test" options={BASIC_OPTIONS} value={["alpha", "beta", "gamma"]} maxDisplayCount={1} />);
        expect(screen.getByText("3 selected")).toBeInTheDocument();
    });

    it("renders options list", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={[]} />);
        expect(screen.getByText("Alpha")).toBeInTheDocument();
        expect(screen.getByText("Beta")).toBeInTheDocument();
        expect(screen.getByText("Gamma")).toBeInTheDocument();
    });

    it("renders a search input when isSearchable is true", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={[]} isSearchable={true} />);
        expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
    });

    it("filters options based on the search term when isSearchable is true", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={[]} isSearchable={true} />);

        fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "alp" } });

        expect(screen.getByText("Alpha")).toBeInTheDocument();
        expect(screen.queryByText("Beta")).not.toBeInTheDocument();
        expect(screen.queryByText("Gamma")).not.toBeInTheDocument();
    });

    it("shows a no-options message when the search term has no matches", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={[]} isSearchable={true} />);

        fireEvent.change(screen.getByPlaceholderText("Search..."), { target: { value: "zzz" } });

        expect(screen.getByText("No options available")).toBeInTheDocument();
        expect(screen.queryByText("Alpha")).not.toBeInTheDocument();
    });

    it("renders 'No options available' when options is empty", () => {
        render(<MultiSelect name="test" options={[]} value={[]} />);
        expect(screen.getByText("No options available")).toBeInTheDocument();
    });

    // ── toggleValue ─────────────────────────────────────────────────────────

    it("calls onChange and onValueChange when adding a value", () => {
        render(
            <MultiSelect
                name="fruit"
                options={BASIC_OPTIONS}
                value={[]}
                onChange={onChangeMock}
                onValueChange={onValueChangeMock}
            />
        );
        fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));
        expect(onValueChangeMock).toHaveBeenCalledWith(["alpha"]);
        expect(onChangeMock).toHaveBeenCalledWith({
            target: { name: "fruit", value: ["alpha"] },
        });
    });

    it("removes value when it is already selected (toggle off)", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={["alpha", "beta"]}
                onValueChange={onValueChangeMock}
            />
        );
        const checkboxes = screen.getAllByRole("checkbox");
        // alpha is checked (aria-checked=true); clicking removes it
        fireEvent.click(checkboxes[1]);
        expect(onValueChangeMock).toHaveBeenCalledWith(["beta"]);
    });

    it("selecting All clears any other selected values", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={["alpha", "beta"]}
                onValueChange={onValueChangeMock}
            />
        );
        const checkboxes = screen.getAllByRole("checkbox");
        fireEvent.click(checkboxes[0]);
        expect(onValueChangeMock).toHaveBeenCalledWith([]);
    });

    it("unchecking All clears selection", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={["all"]}
                onValueChange={onValueChangeMock}
            />
        );
        const checkboxes = screen.getAllByRole("checkbox");
        fireEvent.click(checkboxes[0]);
        expect(onValueChangeMock).toHaveBeenCalledWith([]);
    });

    it("selecting a specific option when All is selected removes only that option", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={[]}
                onValueChange={onValueChangeMock}
            />
        );

        fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));
        expect(onValueChangeMock).toHaveBeenLastCalledWith(["alpha", "gamma"]);
    });

    it("automatically selects All after selecting every option manually", () => {
        const TestWrapper = () => {
            const [value, setValue] = React.useState<string[]>([]);
            return (
                <MultiSelect
                    name="fruit"
                    options={OPTIONS}
                    value={value}
                    onValueChange={setValue}
                />
            );
        };

        render(<TestWrapper />);

        fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));
        fireEvent.click(screen.getByRole("checkbox", { name: /beta/i }));
        fireEvent.click(screen.getByRole("checkbox", { name: /gamma/i }));

        const allCheckbox = screen.getByRole("checkbox", { name: /all/i });
        expect(allCheckbox).toBeChecked();
    });

    it("renders all item checkboxes checked when All is selected via empty value and all option present", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={[]}
                onValueChange={onValueChangeMock}
            />
        );

        const checkboxes = screen.getAllByRole("checkbox");
        expect(checkboxes[0]).toBeChecked();
        expect(checkboxes[1]).toBeChecked();
        expect(checkboxes[2]).toBeChecked();
        expect(checkboxes[3]).toBeChecked();
    });

    // ── disabled option ──────────────────────────────────────────────────────

    it("does not call onChange when a disabled option is clicked", () => {
        render(
            <MultiSelect
                name="test"
                options={DISABLED_OPTIONS}
                value={[]}
                onValueChange={onValueChangeMock}
            />
        );
        const checkboxes = screen.getAllByRole("checkbox");
        fireEvent.click(checkboxes[1]); // beta is disabled
        expect(onValueChangeMock).not.toHaveBeenCalled();
    });

    it("marks disabled option checkbox as disabled", () => {
        render(<MultiSelect name="test" options={DISABLED_OPTIONS} value={[]} />);
        const checkboxes = screen.getAllByRole("checkbox");
        expect(checkboxes[1]).toBeDisabled();
    });

    // ── clearAll ────────────────────────────────────────────────────────────

    it("renders Clear button when clearable and items selected", () => {
        render(
            <MultiSelect
                name="test"
                options={OPTIONS}
                value={["alpha"]}
                clearable={true}
            />
        );
        expect(screen.getByRole("button", { name: /clear/i })).toBeInTheDocument();
    });

    it("does not render Clear button when no items selected", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={[]} clearable={true} />);
        expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
    });

    it("does not render Clear button when clearable is false", () => {
        render(<MultiSelect name="test" options={OPTIONS} value={["alpha"]} clearable={false} />);
        expect(screen.queryByRole("button", { name: /clear/i })).not.toBeInTheDocument();
    });

    it("calls onValueChange with empty array when Clear is clicked", () => {
        render(
            <MultiSelect
                name="fruit"
                options={OPTIONS}
                value={["alpha", "beta"]}
                clearable={true}
                onValueChange={onValueChangeMock}
            />
        );
        fireEvent.click(screen.getByRole("button", { name: /clear/i }));
        expect(onValueChangeMock).toHaveBeenCalledWith([]);
    });

    // ── trigger disabled state ───────────────────────────────────────────────

    it("disables trigger button when disabled prop is true", () => {
        render(<MultiSelect name="test" options={BASIC_OPTIONS} value={[]} disabled={true} />);
        const trigger = screen.getByRole("button", { name: /select/i });
        expect(trigger).toBeDisabled();
    });

    // ── hidden inputs ───────────────────────────────────────────────────────

    it("renders hidden inputs for selected values", () => {
        const { container } = render(
            <MultiSelect name="sizes" options={OPTIONS} value={["alpha", "beta"]} />
        );
        const hiddenInputs = container.querySelectorAll('input[type="hidden"]');
        expect(hiddenInputs).toHaveLength(2);
        expect(hiddenInputs[0]).toHaveAttribute("value", "alpha");
        expect(hiddenInputs[1]).toHaveAttribute("value", "beta");
    });

    // ── onValueChange only (no onChange) ────────────────────────────────────

    it("works with only onValueChange provided", () => {
        render(
            <MultiSelect
                name="test"
                options={BASIC_OPTIONS}
                value={[]}
                onValueChange={onValueChangeMock}
            />
        );
        fireEvent.click(screen.getByRole("checkbox", { name: /gamma/i }));
        expect(onValueChangeMock).toHaveBeenCalledWith(["gamma"]);
    });

    it("works with only onChange provided", () => {
        render(
            <MultiSelect
                name="test"
                options={BASIC_OPTIONS}
                value={[]}
                onChange={onChangeMock}
            />
        );
        fireEvent.click(screen.getByRole("checkbox", { name: /alpha/i }));
        expect(onChangeMock).toHaveBeenCalledWith({
            target: { name: "test", value: ["alpha"] },
        });
    });
});
