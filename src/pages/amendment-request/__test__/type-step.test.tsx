import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

import TypeStep from "../type-step"; // adjust if your actual path is different

vi.mock("@/constants/amendment-request", () => {
  const GeoIcon = (props: any) => (
    <svg data-testid="geo-icon" {...props} />
  );

  const ChannelIcon = (props: any) => (
    <svg data-testid="channel-icon" {...props} />
  );

  return {
    TYPE_OPTIONS: [
      {
        id: 1,
        label: "Geo Extension",
        description: "Add or remove geo and depot distribution",
        icon: GeoIcon,
        key: "geoExtension",
      },
      {
        id: 2,
        label: "Channel Amendment",
        description: "Add or remove channel distribution",
        icon: ChannelIcon,
        key: "channelAmendment",
      },
    ],
  };
});

vi.mock("lucide-react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("lucide-react")>();

  return {
    ...actual,
    CircleCheck: (props: any) => (
      <svg data-testid="circle-check" {...props} />
    ),
  };
});

vi.mock("@mui/material", () => ({
  Skeleton: ({ className }: any) => (
    <div data-testid="type-option-skeleton" className={className} />
  ),
}));

const defaultProps: any = {
  selectType: null,
  selectTypeHandler: vi.fn(),
  isLoading: false,
  PendingRequest: null,
};

describe("TypeStep", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders skeleton loaders when isLoading is true", () => {
    render(
      <TypeStep
        {...defaultProps}
        isLoading={true}
        PendingRequest={<div>Pending Request</div>}
      />
    );

    expect(screen.getAllByTestId("type-option-skeleton")).toHaveLength(2);

    expect(
      screen.queryByRole("button", { name: /geo extension/i })
    ).not.toBeInTheDocument();

    expect(screen.queryByText("Pending Request")).not.toBeInTheDocument();
  });

  it("renders all type options when not loading", () => {
    render(<TypeStep {...defaultProps} />);

    expect(
      screen.getByRole("button", { name: /geo extension/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /channel amendment/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Add or remove geo and depot distribution")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Add or remove channel distribution")
    ).toBeInTheDocument();
  });

  it("calls selectTypeHandler with geoExtension when Geo Extension is clicked", () => {
    const selectTypeHandler = vi.fn();

    render(
      <TypeStep
        {...defaultProps}
        selectTypeHandler={selectTypeHandler}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /geo extension/i }));

    expect(selectTypeHandler).toHaveBeenCalledTimes(1);
    expect(selectTypeHandler).toHaveBeenCalledWith("geoExtension");
  });

  it("calls selectTypeHandler with channelAmendment when Channel Amendment is clicked", () => {
    const selectTypeHandler = vi.fn();

    render(
      <TypeStep
        {...defaultProps}
        selectTypeHandler={selectTypeHandler}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /channel amendment/i })
    );

    expect(selectTypeHandler).toHaveBeenCalledTimes(1);
    expect(selectTypeHandler).toHaveBeenCalledWith("channelAmendment");
  });

  it("applies selected styles when geoExtension is selected", () => {
    render(
      <TypeStep
        {...defaultProps}
        selectType="geoExtension"
      />
    );

    const geoButton = screen.getByRole("button", {
      name: /geo extension/i,
    });

    const channelButton = screen.getByRole("button", {
      name: /channel amendment/i,
    });

    expect(geoButton).toHaveClass(
      "border-blue-500",
      "bg-blue-50",
      "ring-1",
      "ring-blue-500"
    );

    expect(channelButton).toHaveClass(
      "border-border",
      "hover:border-blue-200",
      "hover:bg-muted/30"
    );
  });

  it("shows selected check icon only for selected option", () => {
    render(
      <TypeStep
        {...defaultProps}
        selectType="channelAmendment"
      />
    );

    expect(screen.getByTestId("circle-check")).toBeInTheDocument();
    expect(screen.getAllByTestId("circle-check")).toHaveLength(1);
  });

  it("does not show selected check icon when no option is selected", () => {
    render(<TypeStep {...defaultProps} selectType={null} />);

    expect(screen.queryByTestId("circle-check")).not.toBeInTheDocument();
  });

  it("applies selected icon color for selected option", () => {
    render(
      <TypeStep
        {...defaultProps}
        selectType="geoExtension"
      />
    );

    expect(screen.getByTestId("geo-icon")).toHaveClass("text-blue-600");

    expect(screen.getByTestId("channel-icon")).toHaveClass(
      "text-muted-foreground"
    );
  });

  it("renders PendingRequest when not loading", () => {
    render(
      <TypeStep
        {...defaultProps}
        PendingRequest={
          <div data-testid="pending-request">
            Existing SR request is pending
          </div>
        }
      />
    );

    expect(screen.getByTestId("pending-request")).toBeInTheDocument();

    expect(
      screen.getByText("Existing SR request is pending")
    ).toBeInTheDocument();
  });
});