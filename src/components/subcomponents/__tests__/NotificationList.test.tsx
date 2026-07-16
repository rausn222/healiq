import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import NotificationsList from "../NotificationList";

/* ======================
   MOCKS
====================== */
vi.mock("@/helpers/notifications/notifications-helper", () => ({
    getNotificationBgColor: vi.fn(() => "bg-test"),
    getNotificationIcon: vi.fn(() => <span data-testid="icon" />),
    relativeTime: vi.fn(() => "1h ago"),
}));

vi.mock("@/lib/constants", () => ({
    notification: {
        loadingNotifications: "Loading...",
        emptyNotif: "No notifications",
    },
}));

vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.join(" "),
}));

describe("NotificationList", () => {
    it("renders loading state", () => {
        render(<NotificationsList isLoading={true} notifications={[]} />);

        expect(screen.getByText("Loading...")).toBeInTheDocument();
    });
    it("renders empty state when no notifications", () => {
        render(<NotificationsList isLoading={false} notifications={[]} />);

        expect(screen.getByText("No notifications")).toBeInTheDocument();
    });
    it("renders up to 5 notifications only", () => {
        const notifications = Array.from({ length: 7 }).map((_, i) => ({
            notification_id: i,
            title: `Title ${i}`,
            body: `Body ${i}`,
            created_at: "2024-01-01",
            category: "info",
            is_read: true,
        }));

        render(
            <NotificationsList isLoading={false} notifications={notifications} />
        );
        expect(screen.getAllByText(/Title/)).toHaveLength(5);
    });
    it("renders notification details correctly", () => {
        const notifications = [
            {
                notification_id: 1,
                title: "Test Title",
                body: "Test Body",
                created_at: "2024-01-01",
                category: "info",
                is_read: true,
            },
        ];

        render(
            <NotificationsList isLoading={false} notifications={notifications} />
        );

        expect(screen.getByText("Test Title")).toBeInTheDocument();
        expect(screen.getByText("Test Body")).toBeInTheDocument();
        expect(screen.getByText("1h ago")).toBeInTheDocument();

        // icon rendered
        expect(screen.getByTestId("icon")).toBeInTheDocument();
    });
    it("shows unread indicator when notification is unread", () => {
        const notifications = [
            {
                notification_id: 1,
                title: "Unread",
                body: "Body",
                created_at: "2024",
                category: "info",
                is_read: false,
            },
        ];

        const { container } = render(
            <NotificationsList isLoading={false} notifications={notifications} />
        );

        // dot indicator (blue dot)
        expect(container.querySelector(".bg-blue-500")).toBeInTheDocument();
    });
    it("does not show unread indicator for read notification", () => {
        const notifications = [
            {
                notification_id: 1,
                title: "Read",
                body: "Body",
                created_at: "2024",
                category: "info",
                is_read: true,
            },
        ];

        const { container } = render(
            <NotificationsList isLoading={false} notifications={notifications} />
        );

        expect(container.querySelector(".bg-blue-500")).not.toBeInTheDocument();
    });
})