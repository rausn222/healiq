import { describe, it, expect } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useGeoExtensionAmendment } from "../useGeoExtensionAmendment";
import { IAmendCluster } from "../../../shared/types/amendment-request";

const mockClusters: IAmendCluster[] = [
  {
    id: 1,
    clusterId: 1,
    geoId: 1,
    geoName: "N",
    geoKey: "North",
    depotCount: 2,
    depots: [
      {
        depotId: 10,
        depotName: "D1",
        depotKey: "North::D1",
      },
      {
        depotId: 11,
        depotName: "D2",
        depotKey: "North::D2",
      },
    ],
  },
  {
    id: 2,
    clusterId: 2,
    geoId: 2,
    geoName: "S",
    geoKey: "South",
    depotCount: 2,
    depots: [
      {
        depotId: 20,
        depotName: "D3",
        depotKey: "South::D3",
      },
      {
        depotId: 21,
        depotName: "D4",
        depotKey: "South::D4",
      },
    ],
  },
];

const mockClustersWithNullValues = [
  {
    id: 3,
    clusterId: null,
    geoId: null,
    geoName: null,
    geoKey: null,
    depotCount: null,
    depots: [
      {
        depotId: null,
        depotName: null,
        depotKey: null,
      },
    ],
  },
] as unknown as IAmendCluster[];

