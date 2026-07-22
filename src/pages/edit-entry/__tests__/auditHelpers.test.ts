import { describe, it, expect, vi, afterEach } from "vitest";
import {
    getAuditActionDescription,
    getRelativeTime,
    renderPresentableValue,
} from "../auditHelpers";

// ─── getAuditActionDescription ────────────────────────────────────────────────

describe("getAuditActionDescription", () => {
    it("maps known keys to human-readable strings", () => {
        expect(getAuditActionDescription("sourcing_matrix_depot_added")).toBe("added Depot to Sourcing Matrix");
        expect(getAuditActionDescription("sourcing_matrix_depot_removed")).toBe("removed Depot from Sourcing Matrix");
        expect(getAuditActionDescription("distribution_channel_added")).toBe("added Distribution Channel");
        expect(getAuditActionDescription("distribution_channel_removed")).toBe("removed Distribution Channel");
        expect(getAuditActionDescription("distribution_depot_added")).toBe("added Distribution Depot");
        expect(getAuditActionDescription("distribution_depot_removed")).toBe("removed Distribution Depot");
        expect(getAuditActionDescription("sourcing_matrix")).toBe("updated the Sourcing Matrix");
        expect(getAuditActionDescription("distribution")).toBe("updated the Distribution");
        expect(getAuditActionDescription("end_date")).toBe("changed the End Date");
        expect(getAuditActionDescription("start_date")).toBe("changed the Start Date");
        expect(getAuditActionDescription("network_change_date")).toBe("changed the Network Change Date");
        expect(getAuditActionDescription("status")).toBe("changed the Status");
        expect(getAuditActionDescription("draft_saved")).toBe("Saved Draft");
        expect(getAuditActionDescription("assigned_person_email")).toBe("changed the Assigned Person");
        expect(getAuditActionDescription("assigned_person")).toBe("changed the Assigned Person");
        expect(getAuditActionDescription("finance_inputs")).toBe("changed the Finance Inputs");
        expect(getAuditActionDescription("ftr_approved")).toBe("added the images to FTR");
        expect(getAuditActionDescription("copy_from_resource_code")).toBe("changed the Copy From Resource Code");
        expect(getAuditActionDescription("predecessor_code")).toBe("changed the Predecessor Code");
    });

    it("returns the raw type for unknown keys", () => {
        expect(getAuditActionDescription("some_unknown_key")).toBe("some_unknown_key");
        expect(getAuditActionDescription("")).toBe("");
    });
});

// ─── getRelativeTime ──────────────────────────────────────────────────────────

describe("getRelativeTime", () => {
    afterEach(() => vi.useRealTimers());

    it("returns 'just now' for < 1 minute ago", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-01T10:00:30Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("just now");
    });

    it("returns 'a minute ago' for exactly 1 minute", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-01T10:01:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("a minute ago");
    });

    it("returns 'N minutes ago' for < 1 hour", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-01T10:45:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("45 minutes ago");
    });

    it("returns 'an hour ago' for exactly 1 hour", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-01T11:00:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("an hour ago");
    });

    it("returns 'N hours ago' for < 1 day", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-01T16:00:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("6 hours ago");
    });

    it("returns 'yesterday' for exactly 1 day ago", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-02T10:00:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("yesterday");
    });

    it("returns 'N days ago' for 2–7 days", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-05T10:00:00Z"));
        expect(getRelativeTime("2024-06-01T10:00:00Z")).toBe("4 days ago");
    });

    it("returns a formatted date for > 7 days (same year)", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2024-06-20T10:00:00Z"));
        const result = getRelativeTime("2024-06-01T10:00:00Z");
        expect(result).toMatch(/\d{1,2}/); // day number present
        expect(result).not.toContain("ago");
    });

    it("includes year in formatted date when different year", () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2025-01-20T10:00:00Z"));
        const result = getRelativeTime("2024-06-01T10:00:00Z");
        expect(result).toContain("2024");
    });
});

// ─── renderPresentableValue ───────────────────────────────────────────────────

describe("renderPresentableValue", () => {
    it("returns '—' for null", () => {
        expect(renderPresentableValue(null)).toBe("—");
    });

    it("returns '—' for undefined", () => {
        expect(renderPresentableValue(undefined)).toBe("—");
    });

    it("returns string representation for plain strings", () => {
        expect(renderPresentableValue("hello")).toBe("hello");
    });

    it("returns string representation for numbers", () => {
        expect(renderPresentableValue(42)).toBe("42");
    });

    it("joins a plain JSON array of primitives with comma", () => {
        expect(renderPresentableValue('["a","b","c"]')).toBe("a, b, c");
    });

    it("renders a distribution array (has 'cluster' key) as React node", () => {
        const val = JSON.stringify([
            { cluster: "North", depots: ["DEL", "AGR"], channels: [] },
        ]);
        const result = renderPresentableValue(val);
        // React element returned — should be an object with type property
        expect(typeof result).toBe("object");
        expect(result).not.toBeNull();
    });

    it("renders a plain JSON object as a readable key/value block", () => {
        const obj = { mrp: "100", price_off: "1", price_off_type: "Percentage" };
        const result = renderPresentableValue(JSON.stringify(obj));
        expect(typeof result).toBe("object");
        expect(result).not.toBeNull();
    });

    it("renders only image names for FTR image payloads", () => {
        const value = JSON.stringify([
            { image_name: "Screenshot 1.png", image_link: "cbu-images/one" },
            { image_name: "Screenshot 2.png", image_link: "cbu-images/two" },
        ]);

        expect(renderPresentableValue(value)).toBe("Screenshot 1.png, Screenshot 2.png");
    });

    it("returns the raw string when JSON.parse throws", () => {
        expect(renderPresentableValue("[invalid json")).toBe("[invalid json");
    });
});
