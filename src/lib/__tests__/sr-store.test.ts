import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies before importing the module
vi.mock("@/lib/queryClient", () => ({
    queryClient: { invalidateQueries: vi.fn() },
    apiRequest: vi.fn().mockResolvedValue({}),
}));

vi.mock("./notification-store", () => ({
    addNotification: vi.fn(),
}));

import {
    SR_TYPE_META,
    CBU_SR_TYPES,
    REJECTION_REASONS,
    formatNow,
    mapBackendSrToFrontend,
    getRequests,
    getRequest,
    getBpStatusOverrides,
    getChannelOverrides,
    getSourcingOverrides,
    getBpDates,
    addRequest,
    setBpStatusOverride,
    subscribe,
} from "../sr-store";

// ─── Constants ────────────────────────────────────────────────────────────────

describe("SR_TYPE_META", () => {
    it("has entries for all 4 SR types", () => {
        expect(Object.keys(SR_TYPE_META)).toHaveLength(4);
        expect(SR_TYPE_META["basepack-status-change"]).toBeDefined();
        expect(SR_TYPE_META["geo-extension"]).toBeDefined();
        expect(SR_TYPE_META["channel-extension"]).toBeDefined();
        expect(SR_TYPE_META["sourcing-amendment"]).toBeDefined();
    });

    it("each entry has label, description, and colorClass", () => {
        for (const meta of Object.values(SR_TYPE_META)) {
            expect(meta.label).toBeTruthy();
            expect(meta.description).toBeTruthy();
            expect(meta.colorClass).toBeTruthy();
        }
    });
});

describe("CBU_SR_TYPES", () => {
    it("contains geo, channel, and sourcing types", () => {
        expect(CBU_SR_TYPES).toContain("geo-extension");
        expect(CBU_SR_TYPES).toContain("channel-extension");
        expect(CBU_SR_TYPES).toContain("sourcing-amendment");
        expect(CBU_SR_TYPES).not.toContain("basepack-status-change");
    });
});

describe("REJECTION_REASONS", () => {
    it("is a non-empty array of strings", () => {
        expect(Array.isArray(REJECTION_REASONS)).toBe(true);
        expect(REJECTION_REASONS.length).toBeGreaterThan(0);
        REJECTION_REASONS.forEach(r => expect(typeof r).toBe("string"));
    });
});

// ─── formatNow ────────────────────────────────────────────────────────────────

describe("formatNow", () => {
    it("returns a non-empty string", () => {
        const result = formatNow();
        expect(typeof result).toBe("string");
        expect(result.length).toBeGreaterThan(0);
    });
});

// ─── mapBackendSrToFrontend ───────────────────────────────────────────────────

describe("mapBackendSrToFrontend", () => {
    const raw = {
        id: "sr-1",
        srType: "basepack-status-change",
        basepackCode: "BP-001",
        basepackName: "Test Pack",
        targetStatus: "Active Pack",
        mstnCoverageAtRaise: 90,
        criteriaMetAtRaise: true,
        materials: [],
        brand: "Dove",
        businessGroup: "PCBU",
        raisedBy: "user@test.com",
        createdAt: "2024-01-01T10:00:00Z",
        approvers: [
            {
                label: "BG Lead",
                subLabel: "Approver 1",
                assignedTo: "lead@test.com",
                status: "pending",
                actionedAt: null,
            },
        ],
        status: "pending",
    };

    it("maps id, srType, brand, bg", () => {
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.id).toBe("sr-1");
        expect(sr.srType).toBe("basepack-status-change");
        expect(sr.brand).toBe("Dove");
        expect(sr.bg).toBe("PCBU");
    });

    it("maps basepackCode from basepackCode", () => {
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.basepackCode).toBe("BP-001");
    });

    it("falls back to basepakCode if basepackCode is missing", () => {
        const sr = mapBackendSrToFrontend({ ...raw, basepackCode: undefined, basepakCode: "BP-ALT" });
        expect(sr.basepackCode).toBe("BP-ALT");
    });

    it("maps mstnCoverage and criteriaMetAtRaise", () => {
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.mstnCoverage).toBe(90);
        expect(sr.criteriaMetAtRaise).toBe(true);
    });

    it("maps overallStatus", () => {
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.overallStatus).toBe("pending");
    });

    it("maps approvers array", () => {
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.approvers).toHaveLength(1);
        expect(sr.approvers[0].label).toBe("BG Lead");
        expect(sr.approvers[0].status).toBe("pending");
    });

    it("defaults arrays to [] when undefined on backend", () => {
        const sr = mapBackendSrToFrontend({ ...raw, addedGeos: undefined, addedChannels: undefined });
        expect(sr.addedGeos).toEqual([]);
        expect(sr.addedChannels).toEqual([]);
    });
});

// ─── Module-level store getters ───────────────────────────────────────────────

describe("store getters (initial state)", () => {
    it("getRequests returns an array", () => {
        expect(Array.isArray(getRequests())).toBe(true);
    });

    it("getRequest returns undefined for unknown id", () => {
        expect(getRequest("does-not-exist")).toBeUndefined();
    });

    it("getBpStatusOverrides returns an object", () => {
        expect(typeof getBpStatusOverrides()).toBe("object");
    });

    it("getChannelOverrides returns an object", () => {
        expect(typeof getChannelOverrides()).toBe("object");
    });

    it("getSourcingOverrides returns an object", () => {
        expect(typeof getSourcingOverrides()).toBe("object");
    });

    it("getBpDates returns an object", () => {
        expect(typeof getBpDates()).toBe("object");
    });
});

// ─── subscribe / notify ───────────────────────────────────────────────────────

describe("subscribe", () => {
    it("returns an unsubscribe function", () => {
        const cb = vi.fn();
        const unsub = subscribe(cb);
        expect(typeof unsub).toBe("function");
        unsub();
    });

    it("notifies listener when setBpStatusOverride is called", () => {
        const cb = vi.fn();
        const unsub = subscribe(cb);
        setBpStatusOverride("BP-X", "Active");
        expect(cb).toHaveBeenCalled();
        unsub();
    });

    it("does not notify after unsubscribing", () => {
        const cb = vi.fn();
        const unsub = subscribe(cb);
        unsub();
        setBpStatusOverride("BP-Y", "Inactive");
        expect(cb).not.toHaveBeenCalled();
    });
});

// ─── setBpStatusOverride ──────────────────────────────────────────────────────

describe("setBpStatusOverride", () => {
    it("updates the bp status overrides map", () => {
        setBpStatusOverride("BP-TEST", "Active Pack");
        expect(getBpStatusOverrides()["BP-TEST"]).toBe("Active Pack");
    });
});
