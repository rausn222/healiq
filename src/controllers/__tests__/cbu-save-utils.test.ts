import { describe, it, expect, vi, beforeEach } from "vitest";
import {
    isDepotKey,
    getDepotCodeFromKey,
    buildDistribution,
    buildSourcingMatrix,
    invalidateRelatedQueries,
    buildCbuPayload,
} from "../cbu-save-utils";

// ── queryClient mock ─────────────────────────────────────────────────────────
const invalidateQueriesMock = vi.fn();

vi.mock("@/lib/queryClient", () => ({
    API_BASE: "/api",
    queryClient: { invalidateQueries: (args: any) => invalidateQueriesMock(args) },
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

const cluster = (name: string, id: number, depots: { depot_code: string; depot_id: number }[]) => ({
    cluster_name: name,
    cluster_id: id,
    depots,
});

const channel = (code: string, id: string) => ({ code, id });

// ────────────────────────────────────────────────────────────────────────────

describe("isDepotKey", () => {
    it("returns true when key contains ::", () => {
        expect(isDepotKey("GEO::D1")).toBe(true);
    });

    it("returns false when key has no ::", () => {
        expect(isDepotKey("GEO")).toBe(false);
    });
});

describe("getDepotCodeFromKey", () => {
    it("extracts the depot code after ::", () => {
        expect(getDepotCodeFromKey("SOUTH::D001")).toBe("D001");
    });

    it("returns the key as-is when no :: separator (non-depot key)", () => {
        // This is the branch on line 21 — key without ::
        expect(getDepotCodeFromKey("PLAINKEY")).toBe("PLAINKEY");
    });

    it("handles multiple :: by returning the last segment", () => {
        expect(getDepotCodeFromKey("A::B::C")).toBe("C");
    });
});

describe("buildDistribution", () => {
    const clusters = [
        cluster("North", 1, [
            { depot_code: "D1", depot_id: 10 },
            { depot_code: "D2", depot_id: 11 },
        ]),
        cluster("South", 2, [
            { depot_code: "D3", depot_id: 20 },
        ]),
    ];

    it("includes selected geo with matching depots and channels", () => {
        const result = buildDistribution(
            ["North"],
            ["North::D1"],
            { North: ["CH1"] },
            clusters,
            [channel("CH1", "ch-1")]
        );
        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
            cluster_id: 1,
            depots: [{ depot_id: 10 }],
            channels: [{ channel_id: "ch-1" }],
        });
    });

    it("excludes geo not in geography list", () => {
        const result = buildDistribution(
            ["North"],
            ["North::D1"],
            {},
            clusters,
            []
        );
        // South not in selectedGeo — not included
        expect(result).toHaveLength(1);
        expect(result[0].cluster_id).toBe(1);
    });

    it("omits channels when channelMapping is empty for geo", () => {
        const result = buildDistribution(
            ["North"],
            ["North::D1"],
            {}, // no channel mapping
            clusters,
            []
        );
        expect(result[0]).not.toHaveProperty("channels");
    });

    it("returns null (filtered) for clusters with no matching depots", () => {
        const result = buildDistribution(
            ["North"],
            ["South::D3"], // depot belongs to South, not North
            {},
            clusters,
            []
        );
        expect(result).toHaveLength(0);
    });
});

describe("buildSourcingMatrix", () => {
    const clusters = [
        cluster("West", 3, [
            { depot_code: "W1", depot_id: 30 },
        ]),
        cluster("East", 4, [
            { depot_code: "E1", depot_id: 40 },
        ]),
    ];

    it("uses primary geo/depots when sourcingMode is not centralized", () => {
        const result = buildSourcingMatrix(
            ["West"],
            ["West::W1"],
            clusters,
            "decentralized"
        );
        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({ cluster_id: 3, depots: [{ depot_id: 30 }] });
    });

    it("uses centralized geo/depots when sourcingMode is centralized", () => {
        const result = buildSourcingMatrix(
            ["West"],
            ["West::W1"],
            clusters,
            "centralized",
            ["East"],
            ["East::E1"]
        );
        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({ cluster_id: 4, depots: [{ depot_id: 40 }] });
    });

    it("falls back to primary when centralized arrays are empty", () => {
        const result = buildSourcingMatrix(
            ["West"],
            ["West::W1"],
            clusters,
            "centralized",
            [], // no centralizedGeo
            []
        );
        expect(result).toHaveLength(1);
        expect(result[0].cluster_id).toBe(3);
    });

    it("returns empty when no depots match", () => {
        const result = buildSourcingMatrix(
            ["West"],
            ["East::E1"], // East depot, West geo
            clusters
        );
        expect(result).toHaveLength(0);
    });
});

describe("invalidateRelatedQueries", () => {
    beforeEach(() => {
        invalidateQueriesMock.mockClear();
    });

    it("calls invalidateQueries 5 times for the right keys", () => {
        invalidateRelatedQueries("cbu-42");
        expect(invalidateQueriesMock).toHaveBeenCalledTimes(5);
        expect(invalidateQueriesMock).toHaveBeenCalledWith(
            expect.objectContaining({ queryKey: ["cbu-listings"] })
        );
        expect(invalidateQueriesMock).toHaveBeenCalledWith(
            expect.objectContaining({ queryKey: ["api", "v1", "distribution", "cbu", "cbu-42"] })
        );
    });
});

describe("buildCbuPayload", () => {
    const baseParams = {
        form: {
            basepackDescription: "desc", bg: "BG1", profitCentre: "PC",
            salesCategory: "SC", smallC: "S", brand: "Brand", format: "Fmt",
            materialDescription: "MatDesc", typeOfNetwork: "Standard", copyCbu: "",
            caseConfig: "12", ean: "1234", itf: "5678", netWeight: "100",
            grossWeight: "110", length: "10", width: "20", height: "30",
            predecessorCode: "P001", headerCode: "H001", csdIndexNo: "99",
            assignedPerson: "Alice", assignedPersonEmail: "alice@test.com",
            networkChangeDate: "2024-01-01", startDate: "2024-01-01", endDate: "2025-01-01",
            productionStart: "2025-02-01",
        },
        entry: { networkStatus: "Draft" },
        selectedGeo: [],
        selectedDepots: [],
        channelMapping: {},
        apiClusters: [],
        channelsData: [],
    };

    it("builds payload with numeric conversions and action=save_as_draft", () => {
        const payload = buildCbuPayload(baseParams);
        expect(payload.action).toBe("save_as_draft");
        expect(payload.case_config).toBe(12);
        expect(payload.net_weight_g).toBe(100);
        expect(payload.business_group).toBe("BG1");
        expect(payload.production_start).toBe("2025-02-01");
    });

    it("falls back to entry productionStart when form value is missing", () => {
        const payload = buildCbuPayload({
            ...baseParams,
            form: { ...baseParams.form, productionStart: undefined },
            entry: { ...baseParams.entry, productionStart: "2025-02-01" },
        });

        expect(payload.production_start).toBe("2025-02-01");
    });

    it("uses snake_case production_start when present on the form or entry object", () => {
        const payload = buildCbuPayload({
            ...baseParams,
            form: { ...baseParams.form, productionStart: undefined, production_start: "2025-03-01" },
            entry: { ...baseParams.entry, productionStart: undefined, production_start: undefined },
        });

        expect(payload.production_start).toBe("2025-03-01");
    });

    it("includes distribution and sourcing_matrix arrays", () => {
        const payload = buildCbuPayload(baseParams);
        expect(Array.isArray(payload.distribution)).toBe(true);
        expect(Array.isArray(payload.sourcing_matrix)).toBe(true);
    });
});
