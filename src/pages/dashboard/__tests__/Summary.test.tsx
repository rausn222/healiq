import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Summary from "../Summary";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";

vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: vi.fn(),
}));

const mockUseNetworkEntries = vi.mocked(useNetworkEntries);


vi.mock("@/constants/dashboard", () => ({
  SUMMARY_CARDS: [
    { label: "Total", key: "total_entries", accent: "", testId: "card-total" },
  ],
  pipelineStatus: "Pipeline",
  pendingByStatusLabel: "Pending by Status",
  pendingByassigneeLabel: "Pending by Assignee",
  pendingTableHeaders: {
    status: "Status",
    items: "Items",
    avgAge: "Avg Age",
    lessThan30: "<30",
    between1to3: "30-90",
    greaterThan3: ">90",
  },
  businessGroupLabel: "BG",
  businessGroupStatus: "BG Status",
  totalLabel: "Total",
  messages: {
    networkTransitionComplete: "Completed",
    noPendingMessage: "No pending",
    noDataMessage: "No data",
  },
}));

vi.mock("@shared/schema", () => ({
  pipelineKeyMap: {
    New: "new",
    "In Progress": "in_progress",
    Completed: "completed",
  },
  STATUS_FLOW: ["New", "In Progress", "Completed"],
}));

vi.mock("@/utils/types", () => ({
  STATUS_META: {
    New: { label: "N", dot: "", text: "", bar: "" },
    "In Progress": { label: "IP", dot: "", text: "", bar: "" },
    Completed: { label: "C", dot: "", text: "", bar: "" },
  },
  DEFAULT_META: { label: "-", dot: "", text: "", bar: "" },
}));

describe("Summary Component", () => {

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders correctly", () => {
    mockUseNetworkEntries.mockReturnValue({
      entries: [],
      summary: {
        summaryData: {
          status_pipeline: { total_entries: 10 },
          pending_by_status: [],
          pending_by_assignee: [],
          by_business_group: [],
        },
      },
    });

    render(<Summary />);

    expect(screen.getByText("10")).toBeInTheDocument();
  });


  it("renders pipeline statuses", () => {
    mockUseNetworkEntries.mockReturnValue({
      entries: [],
      summary: {
        summaryData: {
          status_pipeline: {
            total_entries: 8,
            new: 2,
            in_progress: 3,
            completed: 3,
          },
          pending_by_status: [],
          pending_by_assignee: [],
          by_business_group: [],
        },
      },
    });

    render(<Summary />);

    expect(screen.getByTestId("summary-status-Draft")).toBeInTheDocument();
    expect(
      screen.getByTestId("summary-status-Active")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("summary-status-Network Transition Complete")
    ).toBeInTheDocument();
  });

  it("shows no pending message", () => {
    mockUseNetworkEntries.mockReturnValue({
      entries: [],
      summary: {
        summaryData: {
          status_pipeline: { total_entries: 0 },
          pending_by_status: [],
          pending_by_assignee: [],
          by_business_group: [],
        },
      },
    });

    render(<Summary />);

    expect(screen.getAllByText("No pending").length).toBeGreaterThan(0);
  });

  it("renders pending by assignee", () => {
    mockUseNetworkEntries.mockReturnValue({
      entries: [],
      summary: {
        summaryData: {
          status_pipeline: { total_entries: 5 },
          pending_by_status: [],
          pending_by_assignee: [
            { assigned_person_name: "John Doe", count: 3 },
          ],
          by_business_group: [],
        },
      },
    });

    render(<Summary />);

    expect(screen.getByTestId("summary-assignee-0")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("renders business group", () => {
    mockUseNetworkEntries.mockReturnValue({
      entries: [],
      summary: {
        summaryData: {
          status_pipeline: { total_entries: 10 },
          pending_by_status: [],
          pending_by_assignee: [],
          by_business_group: [
            {
              business_group: "BG1",
              total: 5,
              new: 2,
              in_progress: 2,
              completed: 1,
            },
          ],
        },
      },
    });

    render(<Summary />);

    expect(screen.getByTestId("summary-bg-0")).toBeInTheDocument();
    expect(screen.getByText("BG1")).toBeInTheDocument();
  });
});