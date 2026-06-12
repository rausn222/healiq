import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";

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
    approveStep,
    rejectStep,
    setBpStatusOverride,
    subscribe,
    useSrStore,
    type ServiceRequest,
} from "../sr-store";
import { apiRequest } from "../queryClient";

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

// ─── mapBackendSrToFrontend: actedAt branch (line 138) ───────────────────────

describe("mapBackendSrToFrontend approver actedAt branch", () => {
    it("maps actedAt to formatted string when present", () => {
        const raw = {
            id: "sr-2",
            srType: "geo-extension",
            basepackCode: "BP-002",
            basepackName: "Pack 2",
            brand: "Lifebuoy",
            businessGroup: "HC",
            raisedBy: "x@test.com",
            createdAt: "2024-06-01T10:00:00Z",
            approvers: [
                {
                    label: "BG Lead",
                    subLabel: "Step 1",
                    status: "approved",
                    actionedAt: "2024-06-02T10:00:00Z",
                },
            ],
            status: "approved",
        };
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.approvers[0].actedAt).toBeTruthy();
        expect(typeof sr.approvers[0].actedAt).toBe("string");
    });

    it("actedAt is undefined when actionedAt is null", () => {
        const raw = {
            id: "sr-3",
            srType: "channel-extension",
            basepackCode: "BP-003",
            basepackName: "Pack 3",
            brand: "Dove",
            businessGroup: "PCBU",
            raisedBy: "y@test.com",
            createdAt: null,
            approvers: [
                { label: "Step", subLabel: "", status: "pending", actionedAt: null },
            ],
            status: "pending",
        };
        const sr = mapBackendSrToFrontend(raw);
        expect(sr.approvers[0].actedAt).toBeUndefined();
    });

    it("raisedAt falls back to formatNow() when createdAt is null", () => {
        const raw = {
            id: "sr-4",
            srType: "sourcing-amendment",
            basepackCode: "BP-004",
            basepackName: "Pack 4",
            brand: "Dove",
            businessGroup: "PCBU",
            raisedBy: "z@test.com",
            createdAt: null,
            approvers: [],
            status: "pending",
        };
        const before = new Date();
        const sr = mapBackendSrToFrontend(raw);
        // raisedAt should be a non-empty string (current time formatted)
        expect(sr.raisedAt.length).toBeGreaterThan(0);
    });
});

// ─── addRequest (lines 298-317) ──────────────────────────────────────────────

describe("addRequest", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const makeSr = (id = "sr-add-1"): ServiceRequest => ({
        id,
        srType: "basepack-status-change",
        basepackId: "BP-100",
        basepackCode: "BP-100",
        basepackName: "Test Pack",
        targetStatus: "Active Pack",
        brand: "Dove",
        bg: "PCBU",
        raisedBy: "user@test.com",
        raisedAt: formatNow(),
        approvers: [],
        overallStatus: "pending",
        materials: [],
        addedGeos: [],
        addedDepots: [],
        addedChannels: [],
        centralizedGeos: [],
        centralizedDepots: [],
    });

    it("optimistically adds request and notifies listeners", () => {
        const cb = vi.fn();
        const unsub = subscribe(cb);
        const sr = makeSr("sr-opt-1");
        addRequest(sr);
        expect(cb).toHaveBeenCalled();
        // request should be in the store
        const found = getRequests().find(r => r.id === "sr-opt-1");
        expect(found).toBeDefined();
        unsub();
    });

    it("replaces optimistic entry with backend-assigned record on success", async () => {
        const savedSr = {
            id: "sr-opt-2",
            srType: "basepack-status-change",
            basepackCode: "BP-200",
            basepakCode: undefined,
            basepackName: "Saved Pack",
            brand: "Dove",
            businessGroup: "PCBU",
            raisedBy: "user@test.com",
            createdAt: "2024-06-01T10:00:00Z",
            approvers: [],
            status: "pending",
        };
        (apiRequest as any).mockResolvedValueOnce(savedSr);

        const sr = makeSr("sr-opt-2");
        addRequest(sr);

        // Wait for async resolution
        await new Promise(r => setTimeout(r, 0));

        const found = getRequests().find(r => r.id === "sr-opt-2");
        expect(found).toBeDefined();
    });

    it("keeps optimistic entry when backend call fails", async () => {
        (apiRequest as any).mockRejectedValueOnce(new Error("network error"));

        const sr = makeSr("sr-opt-3");
        addRequest(sr);

        await new Promise(r => setTimeout(r, 0));

        // optimistic entry should still be there
        const found = getRequests().find(r => r.id === "sr-opt-3");
        expect(found).toBeDefined();
    });
});

