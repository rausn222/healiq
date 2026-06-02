import { render, screen } from "@testing-library/react";
import Count from "../Count";

describe("Count Component", () => {
  it("renders label and value", () => {
    render(<Count label="Total" value={10} />);

    expect(screen.getByText("Total")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
  });

  it("applies base styles", () => {
    render(<Count label="Base" value={5} />);
    
    const container = screen.getByText("Base").closest("div");

    expect(container).toHaveClass("rounded-lg");
    expect(container).toHaveClass("border");
  });

  it("applies success background when success is true", () => {
    render(<Count label="Success" value={5} success />);

    const container = screen.getByText("Success").closest("div");

    expect(container).toHaveClass("bg-emerald-50");
  });

  it("applies error background when error is true and value > 0", () => {
    render(<Count label="Error" value={3} error />);

    const container = screen.getByText("Error").closest("div");

    expect(container).toHaveClass("bg-red-50");
  });

  it("does NOT apply error background when value is 0", () => {
    render(<Count label="No Error" value={0} error />);

    const container = screen.getByText("No Error").closest("div");

    expect(container).not.toHaveClass("bg-red-50");
  });

  it("does NOT apply success style when success is false", () => {
    render(<Count label="No Success" value={5} success={false} />);

    const container = screen.getByText("No Success").closest("div");

    expect(container).not.toHaveClass("bg-emerald-50");
  });
});