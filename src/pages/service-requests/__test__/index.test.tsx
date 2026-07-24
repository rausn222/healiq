import React from "react";
import { describe, test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import ServiceRequests from "../index";

vi.mock("@/components/PaidBibleContextHeader", () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock("@/controllers/useDebounce", () => ({
  default: (value: any) => value,
}));

vi.mock("@/controllers/useServiceRequests", () => ({
  default: () => ({
    serviceRequestTypes: [
      { id: 1, type: "Type A" },
      { id: 2, type: "Type B" },
    ],
    serviceRequestsResponse: null,
    isLoading: false,
  }),
}));

vi.mock("../service-requests-table", () => ({
  default: () => <div data-testid="table">Table</div>,
}));

describe("ServiceRequests page", () => {
  test("renders title and description", () => {
    render(<ServiceRequests />);

    expect(screen.getByText("Service Requests")).toBeInTheDocument();
    expect(screen.getByText(/All request types/i)).toBeInTheDocument();
    expect(screen.getByTestId("header")).toBeInTheDocument();
  });

  test("renders request type buttons", () => {
    render(<ServiceRequests />);

    expect(screen.getByText("All Types")).toBeInTheDocument();
    expect(screen.getByText("Type A")).toBeInTheDocument();
    expect(screen.getByText("Type B")).toBeInTheDocument();
  });

  test("search input shows and clears value", () => {
    render(<ServiceRequests />);

    const input = screen.getByTestId(
      "input-cbu-id-search"
    ) as HTMLInputElement;

    fireEvent.change(input, {
      target: {
        value: "query",
      },
    });

    expect(input).toHaveValue("query");
    expect(screen.getByTestId("button-clear-search")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("button-clear-search"));

    expect(input).toHaveValue("");
  });
});