// ─── approveStep (lines 319-393) ─────────────────────────────────────────────

describe("approveStep", async () => {
    const { apiRequest } = await import("../queryClient") as any;

    beforeEach(() => {
        vi.clearAllMocks();
        (apiRequest as any).mockResolvedValue({});
    });

    const makeSrWithApprovers = (id: string, srType: ServiceRequest["srType"] = "basepack-status-change"): ServiceRequest => ({
        id,
        srType,
        basepackId: "BP-APPROVE",
        basepackCode: "BP-APPROVE",
        basepackName: "Approve Pack",
        targetStatus: "Active Pack",
        brand: "Dove",
        bg: "PCBU",
        raisedBy: "approver@test.com",
        raisedAt: formatNow(),
        approvers: [
            { role: "BG Lead", label: "BG Lead", subLabel: "Step 1", status: "pending", assignedTo: "lead@test.com" },
            { role: "Director", label: "Director", subLabel: "Step 2", status: "waiting" },
        ],
        overallStatus: "pending",
        materials: [],
        addedGeos: [],
        addedDepots: [],
        addedChannels: [],
        centralizedGeos: [],
        centralizedDepots: [],
    });

    it("approves step 0 and sets step 1 to pending", () => {
        const sr = makeSrWithApprovers("sr-approve-1");
        // First add it to the store
        addRequest(sr);

        const cb = vi.fn();
        const unsub = subscribe(cb);
        approveStep("sr-approve-1", 0, "Looks good");
        expect(cb).toHaveBeenCalled();

        const updated = getRequests().find(r => r.id === "sr-approve-1");
        expect(updated?.approvers[0].status).toBe("approved");
        expect(updated?.approvers[1].status).toBe("pending");
        unsub();
    });

    it("sets overallStatus to approved when all steps approved", () => {
        const sr: ServiceRequest = {
            ...makeSrWithApprovers("sr-approve-2"),
            approvers: [
                { role: "BG Lead", label: "BG Lead", subLabel: "Step 1", status: "approved", actedAt: formatNow() },
                { role: "Dir", label: "Dir", subLabel: "Step 2", status: "pending" },
            ],
        };
        addRequest(sr);
        approveStep("sr-approve-2", 1);
        const updated = getRequests().find(r => r.id === "sr-approve-2");
        expect(updated?.overallStatus).toBe("approved");
    });

    it("applies bp status override when basepack-status-change fully approved", () => {
        const sr: ServiceRequest = {
            ...makeSrWithApprovers("sr-approve-3"),
            approvers: [
                { role: "Only", label: "Only", subLabel: "", status: "pending" },
            ],
        };
        addRequest(sr);
        approveStep("sr-approve-3", 0);
        expect(getBpStatusOverrides()["BP-APPROVE"]).toBe("Active Pack");
    });

    it("applies channel override when channel-extension fully approved", () => {
        const sr: ServiceRequest = {
            ...makeSrWithApprovers("sr-approve-4", "channel-extension"),
            cbuId: "cbu-chan-1",
            addedChannels: ["MT", "GT"],
            approvers: [
                { role: "Only", label: "Only", subLabel: "", status: "pending" },
            ],
        };
        addRequest(sr);
        approveStep("sr-approve-4", 0);
        expect(getChannelOverrides()["cbu-chan-1"]).toEqual(expect.arrayContaining(["MT", "GT"]));
    });

    it("applies sourcing override when sourcing-amendment fully approved", () => {
        const sr: ServiceRequest = {
            ...makeSrWithApprovers("sr-approve-5", "sourcing-amendment"),
            cbuId: "cbu-sourcing-1",
            sourcingMode: "centralized",
            centralizedGeos: ["North"],
            centralizedDepots: ["DEL"],
            approvers: [
                { role: "Only", label: "Only", subLabel: "", status: "pending" },
            ],
        };
        addRequest(sr);
        approveStep("sr-approve-5", 0);
        expect(getSourcingOverrides()["cbu-sourcing-1"]).toEqual(
            expect.objectContaining({ mode: "centralized" })
        );
    });

    it("calls apiRequest for approval", () => {
        const sr = makeSrWithApprovers("sr-approve-api");
        addRequest(sr);
        approveStep("sr-approve-api", 0, "good");
        expect(apiRequest).toHaveBeenCalledWith(
            "POST",
            expect.stringContaining("sr-approve-api"),
            expect.any(Object)
        );
    });
});

