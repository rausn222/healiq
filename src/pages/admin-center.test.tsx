import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import AdminCenterPage from "./admin-center";

/* ─────────────────────────────────────────────
   MOCKS
────────────────────────────────────────────── */

// Mock header
vi.mock("@/components/unilever-header", () => ({
  UnileverHeader: () => <div data-testid="header" />,
}));

// Mock tab content pages
vi.mock("@/pages/reference-data", () => ({
  ReferenceDataContent: () => (
    <div data-testid="reference-data-content">Reference Data</div>
  ),
}));

vi.mock("@/pages/user-management", () => ({
  UserManagementContent: () => (
    <div data-testid="user-management-content">User Management</div>
  ),
}));

// Mock network entries hook
const mockUseNetworkEntries = vi.fn();
vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: () => mockUseNetworkEntries(),
}));

// Mock wouter navigation
const setLocationMock = vi.fn();
vi.mock("wouter", () => ({
  useLocation: () => ["", setLocationMock],
}));

/* ─────────────────────────────────────────────
   SETUP
────────────────────────────────────────────── */

beforeEach(() => {
  vi.clearAllMocks();
});

/* ─────────────────────────────────────────────
   TESTS
────────────────────────────────────────────── */

describe("AdminCenterPage", () => {
  it("renders Admin Center page for Admin user", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);

    expect(screen.getByText("Admin Center")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Manage reference data, users, and system configuration"
      )
    ).toBeInTheDocument();
  });

  it("redirects non‑Admin users to dashboard", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "User" } },
    });

    render(<AdminCenterPage />);

    expect(setLocationMock).toHaveBeenCalledWith("/dashboard");
  });

  it("redirects Viewer users to dashboard", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Viewer" } },
    });

    render(<AdminCenterPage />);

    expect(setLocationMock).toHaveBeenCalledWith("/dashboard");
  });

  it("renders Reference Data tab by default", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);

    expect(
      screen.getByTestId("reference-data-content")
    ).toBeInTheDocument();
  });

  it("switches to User Management tab when clicked", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getByText("User Management"));

    expect(
      screen.getByTestId("user-management-content")
    ).toBeInTheDocument();
  });

  it("shows System Settings placeholder when tab is clicked", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getByText("System Settings"));
    expect(
      screen.getByText("Application configuration options coming soon.")
    ).toBeInTheDocument();
  });

  it("shows Security placeholder when tab is clicked", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getByText("Security"));
    expect(
      screen.getByText("Audit logs and access control coming soon.")
    ).toBeInTheDocument();
  });

  it("renders all sidebar tabs", () => {
    mockUseNetworkEntries.mockReturnValue({
      userData: { data: { role: "Admin" } },
    });

    render(<AdminCenterPage />);
    expect(screen.getByText("User Management")).toBeInTheDocument();
    expect(screen.getByText("System Settings")).toBeInTheDocument();
  });
});