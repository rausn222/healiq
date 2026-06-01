import { render, screen } from "@testing-library/react";
import Meta from "../Meta";

describe("Meta Component", () => {
  it("renders label and value correctly", () => {
    render(<Meta label="Name" value="John Doe" />);

    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("applies correct styles to label", () => {
    render(<Meta label="Email" value="test@mail.com" />);

    const labelElement = screen.getByText("Email");

    expect(labelElement).toHaveClass("text-[11px]");
    expect(labelElement).toHaveClass("uppercase");
    expect(labelElement).toHaveClass("text-muted-foreground");
  });

  it("applies correct styles to value", () => {
    render(<Meta label="Role" value="Admin" />);

    const valueElement = screen.getByText("Admin");

    expect(valueElement).toHaveClass("font-medium");
  });

  it("renders label above value", () => {
    render(<Meta label="Order" value="1234" />);

    const labelElement = screen.getByText("Order");
    const valueElement = screen.getByText("1234");

    // Ensure both are inside same parent div
    const container = labelElement.parentElement;

    expect(container).toContainElement(valueElement);

    // Ensure order: label comes before value
    expect(container?.firstChild).toBe(labelElement);
  });
});