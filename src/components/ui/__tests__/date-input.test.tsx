import * as React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import { DateInput } from "../date-input";

vi.mock("@/components/ui/input", () => ({
  Input: React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
    ({ className, ...props }, ref) => (
      <input ref={ref} className={className} {...props} />
    )
  ),
}));

vi.mock("@/lib/utils", () => ({
  cn: (...classes: Array<string | undefined | false | null>) =>
    classes.filter(Boolean).join(" "),
}));

type DateInputElement = HTMLInputElement & {
  showPicker?: () => void;
};

describe("DateInput", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders input with type date", () => {
    render(<DateInput aria-label="date-input" />);

    const input = screen.getByLabelText("date-input") as HTMLInputElement;

    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "date");
  });

  it("applies default font-mono class", () => {
    render(<DateInput aria-label="date-input" />);

    const input = screen.getByLabelText("date-input");

    expect(input).toHaveClass("font-mono");
  });

  it("merges custom className with default className", () => {
    render(<DateInput aria-label="date-input" className="h-9 w-full" />);

    const input = screen.getByLabelText("date-input");

    expect(input).toHaveClass("font-mono");
    expect(input).toHaveClass("h-9");
    expect(input).toHaveClass("w-full");
  });

  it("forwards ref to input element", () => {
    const ref = React.createRef<HTMLInputElement>();

    render(<DateInput ref={ref} aria-label="date-input" />);

    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toHaveAttribute("type", "date");
  });

  it("supports callback ref", () => {
    const refCallback = vi.fn();

    render(<DateInput ref={refCallback} aria-label="date-input" />);

    expect(refCallback).toHaveBeenCalled();

    const input = screen.getByLabelText("date-input");

    expect(refCallback).toHaveBeenCalledWith(input);
  });

  it("calls provided onClick handler", () => {
    const onClickMock = vi.fn();

    render(<DateInput aria-label="date-input" onClick={onClickMock} />);

    const input = screen.getByLabelText("date-input");

    fireEvent.click(input);

    expect(onClickMock).toHaveBeenCalledTimes(1);
  });

  it("calls showPicker when input is clicked and showPicker is available", () => {
    render(<DateInput aria-label="date-input" />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    input.showPicker = vi.fn();

    fireEvent.click(input);

    expect(input.showPicker).toHaveBeenCalledTimes(1);
  });

  it("focuses input when showPicker is not available", () => {
    render(<DateInput aria-label="date-input" />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    delete (input as Partial<DateInputElement>).showPicker;

    const focusSpy = vi.spyOn(input, "focus");

    fireEvent.click(input);

    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it("focuses input when showPicker throws error", () => {
    render(<DateInput aria-label="date-input" />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    input.showPicker = vi.fn(() => {
      throw new Error("showPicker failed");
    });

    const focusSpy = vi.spyOn(input, "focus");

    fireEvent.click(input);

    expect(input.showPicker).toHaveBeenCalledTimes(1);
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it("does not call showPicker when disabled", () => {
    render(<DateInput aria-label="date-input" disabled />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    input.showPicker = vi.fn();

    fireEvent.click(input);

    expect(input.showPicker).not.toHaveBeenCalled();
  });

  it("does not call showPicker when readOnly", () => {
    render(<DateInput aria-label="date-input" readOnly />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    input.showPicker = vi.fn();

    fireEvent.click(input);

    expect(input.showPicker).not.toHaveBeenCalled();
  });

  it("does not call showPicker when click event is prevented", () => {
    const onClickMock = vi.fn((event: React.MouseEvent<HTMLInputElement>) => {
      event.preventDefault();
    });

    render(<DateInput aria-label="date-input" onClick={onClickMock} />);

    const input = screen.getByLabelText("date-input") as DateInputElement;

    input.showPicker = vi.fn();

    fireEvent.click(input);

    expect(onClickMock).toHaveBeenCalledTimes(1);
    expect(input.showPicker).not.toHaveBeenCalled();
  });

  it("passes additional props to input", () => {
    render(
      <DateInput
        aria-label="date-input"
        name="effectiveDate"
        value="2026-07-16"
        onChange={() => {}}
      />
    );

    const input = screen.getByLabelText("date-input") as HTMLInputElement;

    expect(input).toHaveAttribute("name", "effectiveDate");
    expect(input.value).toBe("2026-07-16");
  });

  it("has correct display name", () => {
    expect(DateInput.displayName).toBe("DateInput");
  });
});