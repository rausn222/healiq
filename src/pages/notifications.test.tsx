import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import NotificationsPage, { ApproverRow } from "./notifications";
import { useNotifications } from '@/controllers/useNotifications';
import type { ApproverStep } from "@/lib/sr-store";
import { typeBadgeClass, TypeIcon, typeIconColor } from "@/helpers/notifications/notifications-helper";

/* ──────────────────── Mocks ──────────────────── */

vi.mock("@/components/unilever-header", () => ({
    UnileverHeader: () => <div data-testid="mock-header" />,
}));

vi.mock("@/controllers/useNotifications", () => ({
    useNotifications: vi.fn(),
}));

/* ──────────────────── Test Data ──────────────────── */

const mockNotifications = [
    {
        notification_id: 1,
        title: "Bulk update completed",
        body: "5 CBUs updated",
        category: "bulk",
        is_read: false,
        created_at: new Date().toISOString(),
        cbu_code: "CBU001",
        email_dispatch_status: "sent",
    },
    {
        notification_id: 2,
        title: "Assignment changed",
        body: "Planner updated",
        category: "assignment",
        is_read: true,
        created_at: new Date().toISOString(),
        cbu_code: "CBU002",
        email_dispatch_status: "sent",
    },
];

/* ──────────────────── Tests ──────────────────── */

describe("NotificationsPage", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("renders loading state", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [],
            isLoading: true,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        expect(screen.getByTestId("mock-header")).toBeInTheDocument();
    });

    it("renders unread notifications and header count", () => {

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: mockNotifications,
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });
        render(<NotificationsPage />);

        expect(screen.getByTestId("text-page-title")).toHaveTextContent(
            "Notifications"
        );

        // unread badge text
        expect(
            screen.getByText("1 unread notification")
        ).toBeInTheDocument();

        // unread dot visible
        expect(
            screen.getByTestId("dot-unread-1")
        ).toBeInTheDocument();
    });

    it("renders notification rows", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        expect(
            screen.getByTestId("notification-row-1")
        ).toBeInTheDocument();

        expect(
            screen.getByTestId("text-notification-title-1")
        ).toHaveTextContent("Bulk update completed");
    });

    it("marks notification as read when clicked", () => {
        const markRead = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: mockNotifications, // unread notification_id: 1
            isLoading: false,
            handleMarkRead: markRead,
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        // make sure the row exists first
        const row = screen.getByTestId("notification-row-1");
        expect(row).toBeInTheDocument();

        // then click the button
        fireEvent.click(
            screen.getByTestId("button-expand-1")
        );

        expect(markRead).toHaveBeenCalledWith(1);
    });

    it("filters notifications using search", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
                {
                    notification_id: 2,
                    title: "Assignment changed",
                    body: "Planner updated",
                    category: "assignment",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU002",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        fireEvent.change(
            screen.getByTestId("input-notification-search"),
            { target: { value: "Planner" } }
        );

        // result remains
        expect(
            screen.getByTestId("text-notification-title-2")
        ).toHaveTextContent("Assignment changed");

        // other result filtered out
        expect(
            screen.queryByTestId("text-notification-title-1")
        ).not.toBeInTheDocument();
    });

    it("filters by category", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
                {
                    notification_id: 2,
                    title: "Assignment changed",
                    body: "Planner updated",
                    category: "assignment",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU002",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        fireEvent.click(
            screen.getByTestId("filter-category-bulk")
        );

        // bulk notification visible
        expect(
            screen.getByTestId("text-notification-title-1")
        ).toHaveTextContent("Bulk update completed");

        // non‑bulk filtered out
        expect(
            screen.queryByTestId("text-notification-title-2")
        ).not.toBeInTheDocument();
    });

    it("shows empty state when no notifications match filters", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        fireEvent.change(
            screen.getByTestId("input-notification-search"),
            { target: { value: "nonexistent" } }
        );

        expect(
            screen.getByText("No notifications match your filters")
        ).toBeInTheDocument();
    });

    it("renders and handles mark-all-as-read", () => {
        const markAll = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false, // unread - button appears
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: markAll,
        });

        render(<NotificationsPage />);

        //button exists 
        fireEvent.click(
            screen.getByTestId("button-mark-all-read")
        );

        expect(markAll).toHaveBeenCalled();
    });
    it("opens impacted CBUs dialog when View impacted CBUs is clicked", () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                    payload: {
                        cbus: [
                            {
                                cbu_code: "CBU100",
                                brand: "Brand A",
                                business_group: "BG1",
                                status: "Active",
                            },
                        ],
                        batch_id: "BATCH1",
                        cbu_count: 1,
                        new_planner_email: "new@hul.com",
                    },
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        // Click the button that triggers handleViewCBUs
        fireEvent.click(
            screen.getByTestId("button-view-impacted-1")
        );

        // Dialog opens - proves function executed
        expect(
            screen.getByText(/Bulk Operation:/i)
        ).toBeInTheDocument();

        expect(
            screen.getByText("CBU100")
        ).toBeInTheDocument();
    });
    it("closes impacted CBUs dialog when dialog is closed", async () => {
        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                    payload: {
                        cbus: [
                            {
                                cbu_code: "CBU100",
                                brand: "Brand A",
                                business_group: "BG1",
                                status: "Active",
                            },
                        ],
                        batch_id: "BATCH1",
                        cbu_count: 1,
                        new_planner_email: "new@hul.com",
                    },
                },
            ],
            isLoading: false,
            handleMarkRead: vi.fn(),
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        // Open the dialog first (covers handleViewCBUs)
        fireEvent.click(
            screen.getByTestId("button-view-impacted-1")
        );

        // Ensure dialog is open
        expect(
            screen.getByText(/Bulk Operation:/i)
        ).toBeInTheDocument();

        // Close the dialog (ESC key triggers onOpenChange → onClose)
        fireEvent.keyDown(document, { key: "Escape" });

        // Dialog closed → handleCloseDialog executed
        await waitFor(() => {
            expect(
                screen.queryByText(/Bulk Operation:/i)
            ).not.toBeInTheDocument();
        });
    });
});