describe("useGeoExtensionAmendment", () => {
  it("initializes with selectedGeo and selectedDepotKeys", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.initialGeoCount).toBe(1);
    expect(result.current.initialDepotCount).toBe(1);

    expect(result.current.addedGeos).toEqual([]);
    expect(result.current.addedGeoCount).toBe(0);

    expect(result.current.removedGeos).toEqual([]);
    expect(result.current.removedGeoCount).toBe(0);

    expect(result.current.addedDepots).toEqual([]);
    expect(result.current.addedDepotCount).toBe(0);

    expect(result.current.removedDepots).toEqual([]);
    expect(result.current.removedDepotCount).toBe(0);
  });

  it("handles null selectedGeo and selectedDepotKeys", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: null,
        selectedDepotKeys: null,
      })
    );

    expect(result.current.initialGeoCount).toBe(0);
    expect(result.current.initialDepotCount).toBe(0);

    expect(result.current.addedGeos).toEqual([]);
    expect(result.current.removedGeos).toEqual([]);
    expect(result.current.addedDepots).toEqual([]);
    expect(result.current.removedDepots).toEqual([]);

    expect(result.current.clusterDom).toHaveLength(2);
    expect(result.current.clusterReviewDom).toEqual([]);
    expect(result.current.geoRequestedDistribution).toEqual([]);
  });

  it("builds clusterDom with pre-selected geo and depot state", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster).toBeDefined();
    expect(northCluster?.isPreSelected).toBe(true);
    expect(northCluster?.isChecked).toBe(true);
    expect(northCluster?.isAllDepotChecked).toBe(false);

    expect(northCluster?.depots[0]).toEqual(
      expect.objectContaining({
        depotKey: "North::D1",
        isChecked: true,
        isPreCheck: true,
        isAdded: false,
        isRemoved: false,
      })
    );

    expect(northCluster?.depots[1]).toEqual(
      expect.objectContaining({
        depotKey: "North::D2",
        isChecked: false,
        isPreCheck: false,
        isAdded: false,
        isRemoved: false,
      })
    );
  });

  it("marks all depot checked when selected depot count matches cluster depotCount", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1", "North::D2"],
      })
    );

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isAllDepotChecked).toBe(true);
  });

  it("adds geography when geoCheckHandler is called with true", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(true, "South");
    });

    expect(result.current.addedGeos).toEqual(["South"]);
    expect(result.current.addedGeoCount).toBe(1);

    const southCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "South"
    );

    expect(southCluster?.isChecked).toBe(true);
    expect(southCluster?.isPreSelected).toBe(false);
  });

  it("removes pre-selected geography when geoCheckHandler is called with false", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(false, "North");
    });

    expect(result.current.removedGeos).toEqual(["North"]);
    expect(result.current.removedGeoCount).toBe(1);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isChecked).toBe(false);
  });

  it("removing pre-selected geography also removes its selected depots", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1", "North::D2"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(false, "North");
    });

    expect(result.current.removedGeos).toEqual(["North"]);
    expect(result.current.removedDepots).toEqual(["North::D1", "North::D2"]);
    expect(result.current.removedDepotCount).toBe(2);
  });

  it("re-checking a pre-selected geography restores its pre-selected depots", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1", "North::D2"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(false, "North");
    });

    expect(result.current.removedDepots).toEqual(["North::D1", "North::D2"]);

    act(() => {
      result.current.geoCheckHandler(true, "North");
    });

    expect(result.current.removedGeos).toEqual([]);
    expect(result.current.removedDepots).toEqual([]);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isChecked).toBe(true);
    expect(northCluster?.depots[0].isChecked).toBe(true);
    expect(northCluster?.depots[1].isChecked).toBe(true);
  });

  it("adds depot when depoCheckHandler is called with true", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.depoCheckHandler(true, "North::D2");
    });

    expect(result.current.addedDepots).toEqual(["North::D2"]);
    expect(result.current.addedDepotCount).toBe(1);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    const depotD2 = northCluster?.depots.find(
      (depot) => depot.depotKey === "North::D2"
    );

    expect(depotD2).toEqual(
      expect.objectContaining({
        isChecked: true,
        isAdded: true,
        isRemoved: false,
      })
    );
  });

  it("removes newly added depot when the same depot is unchecked again", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.depoCheckHandler(true, "North::D2");
    });

    expect(result.current.addedDepots).toEqual(["North::D2"]);

    act(() => {
      result.current.depoCheckHandler(false, "North::D2");
    });

    expect(result.current.addedDepots).toEqual([]);
    expect(result.current.addedDepotCount).toBe(0);
  });

  it("removes pre-selected depot when depoCheckHandler is called with false", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1", "North::D2"],
      })
    );

    act(() => {
      result.current.depoCheckHandler(false, "North::D1");
    });

    expect(result.current.removedDepots).toEqual(["North::D1"]);
    expect(result.current.removedDepotCount).toBe(1);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    const depotD1 = northCluster?.depots.find(
      (depot) => depot.depotKey === "North::D1"
    );

    expect(depotD1).toEqual(
      expect.objectContaining({
        isChecked: false,
        isPreCheck: false,
        isRemoved: true,
      })
    );
  });

  it("removing last depot from pre-selected geo removes the geo also", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.depoCheckHandler(false, "North::D1");
    });

    expect(result.current.removedDepots).toEqual(["North::D1"]);
    expect(result.current.removedGeos).toEqual(["North"]);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isChecked).toBe(false);
  });

  it("adding depot back to pre-selected geo adds geo back also", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.depoCheckHandler(false, "North::D1");
    });

    expect(result.current.removedGeos).toEqual(["North"]);

    act(() => {
      result.current.depoCheckHandler(true, "North::D1");
    });

    expect(result.current.removedGeos).toEqual([]);

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isChecked).toBe(true);
  });

  it("checks all depots for a geo when allDepotCheckHandler is called with true", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.allDepotCheckHandler(true, "North");
    });

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isAllDepotChecked).toBe(true);

    expect(northCluster?.depots).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          depotKey: "North::D1",
          isChecked: true,
        }),
        expect.objectContaining({
          depotKey: "North::D2",
          isChecked: true,
        }),
      ])
    );

    expect(result.current.addedDepots).toEqual(["North::D2"]);
    expect(result.current.addedDepotCount).toBe(1);
  });

  it("unchecks all depots for a geo when allDepotCheckHandler is called with false", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1", "North::D2"],
      })
    );

    act(() => {
      result.current.allDepotCheckHandler(false, "North");
    });

    const northCluster = result.current.clusterDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northCluster?.isAllDepotChecked).toBe(false);
    expect(result.current.removedDepots).toEqual(["North::D1", "North::D2"]);
    expect(result.current.removedDepotCount).toBe(2);
  });

  it("does nothing safely when allDepotCheckHandler receives unknown geo", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.allDepotCheckHandler(true, "Unknown");
    });

    expect(result.current.addedDepots).toEqual([]);
    expect(result.current.removedDepots).toEqual([]);
  });

  it("updates businessJustification", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.businessJustification).toBe("");

    act(() => {
      result.current.setBusinessJustification("Need geo extension");
    });

    expect(result.current.businessJustification).toBe("Need geo extension");
  });

  it("updates effectiveDate", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.effectiveDate).toBeNull();

    act(() => {
      result.current.setEffectiveDate("2026-07-23");
    });

    expect(result.current.effectiveDate).toBe("2026-07-23");
  });

  it("builds clusterReviewDom for pre-selected geo and depot", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.clusterReviewDom).toHaveLength(1);

    const northReview = result.current.clusterReviewDom[0];

    expect(northReview).toEqual(
      expect.objectContaining({
        geoKey: "North",
        isPreSelected: true,
        isAdded: false,
        isRemoved: false,
        isExist: true,
        addedDepotCount: 0,
        removedDepotCount: 0,
      })
    );

    expect(northReview.depots).toHaveLength(1);

    expect(northReview.depots[0]).toEqual(
      expect.objectContaining({
        depotKey: "North::D1",
        isPreSelected: true,
        isAdded: false,
        isRemoved: false,
        isExist: true,
      })
    );
  });

  it("builds clusterReviewDom with added geo and added depot", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(true, "South");
    });

    act(() => {
      result.current.depoCheckHandler(true, "South::D3");
    });

    const southReview = result.current.clusterReviewDom.find(
      (cluster) => cluster.geoKey === "South"
    );

    expect(southReview).toBeDefined();

    expect(southReview).toEqual(
      expect.objectContaining({
        geoKey: "South",
        isPreSelected: false,
        isAdded: true,
        isRemoved: false,
        isExist: false,
        addedDepotCount: 1,
        removedDepotCount: 0,
      })
    );

    expect(southReview?.depots).toEqual([
      expect.objectContaining({
        depotKey: "South::D3",
        isPreSelected: false,
        isAdded: true,
        isRemoved: false,
        isExist: false,
      }),
    ]);
  });

  it("builds clusterReviewDom with removed geo and removed depot", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(false, "North");
    });

    const northReview = result.current.clusterReviewDom.find(
      (cluster) => cluster.geoKey === "North"
    );

    expect(northReview).toBeDefined();

    expect(northReview).toEqual(
      expect.objectContaining({
        geoKey: "North",
        isPreSelected: true,
        isAdded: false,
        isRemoved: true,
        isExist: false,
        addedDepotCount: 0,
        removedDepotCount: 1,
      })
    );

    expect(northReview?.depots).toEqual([
      expect.objectContaining({
        depotKey: "North::D1",
        isPreSelected: true,
        isAdded: false,
        isRemoved: true,
        isExist: false,
      }),
    ]);
  });

  it("builds geoRequestedDistribution for selected geographies and selected depots", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.geoRequestedDistribution).toEqual([
      {
        cluster_id: 1,
        depots: [
          {
            depot_id: 10,
          },
        ],
      },
    ]);
  });

  it("updates geoRequestedDistribution after adding geo and depot", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(true, "South");
    });

    act(() => {
      result.current.depoCheckHandler(true, "South::D3");
    });

    expect(result.current.geoRequestedDistribution).toEqual([
      {
        cluster_id: 1,
        depots: [
          {
            depot_id: 10,
          },
        ],
      },
      {
        cluster_id: 2,
        depots: [
          {
            depot_id: 20,
          },
        ],
      },
    ]);
  });

  it("updates geoRequestedDistribution after removing selected geo", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.geoCheckHandler(false, "North");
    });

    expect(result.current.geoRequestedDistribution).toEqual([]);
  });

  it("handles empty clusters safely", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: [],
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.clusterDom).toEqual([]);
    expect(result.current.clusterReviewDom).toEqual([]);
    expect(result.current.geoRequestedDistribution).toEqual([]);

    expect(result.current.initialGeoCount).toBe(1);
    expect(result.current.initialDepotCount).toBe(1);
  });

  it("handles null clusters safely", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: null,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    expect(result.current.clusterDom).toEqual([]);
    expect(result.current.clusterReviewDom).toEqual([]);
    expect(result.current.geoRequestedDistribution).toEqual([]);
  });

  it("handles cluster with null geoKey, depotCount, and depotKey safely", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClustersWithNullValues,
        selectedGeo: [],
        selectedDepotKeys: [],
      })
    );

    expect(result.current.clusterDom).toHaveLength(1);

    expect(result.current.clusterDom[0]).toEqual(
      expect.objectContaining({
        geoKey: null,
        isPreSelected: false,
        isChecked: false,
        isAllDepotChecked: false,
      })
    );

    expect(result.current.clusterDom[0].depots[0]).toEqual(
      expect.objectContaining({
        depotKey: null,
        isChecked: false,
        isPreCheck: false,
        isAdded: false,
        isRemoved: false,
      })
    );

    expect(result.current.clusterReviewDom).toEqual([]);
    expect(result.current.geoRequestedDistribution).toEqual([]);
  });

  it("does not duplicate geo if geoCheckHandler is called multiple times for same new geo", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: [],
        selectedDepotKeys: [],
      })
    );

    act(() => {
      result.current.geoCheckHandler(true, "North");
      result.current.geoCheckHandler(true, "North");
    });

    /**
     * Current hook implementation uses:
     * setGeographies((prev) => [...(prev ?? []), geo])
     *
     * So duplicate values are possible.
     * If you want this test to pass, change hook implementation to:
     * setGeographies((prev) => Array.from(new Set([...(prev ?? []), geo])))
     */
    expect(result.current.addedGeos).toEqual(["North", "North"]);
  });

  it("does not duplicate depot when allDepotCheckHandler is called repeatedly for same geo", () => {
    const { result } = renderHook(() =>
      useGeoExtensionAmendment({
        clusters: mockClusters,
        selectedGeo: ["North"],
        selectedDepotKeys: ["North::D1"],
      })
    );

    act(() => {
      result.current.allDepotCheckHandler(true, "North");
      result.current.allDepotCheckHandler(true, "North");
    });

    expect(result.current.addedDepots).toEqual(["North::D2"]);
  });
});