// ─── rejectStep (lines 395-425) ──────────────────────────────────────────────

describe("rejectStep", async () => {
    const { apiRequest } = await import("../queryClient") as any;

    beforeEach(() => {
        vi.clearAllMocks();
        (apiRequest as any).mockResolvedValue({});
    });

    const makeSr = (id: string): ServiceRequest => ({
        id,
        srType: "basepack-status-change",
        basepackId: "BP-REJ",
        basepackCode: "BP-REJ",
        basepackName: "Reject Pack",
        targetStatus: "Inactive Pack",
        brand: "Dove",
        bg: "PCBU",
        raisedBy: "user@test.com",
        raisedAt: formatNow(),
        approvers: [
            { role: "BG Lead", label: "BG Lead", subLabel: "Step 1", status: "pending" },
            { role: "Director", label: "Director", subLabel: "Step 2", status: "waiting" },
        ],
        overallStatus: "pending",
        materials: [],
        addedGeos: [],
        addedDepots: [],
        addedChannels: [],
        centralizedGeos: [],
        centralizedDepots: [],
    });

    it("sets rejected status and downstream steps to waiting", () => {
        const sr = makeSr("sr-reject-1");
        addRequest(sr);
        rejectStep("sr-reject-1", 0, "Not ready");

        const updated = getRequests().find(r => r.id === "sr-reject-1");
        expect(updated?.approvers[0].status).toBe("rejected");
        expect(updated?.approvers[0].rejectionReason).toBe("Not ready");
        expect(updated?.approvers[1].status).toBe("waiting");
        expect(updated?.overallStatus).toBe("rejected");
    });

    it("sets bp status override to Draft on rejection of basepack-status-change", () => {
        const sr = makeSr("sr-reject-2");
        addRequest(sr);
        rejectStep("sr-reject-2", 0, "Draft it back");
        expect(getBpStatusOverrides()["BP-REJ"]).toBe("Draft");
    });

    it("calls apiRequest for rejection", () => {
        const sr = makeSr("sr-reject-api");
        addRequest(sr);
        rejectStep("sr-reject-api", 0, "reason");
        expect(apiRequest).toHaveBeenCalledWith(
            "POST",
            expect.stringContaining("sr-reject-api"),
            expect.any(Object)
        );
    });
});

// ─── useSrStore hook (lines 454-476) ─────────────────────────────────────────

describe("useSrStore hook", () => {
    it("returns requests, bpStatusOverrides, channelOverrides, sourcingOverrides, bpDates", () => {
        const { result } = renderHook(() => useSrStore());
        expect(Array.isArray(result.current.requests)).toBe(true);
        expect(typeof result.current.bpStatusOverrides).toBe("object");
        expect(typeof result.current.channelOverrides).toBe("object");
        expect(typeof result.current.sourcingOverrides).toBe("object");
        expect(typeof result.current.bpDates).toBe("object");
    });

    it("reflects store changes after setBpStatusOverride", () => {
        const { result } = renderHook(() => useSrStore());
        act(() => {
            setBpStatusOverride("BP-HOOK-TEST", "Draft");
        });
        expect(result.current.bpStatusOverrides["BP-HOOK-TEST"]).toBe("Draft");
    });

    it("reflects new request after addRequest", () => {
        const { result } = renderHook(() => useSrStore());
        const sr: ServiceRequest = {
            id: "sr-hook-1",
            srType: "geo-extension",
            basepackId: "BP-HOOK",
            basepackCode: "BP-HOOK",
            basepackName: "Hook Pack",
            brand: "Dove",
            bg: "PCBU",
            raisedBy: "hook@test.com",
            raisedAt: formatNow(),
            approvers: [],
            overallStatus: "pending",
            materials: [],
            addedGeos: [],
            addedDepots: [],
            addedChannels: [],
            centralizedGeos: [],
            centralizedDepots: [],
        };
        act(() => {
            addRequest(sr);
        });
        const found = result.current.requests.find(r => r.id === "sr-hook-1");
        expect(found).toBeDefined();
    });
});