describe("typeBadgeClass", () => {
    it("covers all cases", () => {
        expect(typeBadgeClass("lifecycle")).toContain("bg-violet-100");
        expect(typeBadgeClass("bulk")).toContain("bg-indigo-100");
        expect(typeBadgeClass("assignment")).toContain("bg-emerald-100");
        expect(typeBadgeClass("finance")).toContain("bg-amber-100");
        expect(typeBadgeClass(undefined)).toContain("bg-muted");
    });
});

describe("typeIconColor", () => {
    it("covers all cases", () => {
        expect(typeIconColor("lifecycle")).toContain("text-violet-600");
        expect(typeIconColor("bulk")).toContain("text-indigo-600");
        expect(typeIconColor("assignment")).toContain("text-emerald-600");
        expect(typeIconColor("finance")).toContain("text-amber-600");
        expect(typeIconColor(undefined)).toContain("text-muted-foreground");
    });
});


const base = {
    notification_id: 1,
    title: "Test",
    body: "Test",
    is_read: false,
    created_at: new Date().toISOString(),
    cbu_code: "CBU001",
    email_dispatch_status: "sent",
};

describe("TypeIcon", () => {
    it("covers all icon cases", () => {
        render(<TypeIcon n={{ ...base, category: "lifecycle" }} />);
        render(<TypeIcon n={{ ...base, category: "bulk" }} />);
        render(<TypeIcon n={{ ...base, category: "assignment" }} />);
        render(<TypeIcon n={{ ...base, category: "finance" }} />);
        render(<TypeIcon n={{ ...base, category: undefined }} />);
    });
});

const baseApprover = (overrides: Partial<ApproverStep>): ApproverStep => ({
    label: "Line Manager",
    assignedTo: "John Doe",
    status: "pending",
    ...overrides,
});

