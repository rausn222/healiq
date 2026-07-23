import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi, beforeEach } from "vitest";
import GeoExtensionEdit from "../geo-extension-edit";

// ── Mocks ─────────────────────────────────────────────────────────────────────

vi.mock("@/components/ui/checkbox", () => ({
  Checkbox: ({
    checked,
    onCheckedChange,
    className,
  }: {
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    className?: string;
  }) => (
    <input
      type="checkbox"
      className={className}
      checked={Boolean(checked)}
      onChange={(event) => onCheckedChange?.(event.target.checked)}
    />
  ),
}));

vi.mock("@/constants/amendment-request", () => ({
  GEO_EXTENSION_INDICATOR: [
    {
      label: "Current",
      bgColor: "bg-blue-500",
    },
    {
      label: "Added",
      bgColor: "bg-emerald-500",
    },
    {
      label: "Removed",
      bgColor: "bg-red-500",
    },
  ],
}));

vi.mock("../business-justification", () => ({
  BusinessJustificationEdit: ({
    effectiveDate,
    businessJustification,
    setEffectiveDate,
    setBusinessJustification,
  }: {
    effectiveDate: string | null;
    businessJustification: string;
    setEffectiveDate: (value: string) => void;
    setBusinessJustification: (value: string) => void;
  }) => (
    <div data-testid="business-justification-edit">
      <span data-testid="effective-date">{effectiveDate ?? ""}</span>
      <span data-testid="business-justification">{businessJustification}</span>

      <button
        type="button"
        onClick={() => setEffectiveDate("2026-07-23")}
      >
        Set Effective Date
      </button>

      <button
        type="button"
        onClick={() => setBusinessJustification("Need geo extension")}
      >
        Set Business Justification
      </button>
    </div>
  ),
}));

// ── Test Data ─────────────────────────────────────────────────────────────────

const defaultProps = {
  initialGeoCount: 2,
  initialDepotCount: 4,
  addedGeoCount: 1,
  addedDepotCount: 2,
  removedGeoCount: 1,
  removedDepotCount: 1,
  effectiveDate: null,
  businessJustification: "",
  setEffectiveDate: vi.fn(),
  setBusinessJustification: vi.fn(),
  geoCheckHandler: vi.fn(),
  depoCheckHandler: vi.fn(),
  allDepotCheckHandler: vi.fn(),
  clusterDom: [
    {
      id: 1,
      clusterId: 1,
      geoId: 1,
      geoName: "East",
      geoKey: "east",
      isChecked: true,
      isPreSelected: false,
      isAllDepotChecked: false,
      depotCount: 2,
      depots: [
        {
          depotId: 101,
          depotName: "Kolkata Depot",
          depotKey: "kolkataDepot",
          isChecked: false,
          isPreCheck: false,
          isAdded: false,
          isRemoved: false,
        },
        {
          depotId: 102,
          depotName: "Howrah Depot",
          depotKey: "howrahDepot",
          isChecked: true,
          isPreCheck: false,
          isAdded: false,
          isRemoved: false,
        },
      ],
    },
    {
      id: 2,
      clusterId: 2,
      geoId: 2,
      geoName: "West",
      geoKey: "west",
      isChecked: true,
      isPreSelected: true,
      isAllDepotChecked: false,
      depotCount: 1,
      depots: [
        {
          depotId: 201,
          depotName: "Mumbai Depot",
          depotKey: "mumbaiDepot",
          isChecked: true,
          isPreCheck: true,
          isAdded: false,
          isRemoved: false,
        },
      ],
    },
  ],
};

