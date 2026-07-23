import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

import ServiceRequestsTable from "../service-requests-table";

const { setPageMock, navigateMock } = vi.hoisted(() => ({
  setPageMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock("wouter", () => ({
  useLocation: () => ["/service-requests", navigateMock],
}));

vi.mock("lucide-react", () => ({
  Eye: ({ className }: { className?: string }) => (
    <span data-testid="eye-icon" className={className} />
  ),
  ListChecks: ({ className }: { className?: string }) => (
    <span data-testid="list-checks-icon" className={className} />
  ),
}));

vi.mock("@/components/ui/skeleton", () => ({
  Skeleton: ({ className }: { className?: string }) => (
    <div data-testid="skeleton" className={className} />
  ),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({
    children,
    onClick,
    className,
    variant,
    ...props
  }: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: string;
  }) => (
    <button
      type="button"
      className={className}
      data-variant={variant}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  ),
}));

vi.mock("@/components/ui/table", () => ({
  Table: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <table className={className} data-testid="table">
      {children}
    </table>
  ),

  TableHeader: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <thead className={className} data-testid="table-header">
      {children}
    </thead>
  ),

  TableBody: ({ children }: { children: React.ReactNode }) => (
    <tbody data-testid="table-body">{children}</tbody>
  ),

  TableRow: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => <tr className={className}>{children}</tr>,

  TableHead: ({
    children,
    className,
  }: {
    children?: React.ReactNode;
    className?: string;
  }) => <th className={className}>{children}</th>,

  TableCell: ({
    children,
    className,
    colSpan,
  }: {
    children?: React.ReactNode;
    className?: string;
    colSpan?: number;
  }) => (
    <td className={className} colSpan={colSpan}>
      {children}
    </td>
  ),
}));

vi.mock("@/components/ui/tooltip", () => ({
  TooltipProvider: ({
    children,
  }: {
    children: React.ReactNode;
    delayDuration?: number;
  }) => <div data-testid="tooltip-provider">{children}</div>,
}));

vi.mock("@/components/ui/card", () => ({
  Card: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="card">{children}</div>
  ),

  CardContent: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="card-content" className={className}>
      {children}
    </div>
  ),
}));

vi.mock("@/components/Tooltips", () => ({
  TitleCell: ({ title }: { title: string }) => (
    <span data-testid="title-cell">{title}</span>
  ),
}));

vi.mock("@/components/Badges", () => ({
  StatusIcon: ({ status }: { status: string }) => (
    <span data-testid="status-icon">{status}-icon</span>
  ),
}));

vi.mock("@/constants/service-requests", () => ({
  typeBadgeClasses: {
    "Status Change": "type-status-change",
    "Geo Extension": "type-geo-extension",
  },
  statusBadgeClasses: {
    pending: "status-pending",
    approved: "status-approved",
    rejected: "status-rejected",
  },
}));

vi.mock("@/utils/paidbible_utils", () => ({
  formatDateTime: vi.fn(() => "15 mar 2024, 10:30 am"),
}));

vi.mock("@/components/ui/pagination", () => ({
  default: ({
    page,
    pageSize,
    totalPages,
    totalRecords,
    handlePageChange,
  }: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalRecords: number;
    handlePageChange: (page: number) => void;
  }) => (
    <div data-testid="pagination">
      <div data-testid="pagination-page">{page}</div>
      <div data-testid="pagination-page-size">{pageSize}</div>
      <div data-testid="pagination-total-pages">{totalPages}</div>
      <div data-testid="pagination-total-records">{totalRecords}</div>

      <button
        type="button"
        data-testid="pagination-next"
        onClick={() => handlePageChange(page + 1)}
      >
        Next
      </button>
    </div>
  ),
}));