describe("ApproverRow", () => {
    it("renders Approved state", () => {
        render(
            <ApproverRow
                approver={baseApprover({ status: "approved" })}
                index={0}
            />
        );

        expect(screen.getByText("Approved")).toBeInTheDocument();
        expect(screen.getByTestId("approver-status-0")).toHaveClass(
            "text-emerald-600"
        );
    });

    it("renders Rejected state with reason", () => {
        render(
            <ApproverRow
                approver={baseApprover({
                    status: "rejected",
                    rejectionReason: "Invalid data",
                })}
                index={1}
            />
        );

        expect(screen.getByText("Rejected")).toBeInTheDocument();
        expect(screen.getByText("Invalid data")).toBeInTheDocument();
        expect(screen.getByTestId("approver-status-1")).toHaveClass(
            "text-red-500"
        );
    });

    it("renders Pending state", () => {
        render(
            <ApproverRow
                approver={baseApprover({ status: "pending" })}
                index={2}
            />
        );

        expect(screen.getByText("Pending")).toBeInTheDocument();
    });

    it("renders Waiting state", () => {
        render(
            <ApproverRow
                approver={baseApprover({ status: "waiting" as any })}
                index={3}
            />
        );

        expect(screen.getByText("Waiting")).toBeInTheDocument();
        expect(screen.getByTestId("approver-status-3")).toHaveClass(
            "text-muted-foreground/60"
        );
    });

    it("renders actedAt timestamp when present", () => {
        render(
            <ApproverRow
                approver={baseApprover({
                    status: "approved",
                    actedAt: "2025-01-01",
                })}
                index={4}
            />
        );

        expect(screen.getByText("2025-01-01")).toBeInTheDocument();
    });

    it("falls back to label when assignedTo is missing", () => {
        render(
            <ApproverRow
                approver={baseApprover({
                    assignedTo: undefined,
                    label: "Finance Manager",
                })}
                index={5}
            />
        );

        expect(screen.getAllByText("Finance Manager")).toHaveLength(2);
    });
});

describe("NotificationRow handleKeyDown", () => {
    it("calls onMarkRead when Enter is pressed on unread notification", () => {
        const markRead = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false, // unread
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: markRead,
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        //enforce Inbox
        fireEvent.click(screen.getByTestId("tab-inbox"));

        // ASSERT BEFORE INTERACTING (important)
        const button = screen.getByTestId("button-expand-1");
        expect(button).toBeInTheDocument();

        fireEvent.keyDown(button, { key: "Enter" });

        expect(markRead).toHaveBeenCalledWith(1);
    });

    it("calls onMarkRead when Space key is pressed on unread notification", () => {
        const markRead = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: markRead,
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        const button = screen.getByTestId("button-expand-1");

        fireEvent.keyDown(button, { key: " " });

        expect(markRead).toHaveBeenCalledWith(1);
    });

    it("does NOT call onMarkRead when notification is already read", () => {
        const markRead = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Assignment changed",
                    body: "Planner updated",
                    category: "assignment",
                    is_read: true, // read
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU002",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: markRead,
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        // SWITCH TO READ TAB (required)
        fireEvent.click(screen.getByTestId("tab-read"));

        const button = screen.getByTestId("button-expand-1");
        expect(button).toBeInTheDocument();

        fireEvent.keyDown(button, { key: "Enter" });
        fireEvent.keyDown(button, { key: " " });

        // ensure NOT called
        expect(markRead).not.toHaveBeenCalled();
    });


    it("does NOT call onMarkRead for other keys", () => {
        const markRead = vi.fn();

        (useNotifications as vi.Mock).mockReturnValue({
            notifications: [
                {
                    notification_id: 1,
                    title: "Bulk update completed",
                    body: "5 CBUs updated",
                    category: "bulk",
                    is_read: false,
                    created_at: new Date().toISOString(),
                    cbu_code: "CBU001",
                    email_dispatch_status: "sent",
                },
            ],
            isLoading: false,
            handleMarkRead: markRead,
            handleMarkAllRead: vi.fn(),
        });

        render(<NotificationsPage />);

        const button = screen.getByTestId("button-expand-1");

        fireEvent.keyDown(button, { key: "Escape" });
        fireEvent.keyDown(button, { key: "ArrowDown" });

        expect(markRead).not.toHaveBeenCalled();
    });
});