const renderComponent = (props = {}) => {
  const mergedProps = {
    ...defaultProps,
    setEffectiveDate: vi.fn(),
    setBusinessJustification: vi.fn(),
    geoCheckHandler: vi.fn(),
    depoCheckHandler: vi.fn(),
    allDepotCheckHandler: vi.fn(),
    ...props,
  };

  return {
    ...render(<GeoExtensionEdit {...(mergedProps as any)} />),
    props: mergedProps,
  };
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("GeoExtensionEdit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders geo extension indicators", () => {
    renderComponent();

    expect(screen.getByText("Current")).toBeInTheDocument();
    expect(screen.getByText("Added")).toBeInTheDocument();
    expect(screen.getByText("Removed")).toBeInTheDocument();
  });

  it("renders current summary count", () => {
    renderComponent();

    expect(screen.getByText("2/4 geo")).toBeInTheDocument();
    expect(screen.getByText("(current)")).toBeInTheDocument();
  });

  it("renders added summary when added counts are greater than zero", () => {
    renderComponent({
      addedGeoCount: 1,
      addedDepotCount: 2,
    });

    expect(screen.getByText("+ 1 geo . + 2 depots")).toBeInTheDocument();
    expect(screen.getByText("(added)")).toBeInTheDocument();
  });

  it("does not render added summary when added counts are zero", () => {
    renderComponent({
      addedGeoCount: 0,
      addedDepotCount: 0,
    });

    expect(screen.queryByText("(added)")).not.toBeInTheDocument();
    expect(screen.queryByText("+ 0 geo . + 0 depots")).not.toBeInTheDocument();
  });

  it("renders removed summary when removed counts are greater than zero", () => {
    renderComponent({
      removedGeoCount: 1,
      removedDepotCount: 1,
    });

    expect(screen.getByText("- 1 geo . - 1 depots")).toBeInTheDocument();
    expect(screen.getByText("(removing)")).toBeInTheDocument();
  });

  it("renders removed depot summary even when removed geo count is zero", () => {
    renderComponent({
      removedGeoCount: 0,
      removedDepotCount: 3,
    });

    expect(screen.getByText("- 3 depots")).toBeInTheDocument();
    expect(screen.getByText("(removing)")).toBeInTheDocument();
  });

  it("does not render removed summary when removed counts are zero", () => {
    renderComponent({
      removedGeoCount: 0,
      removedDepotCount: 0,
    });

    expect(screen.queryByText("(removing)")).not.toBeInTheDocument();
    expect(screen.queryByText("- 0 depots")).not.toBeInTheDocument();
  });

  it("renders table headers", () => {
    renderComponent();

    expect(screen.getByText("Geography")).toBeInTheDocument();
    expect(screen.getByText("Depots")).toBeInTheDocument();
  });

  it("renders geography names and depot names", () => {
    renderComponent();

    expect(screen.getByText("East")).toBeInTheDocument();
    expect(screen.getByText("West")).toBeInTheDocument();

    expect(screen.getByText("Kolkata Depot")).toBeInTheDocument();
    expect(screen.getByText("Howrah Depot")).toBeInTheDocument();
    expect(screen.getByText("Mumbai Depot")).toBeInTheDocument();
  });

  it("renders All depot checkbox for non-preselected checked geo with depotCount greater than 1", () => {
    renderComponent();

    expect(screen.getByLabelText("All")).toBeInTheDocument();
  });

  it("does not render All depot checkbox when depotCount is 1", () => {
    renderComponent({
      clusterDom: [
        {
          id: 1,
          geoName: "East",
          geoKey: "east",
          isChecked: true,
          isPreSelected: false,
          isAllDepotChecked: false,
          depotCount: 1,
          depots: [
            {
              depotId: 101,
              depotName: "Kolkata Depot",
              depotKey: "kolkataDepot",
              isChecked: false,
              isPreCheck: false,
              isAdded: false,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    expect(screen.queryByLabelText("All")).not.toBeInTheDocument();
  });

  it("does not render All depot checkbox for preselected geo", () => {
    renderComponent({
      clusterDom: [
        {
          id: 1,
          geoName: "West",
          geoKey: "west",
          isChecked: true,
          isPreSelected: true,
          isAllDepotChecked: false,
          depotCount: 2,
          depots: [
            {
              depotId: 201,
              depotName: "Mumbai Depot",
              depotKey: "mumbaiDepot",
              isChecked: true,
              isPreCheck: true,
              isAdded: false,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    expect(screen.queryByLabelText("All")).not.toBeInTheDocument();
  });

  it("calls geoCheckHandler when geography checkbox is unchecked", async () => {
    const user = userEvent.setup();
    const geoCheckHandler = vi.fn();

    renderComponent({
      geoCheckHandler,
    });

    await user.click(screen.getByLabelText("East"));

    expect(geoCheckHandler).toHaveBeenCalledTimes(1);
    expect(geoCheckHandler).toHaveBeenCalledWith(false, "east");
  });

  it("calls geoCheckHandler when geography checkbox is checked", async () => {
    const user = userEvent.setup();
    const geoCheckHandler = vi.fn();

    renderComponent({
      geoCheckHandler,
      clusterDom: [
        {
          id: 1,
          geoName: "North",
          geoKey: "north",
          isChecked: false,
          isPreSelected: false,
          isAllDepotChecked: false,
          depotCount: 1,
          depots: [
            {
              depotId: 101,
              depotName: "Delhi Depot",
              depotKey: "delhiDepot",
              isChecked: false,
              isPreCheck: false,
              isAdded: false,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    await user.click(screen.getByLabelText("North"));

    expect(geoCheckHandler).toHaveBeenCalledTimes(1);
    expect(geoCheckHandler).toHaveBeenCalledWith(true, "north");
  });

  it("calls depoCheckHandler when depot checkbox is checked for non-preselected checked geo", async () => {
    const user = userEvent.setup();
    const depoCheckHandler = vi.fn();

    renderComponent({
      depoCheckHandler,
    });

    await user.click(screen.getByLabelText("Kolkata Depot"));

    expect(depoCheckHandler).toHaveBeenCalledTimes(1);
    expect(depoCheckHandler).toHaveBeenCalledWith(true, "kolkataDepot");
  });

  it("calls depoCheckHandler when depot checkbox is unchecked for non-preselected checked geo", async () => {
    const user = userEvent.setup();
    const depoCheckHandler = vi.fn();

    renderComponent({
      depoCheckHandler,
    });

    await user.click(screen.getByLabelText("Howrah Depot"));

    expect(depoCheckHandler).toHaveBeenCalledTimes(1);
    expect(depoCheckHandler).toHaveBeenCalledWith(false, "howrahDepot");
  });

  it("calls allDepotCheckHandler when All checkbox is checked", async () => {
    const user = userEvent.setup();
    const allDepotCheckHandler = vi.fn();

    renderComponent({
      allDepotCheckHandler,
    });

    await user.click(screen.getByLabelText("All"));

    expect(allDepotCheckHandler).toHaveBeenCalledTimes(1);
    expect(allDepotCheckHandler).toHaveBeenCalledWith(true, "east");
  });

  it("calls allDepotCheckHandler when All checkbox is unchecked", async () => {
    const user = userEvent.setup();
    const allDepotCheckHandler = vi.fn();

    renderComponent({
      allDepotCheckHandler,
      clusterDom: [
        {
          id: 1,
          geoName: "East",
          geoKey: "east",
          isChecked: true,
          isPreSelected: false,
          isAllDepotChecked: true,
          depotCount: 2,
          depots: [
            {
              depotId: 101,
              depotName: "Kolkata Depot",
              depotKey: "kolkataDepot",
              isChecked: true,
              isPreCheck: false,
              isAdded: true,
              isRemoved: false,
            },
            {
              depotId: 102,
              depotName: "Howrah Depot",
              depotKey: "howrahDepot",
              isChecked: true,
              isPreCheck: false,
              isAdded: true,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    await user.click(screen.getByLabelText("All"));

    expect(allDepotCheckHandler).toHaveBeenCalledTimes(1);
    expect(allDepotCheckHandler).toHaveBeenCalledWith(false, "east");
  });

  it("renders preselected depot as button", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: "Mumbai Depot" })
    ).toBeInTheDocument();
  });

  it("calls depoCheckHandler when preselected depot button is clicked", async () => {
    const user = userEvent.setup();
    const depoCheckHandler = vi.fn();

    renderComponent({
      depoCheckHandler,
    });

    await user.click(screen.getByRole("button", { name: "Mumbai Depot" }));

    expect(depoCheckHandler).toHaveBeenCalledTimes(1);
    expect(depoCheckHandler).toHaveBeenCalledWith(false, "mumbaiDepot");
  });

  it("calls depoCheckHandler with true when removed preselected depot button is clicked", async () => {
    const user = userEvent.setup();
    const depoCheckHandler = vi.fn();

    renderComponent({
      depoCheckHandler,
      clusterDom: [
        {
          id: 2,
          geoName: "West",
          geoKey: "west",
          isChecked: true,
          isPreSelected: true,
          isAllDepotChecked: false,
          depotCount: 1,
          depots: [
            {
              depotId: 201,
              depotName: "Mumbai Depot",
              depotKey: "mumbaiDepot",
              isChecked: false,
              isPreCheck: false,
              isAdded: false,
              isRemoved: true,
            },
          ],
        },
      ],
    });

    await user.click(screen.getByRole("button", { name: "Mumbai Depot" }));

    expect(depoCheckHandler).toHaveBeenCalledTimes(1);
    expect(depoCheckHandler).toHaveBeenCalledWith(true, "mumbaiDepot");
  });

  it("renders depot as plain text when geo is not preselected and not checked", () => {
    renderComponent({
      clusterDom: [
        {
          id: 1,
          geoName: "North",
          geoKey: "north",
          isChecked: false,
          isPreSelected: false,
          isAllDepotChecked: false,
          depotCount: 1,
          depots: [
            {
              depotId: 101,
              depotName: "Delhi Depot",
              depotKey: "delhiDepot",
              isChecked: false,
              isPreCheck: false,
              isAdded: false,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    expect(screen.getByText("Delhi Depot")).toBeInTheDocument();
    expect(screen.queryByLabelText("Delhi Depot")).not.toBeInTheDocument();
  });

  it("does not render depot row when depotCount is zero", () => {
    renderComponent({
      clusterDom: [
        {
          id: 1,
          geoName: "North",
          geoKey: "north",
          isChecked: true,
          isPreSelected: false,
          isAllDepotChecked: false,
          depotCount: 0,
          depots: [
            {
              depotId: 101,
              depotName: "Delhi Depot",
              depotKey: "delhiDepot",
              isChecked: false,
              isPreCheck: false,
              isAdded: false,
              isRemoved: false,
            },
          ],
        },
      ],
    });

    expect(screen.getByText("North")).toBeInTheDocument();
    expect(screen.queryByText("Delhi Depot")).not.toBeInTheDocument();
  });

  it("renders safely when clusterDom is empty", () => {
    renderComponent({
      clusterDom: [],
      addedGeoCount: 0,
      addedDepotCount: 0,
      removedGeoCount: 0,
      removedDepotCount: 0,
    });

    expect(screen.getByText("Geography")).toBeInTheDocument();
    expect(screen.getByText("Depots")).toBeInTheDocument();

    expect(screen.queryByText("East")).not.toBeInTheDocument();
    expect(screen.queryByText("West")).not.toBeInTheDocument();

    expect(screen.queryByText("(added)")).not.toBeInTheDocument();
    expect(screen.queryByText("(removing)")).not.toBeInTheDocument();
  });

  it("renders safely when clusterDom is null", () => {
    renderComponent({
      clusterDom: null,
    });

    expect(screen.getByText("Geography")).toBeInTheDocument();
    expect(screen.getByText("Depots")).toBeInTheDocument();

    expect(screen.queryByText("East")).not.toBeInTheDocument();
    expect(screen.queryByText("West")).not.toBeInTheDocument();
  });

  it("handles null geoName and geoKey safely", async () => {
    const user = userEvent.setup();
    const geoCheckHandler = vi.fn();

    renderComponent({
      geoCheckHandler,
      clusterDom: [
        {
          id: 1,
          geoName: null,
          geoKey: null,
          isChecked: false,
          isPreSelected: false,
          isAllDepotChecked: false,
          depotCount: 0,
          depots: [],
        },
      ],
    });

    const checkbox = screen.getByRole("checkbox");

    await user.click(checkbox);

    expect(geoCheckHandler).toHaveBeenCalledTimes(1);
    expect(geoCheckHandler).toHaveBeenCalledWith(true, "");
  });

  it("renders BusinessJustificationEdit", () => {
    renderComponent();

    expect(screen.getByTestId("business-justification-edit")).toBeInTheDocument();
  });

  it("passes effectiveDate and businessJustification to BusinessJustificationEdit", () => {
    renderComponent({
      effectiveDate: "2026-07-23",
      businessJustification: "Need depot change",
    });

    expect(screen.getByTestId("effective-date")).toHaveTextContent("2026-07-23");
    expect(screen.getByTestId("business-justification")).toHaveTextContent(
      "Need depot change"
    );
  });

  it("calls setEffectiveDate from BusinessJustificationEdit", async () => {
    const user = userEvent.setup();
    const setEffectiveDate = vi.fn();

    renderComponent({
      setEffectiveDate,
    });

    await user.click(screen.getByRole("button", { name: "Set Effective Date" }));

    expect(setEffectiveDate).toHaveBeenCalledTimes(1);
    expect(setEffectiveDate).toHaveBeenCalledWith("2026-07-23");
  });

  it("calls setBusinessJustification from BusinessJustificationEdit", async () => {
    const user = userEvent.setup();
    const setBusinessJustification = vi.fn();

    renderComponent({
      setBusinessJustification,
    });

    await user.click(
      screen.getByRole("button", { name: "Set Business Justification" })
    );

    expect(setBusinessJustification).toHaveBeenCalledTimes(1);
    expect(setBusinessJustification).toHaveBeenCalledWith("Need geo extension");
  });
});