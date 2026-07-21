import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

import AmendmentRequestPopup from "../index";
import { TooltipProvider } from "@/components/ui/tooltip";

const { mutateMock } = vi.hoisted(() => {
  return {
    mutateMock: vi.fn(),
  };
});

vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: () => ({
    userData: {
      data: {
        email: "test.user@example.com",
      },
    },
  }),
}));

vi.mock("@/controllers/useAmendments", () => ({
  __esModule: true,
  default: () => ({
    raisedAmendments: {},
    isLoading: false,
    raiseServiceRequestHandler: {
      mutate: mutateMock,
      isPending: false,
    },
  }),
}));

vi.mock("@/controllers/useGeoExtensionAmendment", () => ({
  useGeoExtensionAmendment: () => ({
    addedDepotCount: 0,
    removedGeoCount: 0,
    removedDepotCount: 0,
    addedGeos: [],
    addedDepots: [],
    addedGeoCount: 0,
    businessJustification: "",
    geoRequestedDistribution: [],
  }),
}));

vi.mock("@/controllers/useChannelAmendment", () => ({
  useChannelAmendment: () => ({
    addedChannelCount: 0,
    removedChannelCount: 0,
    businessJustification: "",
    requestedDistribution: [],
  }),
}));

const defaultProps = {
  open: true,
  onOpenChange: vi.fn(),
  cbuInfo: {
    cbuCode: "CBU001",
    basepackId: "BP001",
    materialDescription: "Test Material",
    brand: "Test Brand",
  },
  clusters: [],
  selectedGeo: [],
  selectedDepotKeys: [],
  topChannels: [],
  mtSubChannels: [],
  channelMapping: {},
  channels: [],
  customerChains: [],
  sourcingMatrix: []
};

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <TooltipProvider>
      {ui}
    </TooltipProvider>
  );
};

describe("AmendmentRequestPopup", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders popup title when open", () => {
    renderWithProviders(<AmendmentRequestPopup {...defaultProps} />);

    expect(screen.getByText("Raise Amendment Request")).toBeInTheDocument();
    expect(screen.getByText("Cancel")).toBeInTheDocument();
    expect(screen.getByText("Continue")).toBeInTheDocument();
  });

  it("disables Continue button initially when no amendment type is selected", () => {
    renderWithProviders(<AmendmentRequestPopup {...defaultProps} />);

    expect(screen.getByRole("button", { name: /continue/i })).toBeDisabled();
  });

  it("calls onOpenChange(false) when Cancel is clicked", () => {
    const onOpenChange = vi.fn();

    renderWithProviders(
      <AmendmentRequestPopup
        {...defaultProps}
        onOpenChange={onOpenChange}
      />
    );

    fireEvent.click(screen.getByText("Cancel"));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});