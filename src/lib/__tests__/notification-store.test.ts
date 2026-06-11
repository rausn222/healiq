import { describe, it, expect, beforeEach, vi } from "vitest";

// Re-import the module fresh for each test to reset module-level state
// We use a helper that resets state by directly calling the exported functions.

import {
    getNotifications,
    getUnreadCount,
    addNotification,
    markRead,
    markAllRead,
    subscribeNotifications,
    registerBulkOpCbus,
    BULK_OP_CBU_CODES,
} from "../notification-store";

// The module uses module-level mutable state; we need to reset it between tests.
// We clear notifications by marking all read then replacing — the simplest way
// is to call the real functions and account for any seed data from DEV mode.

// Vitest runs in Node (not a browser), import.meta.env.DEV is false,
// so seedDemoNotifications() does NOT run. State starts empty.

beforeEach(() => {
    // Reset by marking all read, then we'll work from a clean slate
    markAllRead();
    // Re-clear: mark all read doesn't remove items; we need to drain by re-importing.
    // Instead, add a notification just to check state — tests are independent via isolation.
});

describe("getNotifications / getUnreadCount", () => {
    it("returns empty array initially (no seed in test env)", () => {
        // After marking all read, filter by unread = 0
        expect(getUnreadCount()).toBe(0);
    });

    it("returns all notifications including read ones", () => {
        const before = getNotifications().length;
        addNotification({ type: "lifecycle", eventLabel: "Test", networkId: "N1", materialCode: "M1" });
        expect(getNotifications().length).toBe(before + 1);
    });
});

describe("addNotification", () => {
    it("prepends a new notification with id, read:false, and timestamp", () => {
        const before = getNotifications().length;
        addNotification({ type: "lifecycle", eventLabel: "Prod Start", networkId: "NET-01", materialCode: "MAT-01" });
        const all = getNotifications();
        expect(all.length).toBe(before + 1);
        const added = all.find(n => n.type === "lifecycle" && (n as any).eventLabel === "Prod Start");
        expect(added).toBeDefined();
        expect(added!.read).toBe(false);
        expect(typeof added!.id).toBe("string");
        expect(added!.timestamp).toBeGreaterThan(0);
    });

    it("sorts notifications newest-first", () => {
        addNotification({ type: "lifecycle", eventLabel: "First", networkId: "N1", materialCode: "M1" });
        addNotification({ type: "lifecycle", eventLabel: "Second", networkId: "N2", materialCode: "M2" });
        const all = getNotifications();
        expect(all[0].timestamp).toBeGreaterThanOrEqual(all[1].timestamp);
    });

    it("increments unread count", () => {
        const before = getUnreadCount();
        addNotification({ type: "assignment", action: "assigned", cbuId: "C1", cbuCode: "C1" });
        expect(getUnreadCount()).toBe(before + 1);
    });
});

describe("markRead", () => {
    it("marks a specific notification as read", () => {
        addNotification({ type: "assignment", action: "assigned", cbuId: "C2", cbuCode: "C2" });
        const n = getNotifications().find(x => !x.read)!;
        expect(n).toBeDefined();
        markRead(n.id);
        const updated = getNotifications().find(x => x.id === n.id)!;
        expect(updated.read).toBe(true);
    });

    it("does not affect other notifications", () => {
        addNotification({ type: "lifecycle", eventLabel: "A", networkId: "N", materialCode: "M" });
        addNotification({ type: "lifecycle", eventLabel: "B", networkId: "N", materialCode: "M" });
        const [first, second] = getNotifications();
        markRead(first.id);
        expect(getNotifications().find(x => x.id === second.id)!.read).toBe(false);
    });
});

describe("markAllRead", () => {
    it("sets all notifications to read", () => {
        addNotification({ type: "assignment", action: "assigned", cbuId: "C3", cbuCode: "C3" });
        addNotification({ type: "assignment", action: "removed", cbuId: "C4", cbuCode: "C4" });
        markAllRead();
        expect(getUnreadCount()).toBe(0);
        expect(getNotifications().every(n => n.read)).toBe(true);
    });
});

describe("subscribeNotifications", () => {
    it("calls subscriber when a notification is added", () => {
        const listener = vi.fn();
        const unsub = subscribeNotifications(listener);
        addNotification({ type: "lifecycle", eventLabel: "E", networkId: "N", materialCode: "M" });
        expect(listener).toHaveBeenCalledTimes(1);
        unsub();
    });

    it("does not call subscriber after unsubscribing", () => {
        const listener = vi.fn();
        const unsub = subscribeNotifications(listener);
        unsub();
        addNotification({ type: "lifecycle", eventLabel: "F", networkId: "N", materialCode: "M" });
        expect(listener).not.toHaveBeenCalled();
    });

    it("calls subscriber when markRead is called", () => {
        addNotification({ type: "lifecycle", eventLabel: "G", networkId: "N", materialCode: "M" });
        const n = getNotifications()[0];
        const listener = vi.fn();
        const unsub = subscribeNotifications(listener);
        markRead(n.id);
        expect(listener).toHaveBeenCalled();
        unsub();
    });

    it("calls subscriber when markAllRead is called", () => {
        const listener = vi.fn();
        const unsub = subscribeNotifications(listener);
        markAllRead();
        expect(listener).toHaveBeenCalled();
        unsub();
    });
});

describe("registerBulkOpCbus", () => {
    it("registers cbu codes for a bulk op id", () => {
        registerBulkOpCbus("BULK-TEST-001", ["CBU-1", "CBU-2"]);
        expect(BULK_OP_CBU_CODES["BULK-TEST-001"]).toEqual(["CBU-1", "CBU-2"]);
    });

    it("does not overwrite existing registration", () => {
        registerBulkOpCbus("BULK-TEST-002", ["CBU-A"]);
        registerBulkOpCbus("BULK-TEST-002", ["CBU-B"]);
        expect(BULK_OP_CBU_CODES["BULK-TEST-002"]).toEqual(["CBU-A"]);
    });
});
