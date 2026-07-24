import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import NotificationRow from "../NotificationRow";

/* ======================
   MOCKS
====================== */
vi.mock("@/helpers/notifications/notifications-helper", () => ({
    categoryLabel: vi.fn(() => "Category"),
    relativeTime: vi.fn(() => "1h ago"),
    typeBadgeClass: vi.fn(() => "badge-class"),
    TypeIcon: () => <span data-testid="type-icon" />,
}));

vi.mock("@/lib/utils", () => ({
    cn: (...args: any[]) => args.join(" "),
}));

vi.mock("@/lib/constants", () => ({
    notification: {
        viewImpactedCbus: "View CBUs",
    },
}));
const createNotification = (overrides = {}) => ({
    notification_id: 1,
    title: "Test Title",
    body: "Test Body",
    created_at: "2024-01-01",
    category: "assignment",
    is_read: false,
    email_dispatch_status: "SENT",
    ...overrides,
});
describe("NotificationRow", () => {
    it("renders notification content", () => {
        const n = createNotification();

        render(
            <NotificationRow
                n={n}
                onMarkRead={vi.fn()}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        expect(screen.getByText("Test Title")).toBeInTheDocument();
        expect(screen.getByText("1h ago")).toBeInTheDocument();
        expect(screen.getByTestId("type-icon")).toBeInTheDocument();
    });
    it("calls onMarkRead when clicked and unread", () => {
        const onMarkRead = vi.fn();
        const n = createNotification({ is_read: false });

        render(
            <NotificationRow
                n={n}
                onMarkRead={onMarkRead}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        fireEvent.click(screen.getByTestId("button-expand-1"));

        expect(onMarkRead).toHaveBeenCalledWith(1);
    });
    it("does not call onMarkRead if already read", () => {
        const onMarkRead = vi.fn();
        const n = createNotification({ is_read: true });

        render(
            <NotificationRow
                n={n}
                onMarkRead={onMarkRead}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        fireEvent.click(screen.getByTestId("button-expand-1"));

        expect(onMarkRead).not.toHaveBeenCalled();
    });
    it("calls onMarkRead on Enter key", () => {
        const onMarkRead = vi.fn();
        const n = createNotification({ is_read: false });

        render(
            <NotificationRow
                n={n}
                onMarkRead={onMarkRead}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        fireEvent.keyDown(screen.getByTestId("button-expand-1"), {
            key: "Enter",
        });

        expect(onMarkRead).toHaveBeenCalled();
    });
    it("shows unread dot when notification is unread", () => {
        const n = createNotification({ is_read: false });

        render(
            <NotificationRow
                n={n}
                onMarkRead={vi.fn()}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        expect(screen.getByTestId("dot-unread-1")).toBeInTheDocument();
    });
    it("renders bulk category button and triggers onViewCBUs", () => {
        const onViewCBUs = vi.fn();
        const n = createNotification({ category: "bulk" });

        render(
            <NotificationRow
                n={n}
                onMarkRead={vi.fn()}
                onViewCBUs={onViewCBUs}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        const btn = screen.getByTestId("button-view-impacted-1");

        expect(btn).toBeInTheDocument();

        fireEvent.click(btn);

        expect(onViewCBUs).toHaveBeenCalledWith(n);
    });
    it("renders lifecycle category content", () => {
        const n = createNotification({
            category: "lifecycle",
            email_dispatch_status: "DELIVERED",
        });

        render(
            <NotificationRow
                n={n}
                onMarkRead={vi.fn()}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        expect(
            screen.getByText(/Email Status:/)
        ).toBeInTheDocument();
        expect(
            screen.getByText("DELIVERED")
        ).toBeInTheDocument();
    });
    it("renders assignment category body", () => {
        const n = createNotification({ category: "assignment" });

        render(
            <NotificationRow
                n={n}
                onMarkRead={vi.fn()}
                onViewCBUs={vi.fn()}
                isExpanded={false}
                onToggleExpand={vi.fn()}
                isInbox={true}
            />
        );

        const bodies = screen.getAllByText("Test Body");

        expect(bodies.length).toBeGreaterThan(0);
    });

})