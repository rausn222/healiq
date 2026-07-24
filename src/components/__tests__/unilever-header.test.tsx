import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, beforeEach, expect, vi } from "vitest";
import { UnileverHeader } from "../unilever-header";

vi.mock("lucide-react", async (importOriginal) => {
  const actual = await importOriginal<any>();

  return {
    ...actual,
     Bell: () => <span data-testid="icon-bell" />,
    User: () => <span data-testid="icon-user" />,
    BarChart3: () => <span data-testid="icon-chart" />,
  };
});

vi.mock("wouter", async (importOriginal) => {
  const actual = await importOriginal<any>();

  return {
    ...actual,
    useLocation: vi.fn(),
  };
});

vi.mock("@/controllers/useNetworkEntries", () => ({
    useNetworkEntries: () => ({
        userData: {
            data: {
                full_name: "John Doe",
                email: "john@example.com",
                roles: [{ role_name: "NETWORK_PLANNER" }],
                business_groups: [{ bg: "Foods", bg_lead: false }],
            },
        },
    }),
}));

vi.mock("@/controllers/useNotifications", () => ({
    useNotifications: () => ({
        notifications: [],
        unreadCount: 3,
        isLoading: false,
    }),
}));

const mockNavigate = vi.fn();

vi.mock("wouter", async (importOriginal) => {
  const actual = await importOriginal<any>();

  return {
    ...actual,
    useLocation: vi.fn(() => ["/dashboard", mockNavigate]),
  };
});

vi.mock("@/lib/constants", () => ({
    applicationRole: {
        networkPlanner: "NETWORK_PLANNER",
        bgLead: "BG Lead",
    },
    header: {
        homeLogoLabel: "Unilever",
        logoutLabel: "Logout",
        selfHealingMasterLabel: "SHM",
    },
    notification: {
        title: "Notifications",
        headerEmptyNotif: "No new",
        viewAll: "View All",
    },
}));

vi.mock("./subcomponents/NotificationList", () => ({
    default: () => <div data-testid="notification-list" />,
}));

vi.mock("./AppBreadcrumb", () => ({
    AppBreadcrumb: () => <div data-testid="breadcrumb" />,
}));

vi.mock("@radix-ui/react-dropdown-menu", () => ({
    DropdownMenu: ({ children }: any) => <div>{children}</div>,
    DropdownMenuTrigger: ({ children }: any) => <div>{children}</div>,
    DropdownMenuContent: ({ children }: any) => <div>{children}</div>,
    DropdownMenuItem: ({ children, onClick, ...props }: any) => (
        <button onClick={onClick} {...props}>
            {children}
        </button>
    ),
    DropdownMenuLabel: ({ children }: any) => <div>{children}</div>,
    DropdownMenuSeparator: () => <div />,
}));

describe("UnileverHeader", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(Storage.prototype, "clear");
        vi.spyOn(Storage.prototype, "removeItem");
    });

    const navItems = [
        { label: "Dashboard", path: "/dashboard" },
        { label: "Reports", path: "/reports" },
    ];

    it("renders header", () => {
        render(<UnileverHeader navItems={navItems} />);

        expect(screen.getByTestId("header")).toBeInTheDocument();
    });

    it("renders nav items", () => {
        render(<UnileverHeader navItems={navItems} />);

        expect(screen.getByTestId("nav-dashboard")).toBeInTheDocument();
        expect(screen.getByTestId("nav-reports")).toBeInTheDocument();
    });

    it("navigates when nav item clicked", () => {
        render(<UnileverHeader navItems={navItems} />);

        fireEvent.click(screen.getByTestId("nav-dashboard"));

        expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
    });

    it("shows notification badge when unreadCount > 0", () => {
        render(<UnileverHeader navItems={navItems} />);

        expect(screen.getByTestId("button-notifications")).toBeInTheDocument();
    });

    it("renders user info", () => {
        render(<UnileverHeader navItems={navItems} />);

        expect(screen.getByTestId("text-username")).toHaveTextContent("John Doe");
        expect(screen.getByTestId("text-useremail")).toHaveTextContent(
            "john@example.com"
        );
    });

    it("renders breadcrumb in non-minimal mode", () => {
        render(<UnileverHeader navItems={navItems} module="Network Planning" />);

        expect(screen.getByTestId("breadcrumb")).toBeInTheDocument();
    });
});
describe("handleLogout", () => {
    it("covers logout flow", () => {
        vi.spyOn(Storage.prototype, "clear");
        vi.spyOn(Storage.prototype, "removeItem");

        render(<UnileverHeader navItems={[]} />);
        fireEvent.click(screen.getByTestId("menu-logout"));

        expect(localStorage.clear).toHaveBeenCalled();
        expect(sessionStorage.clear).toHaveBeenCalled();

        expect(localStorage.removeItem).toHaveBeenCalledWith("id_token");
        expect(sessionStorage.removeItem).toHaveBeenCalledWith("moduleName");
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
    });

});