describe("ServiceRequestsTable", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const mockServiceRequest = {
    id: 1,
    sr_number: "SR-001",
    sr_type_name: "Status Change",
    sr_status: "pending",
    basepack_description: "Dove Soap 100g",
    cbu_code: "CBU123",
    brand: "Dove",
    small_c: "Personal Care",
    raised_by: "John Doe",
    updated_at: "2024-03-15T10:30:00.000Z",
    approvals_received: 2,
    total_approvals: 4,
  } as any;

  const defaultServiceRequestsResponse = {
    serviceRequests: [mockServiceRequest],
    metaData: {
      size: 10,
      pages: 3,
      total: 25,
    },
  };

  const renderComponent = (props?: {
    serviceRequestsResponse?: any;
    isLoading?: boolean;
    page?: number;
    setPage?: (page: number) => void;
  }) => {
    const serviceRequestsResponse =
      props && "serviceRequestsResponse" in props
        ? props.serviceRequestsResponse
        : defaultServiceRequestsResponse;

    return render(
      <ServiceRequestsTable
        serviceRequestsResponse={serviceRequestsResponse}
        isLoading={props?.isLoading ?? false}
        page={props?.page ?? 1}
        setPage={props?.setPage ?? setPageMock}
      />
    );
  };

  it("renders table headers", () => {
    renderComponent();

    expect(screen.getByText("Request ID")).toBeInTheDocument();
    expect(screen.getByText("Status")).toBeInTheDocument();
    expect(screen.getByText("Basepack")).toBeInTheDocument();
    expect(screen.getByText("Raised by")).toBeInTheDocument();
    expect(screen.getByText("MSTN")).toBeInTheDocument();
    expect(screen.getByText("Progress")).toBeInTheDocument();
  });

  it("renders loading skeletons when isLoading is true", () => {
    renderComponent({
      isLoading: true,
      serviceRequestsResponse: {
        serviceRequests: [],
        metaData: null,
      },
    });

    expect(screen.getAllByTestId("skeleton")).toHaveLength(40);
    expect(screen.queryByText("No data found")).not.toBeInTheDocument();
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });

  it("renders no data message when serviceRequests is empty", () => {
    renderComponent({
      isLoading: false,
      serviceRequestsResponse: {
        serviceRequests: [],
        metaData: null,
      },
    });

    expect(screen.getByText("No data found")).toBeInTheDocument();
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });

  it("renders service request row data", () => {
    renderComponent();

    expect(screen.getByText("SR-001")).toBeInTheDocument();
    expect(screen.getByText("Status Change")).toBeInTheDocument();
    expect(screen.getByText("pending")).toBeInTheDocument();

    expect(screen.getByText("Dove Soap 100g")).toBeInTheDocument();
    expect(screen.getByText("CBU123")).toBeInTheDocument();
    expect(screen.getAllByText(/Dove/).length).toBeGreaterThan(0);

    expect(screen.getByText(/Personal Care/)).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
    expect(screen.getByText("15 mar 2024, 10:30 am")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /view/i })).toBeInTheDocument();
  });

  it("renders status icon for service request status", () => {
    renderComponent();

    expect(screen.getByTestId("status-icon")).toHaveTextContent("pending-icon");
  });

  it("renders approval progress text", () => {
    renderComponent();

    expect(screen.getByText("2/4")).toBeInTheDocument();
  });

  it("sets progress bar width based on approvals percentage", () => {
    renderComponent();

    const progressBar = document.querySelector(
      ".bg-gradient-to-r"
    ) as HTMLElement;

    expect(progressBar).toBeInTheDocument();
    expect(progressBar.style.width).toBe("50%");
  });

  it("sets progress width to 0% when total approvals is 0", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            approvals_received: 0,
            total_approvals: 0,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    const progressBar = document.querySelector(
      ".bg-gradient-to-r"
    ) as HTMLElement;

    expect(progressBar).toBeInTheDocument();
    expect(progressBar.style.width).toBe("0%");
    expect(screen.getByText("0/0")).toBeInTheDocument();
  });

  it("renders dash when sr_number is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            sr_number: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("renders dash when sr_type_name is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            sr_type_name: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.queryByText("Status Change")).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("renders dash when sr_status is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            sr_status: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.queryByTestId("status-icon")).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("renders dash when basepack_description is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            basepack_description: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.queryByText("Dove Soap 100g")).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("renders dash when raised_by is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            raised_by: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.queryByText("John Doe")).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("does not render updated date when updated_at is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            updated_at: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.queryByText("15 mar 2024, 10:30 am")).not.toBeInTheDocument();
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("renders pagination when serviceRequests has data", () => {
    renderComponent();

    expect(screen.getByTestId("pagination")).toBeInTheDocument();
    expect(screen.getByTestId("pagination-page")).toHaveTextContent("1");
    expect(screen.getByTestId("pagination-page-size")).toHaveTextContent("10");
    expect(screen.getByTestId("pagination-total-pages")).toHaveTextContent("3");
    expect(screen.getByTestId("pagination-total-records")).toHaveTextContent(
      "25"
    );
  });

  it("calls setPage when pagination page changes", () => {
    renderComponent({
      page: 1,
    });

    fireEvent.click(screen.getByTestId("pagination-next"));

    expect(setPageMock).toHaveBeenCalledTimes(1);
    expect(setPageMock).toHaveBeenCalledWith(2);
  });

  it("passes zero pagination values when metaData is null", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [mockServiceRequest],
        metaData: null,
      },
    });

    expect(screen.getByTestId("pagination-page-size")).toHaveTextContent("0");
    expect(screen.getByTestId("pagination-total-pages")).toHaveTextContent("0");
    expect(screen.getByTestId("pagination-total-records")).toHaveTextContent(
      "0"
    );
  });

  it("handles undefined serviceRequestsResponse safely", () => {
    renderComponent({
      serviceRequestsResponse: undefined,
    });

    expect(screen.getByText("No data found")).toBeInTheDocument();
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });

  it("handles null serviceRequestsResponse safely", () => {
    renderComponent({
      serviceRequestsResponse: null,
    });

    expect(screen.getByText("No data found")).toBeInTheDocument();
    expect(screen.queryByTestId("pagination")).not.toBeInTheDocument();
  });

  it("renders product meta text correctly when cbu_code, brand and small_c are missing", () => {
    renderComponent({
      serviceRequestsResponse: {
        serviceRequests: [
          {
            ...mockServiceRequest,
            cbu_code: null,
            brand: null,
            small_c: null,
          },
        ],
        metaData: {
          size: 10,
          pages: 1,
          total: 1,
        },
      },
    });

    expect(screen.getByText("Dove Soap 100g")).toBeInTheDocument();
    expect(screen.queryByText("CBU123")).not.toBeInTheDocument();
    expect(screen.queryByText(/Personal Care/)).not.toBeInTheDocument();
  });

  it("navigates to service request details page when view button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /view/i }));

    expect(navigateMock).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith("/service-requests/SR-001");
  });
});