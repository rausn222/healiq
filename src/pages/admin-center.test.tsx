import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import AdminCenterPage from "./admin-center";

const navigateMock = vi.fn();

vi.mock("wouter", () => ({
  useLocation: () => ["", navigateMock],
}));

vi.mock("@/controllers/useNetworkEntries", () => ({
  useNetworkEntries: vi.fn(),
}));

vi.mock("@/components/unilever-header", () => ({
  UnileverHeader: () => <div data-testid="header" />,
}));

vi.mock("@/pages/reference-data", () => ({
  ReferenceDataContent: () => (
    <div data-testid="reference-data">Reference Data</div>
  ),
}));

vi.mock("@/pages/user-management", () => ({
  UserManagementContent: () => (
    <div data-testid="user-management">User Management</div>
  ),
}));

vi.mock("./integration-monitoring", () => ({
  IntegrationMonitoringContent: () => (
    <div data-testid="integration">Integration Monitoring</div>
  ),
}));

// import mocked hook
import { useNetworkEntries } from "@/controllers/useNetworkEntries";

const mockedHook = useNetworkEntries as any;

// -----------------------------
// Tests
// -----------------------------
describe("AdminCenterPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // Render basic page
  it("renders header and title", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByText(/admin center/i)).toBeInTheDocument();
  });

  // Default tab = reference-data
  it("renders reference data tab by default", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    expect(screen.getByTestId("reference-data")).toBeInTheDocument();
  });

  // Tab switching
  it("switches to user management tab", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    const tab = screen.getAllByText("User Management")[0]; // mobile/desktop duplicate
    fireEvent.click(tab);

    expect(screen.getByTestId("user-management")).toBeInTheDocument();
  });

  // Placeholder tabs
  it("renders system settings placeholder", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getAllByText("System Settings")[0]);

    expect(
      screen.getByText(/application configuration options/i)
    ).toBeInTheDocument();
  });

  it("renders security placeholder", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getAllByText("Security")[0]);

    expect(
      screen.getByText(/audit logs and access control/i)
    ).toBeInTheDocument();
  });

  // Integration tab
  it("renders integration monitoring tab", () => {
    mockedHook.mockReturnValue({
      userData: { data: { roles: [{ role_name: "Admin" }] } },
    });

    render(<AdminCenterPage />);

    fireEvent.click(screen.getAllByText("Integration Monitoring")[0]);

    expect(screen.getByTestId("integration")).toBeInTheDocument();
  });

  // Redirect if no admin role
  it("redirects non-admin users to /home", async () => {
    mockedHook.mockReturnValue({
      userData: {
        data: {
          roles: [{ role_name: "User" }],
        },
      },
    });

    render(<AdminCenterPage />);

    await waitFor(() => {
      expect(navigateMock).toHaveBeenCalledWith("/home");
    });
  });

  // Does NOT redirect if admin
  it("does not redirect admin users", async () => {
    mockedHook.mockReturnValue({
      userData: {
        data: {
          roles: [{ role_name: "Admin" }],
        },
      },
    });

    render(<AdminCenterPage />);

    await waitFor(() => {
      expect(navigateMock).not.toHaveBeenCalled();
    });
  });

  // Edge case: no userData
  it("does not crash when userData is undefined", () => {
    mockedHook.mockReturnValue({
      userData: null,
    });

    render(<AdminCenterPage />);

    expect(screen.getByText(/admin center/i)).toBeInTheDocument();
  });
});
