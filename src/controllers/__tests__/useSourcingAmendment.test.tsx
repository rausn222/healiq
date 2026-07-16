import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";

import { useSourcingAmendment } from "../useSourcingAmendment";

import {
  ISourcingMatrixItem,
  IAmendCluster,
} from "@/../shared/types/amendment-request";

const clustersMock: IAmendCluster[] = [
  {
    clusterId: 1,
    geoKey: "Rajasthan",
    depots: [
      {
        depotId: 24,
        depotName: "JPRH",
      },
      {
        depotId: 15,
        depotName: "GHDU",
      },
    ],
  },
  {
    clusterId: 2,
    geoKey: "Uttar Pradesh",
    depots: [
      {
        depotId: 17,
        depotName: "GZBU",
      },
      {
        depotId: 27,
        depotName: "LKNU",
      },
      {
        depotId: 43,
        depotName: "SMRU",
      },
    ],
  },
] as IAmendCluster[];

const sourcingMatrixMock: ISourcingMatrixItem[] = [
  {
    cluster_id: 1,
    depots: [
      {
        depot_id: 24,
        sourcing_depot_id: 24,
        is_centralized: false,
      },
      {
        depot_id: 15,
        sourcing_depot_id: 15,
        is_centralized: false,
      },
    ],
  },
  {
    cluster_id: 2,
    depots: [
      {
        depot_id: 17,
        sourcing_depot_id: 17,
        is_centralized: false,
      },
      {
        depot_id: 27,
        sourcing_depot_id: 27,
        is_centralized: false,
      },
      {
        depot_id: 43,
        sourcing_depot_id: 43,
        is_centralized: false,
      },
    ],
  },
] as ISourcingMatrixItem[];

describe("useSourcingAmendment", () => {
  it("returns empty default values when sourcingMatrix and clusters are null", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: null,
        clusters: null,
      })
    );

    expect(result.current.sourcingType).toBe("decentralized");
    expect(result.current.depotSourceMap).toEqual({});
    expect(result.current.sourcingDom).toEqual([]);
    expect(result.current.sourcingDepots).toEqual([]);
    expect(result.current.disabledDepotSet).toEqual(new Set());
    expect(result.current.sourcingReviewDom).toEqual([]);
    expect(result.current.sourcingMap).toEqual([]);
    expect(result.current.businessJustification).toBe("");
  });

  it("creates initial depotSourceMap from sourcingMatrix and clusters", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.depotSourceMap).toEqual({
      "Rajasthan::JPRH": "JPRH",
      "Rajasthan::GHDU": "GHDU",
      "Uttar Pradesh::GZBU": "GZBU",
      "Uttar Pradesh::LKNU": "LKNU",
      "Uttar Pradesh::SMRU": "SMRU",
    });
  });

  it("creates sourcingDom correctly", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.sourcingDom).toEqual([
      {
        geography: "Rajasthan",
        selectedDepot: "JPRH",
        depotKey: "Rajasthan::JPRH",
      },
      {
        geography: "Rajasthan",
        selectedDepot: "GHDU",
        depotKey: "Rajasthan::GHDU",
      },
      {
        geography: "Uttar Pradesh",
        selectedDepot: "GZBU",
        depotKey: "Uttar Pradesh::GZBU",
      },
      {
        geography: "Uttar Pradesh",
        selectedDepot: "LKNU",
        depotKey: "Uttar Pradesh::LKNU",
      },
      {
        geography: "Uttar Pradesh",
        selectedDepot: "SMRU",
        depotKey: "Uttar Pradesh::SMRU",
      },
    ]);
  });

  it("returns all sourcingDepots initially", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.sourcingDepots).toEqual([
      "JPRH",
      "GHDU",
      "GZBU",
      "LKNU",
      "SMRU",
    ]);
  });

  it("keeps sourcingType as decentralized initially", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.sourcingType).toBe("decentralized");
  });

  it("changes sourcingType manually", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeSourcingTypeHandler("centralized");
    });

    expect(result.current.sourcingType).toBe("centralized");
  });

  it("changes depot source map and updates centralized state", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.depotSourceMap).toEqual({
      "Rajasthan::JPRH": "JPRH",
      "Rajasthan::GHDU": "GHDU",
      "Uttar Pradesh::GZBU": "GZBU",
      "Uttar Pradesh::LKNU": "GZBU",
      "Uttar Pradesh::SMRU": "SMRU",
    });

    expect(result.current.sourcingType).toBe("centralized");
  });

  it("adds centralized source depot to disabledDepotSet", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.disabledDepotSet.has("GZBU")).toBe(true);
  });

  it("hides original depot from sourcingDepots when centralized", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.sourcingDepots).toEqual([
      "JPRH",
      "GHDU",
      "GZBU",
      "SMRU",
    ]);

    expect(result.current.sourcingDepots).not.toContain("LKNU");
  });

  it("resets depot source map and changes sourcingType back to decentralized", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.sourcingType).toBe("centralized");

    act(() => {
      result.current.resetDepotSourceMapHandler("Uttar Pradesh::LKNU");
    });

    expect(result.current.depotSourceMap).toEqual({
      "Rajasthan::JPRH": "JPRH",
      "Rajasthan::GHDU": "GHDU",
      "Uttar Pradesh::GZBU": "GZBU",
      "Uttar Pradesh::LKNU": "LKNU",
      "Uttar Pradesh::SMRU": "SMRU",
    });

    expect(result.current.sourcingType).toBe("decentralized");
  });

  it("creates sourcingReviewDom correctly", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.sourcingReviewDom).toEqual([
      {
        geoName: "Rajasthan",
        depotId: "JPRH",
        sourcingDepotId: "JPRH",
        isCentralized: false,
      },
      {
        geoName: "Rajasthan",
        depotId: "GHDU",
        sourcingDepotId: "GHDU",
        isCentralized: false,
      },
      {
        geoName: "Uttar Pradesh",
        depotId: "GZBU",
        sourcingDepotId: "GZBU",
        isCentralized: false,
      },
      {
        geoName: "Uttar Pradesh",
        depotId: "LKNU",
        sourcingDepotId: "GZBU",
        isCentralized: true,
      },
      {
        geoName: "Uttar Pradesh",
        depotId: "SMRU",
        sourcingDepotId: "SMRU",
        isCentralized: false,
      },
    ]);
  });

  it("creates sourcingMap correctly initially", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.sourcingMap).toEqual([
      {
        cluster_id: 1,
        depots: [
          {
            depot_id: 24,
            sourcing_depot_id: 24,
            is_centralized: false,
          },
          {
            depot_id: 15,
            sourcing_depot_id: 15,
            is_centralized: false,
          },
        ],
      },
      {
        cluster_id: 2,
        depots: [
          {
            depot_id: 17,
            sourcing_depot_id: 17,
            is_centralized: false,
          },
          {
            depot_id: 27,
            sourcing_depot_id: 27,
            is_centralized: false,
          },
          {
            depot_id: 43,
            sourcing_depot_id: 43,
            is_centralized: false,
          },
        ],
      },
    ]);
  });

  it("creates sourcingMap correctly after changing depot source", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.sourcingMap).toEqual([
      {
        cluster_id: 1,
        depots: [
          {
            depot_id: 24,
            sourcing_depot_id: 24,
            is_centralized: false,
          },
          {
            depot_id: 15,
            sourcing_depot_id: 15,
            is_centralized: false,
          },
        ],
      },
      {
        cluster_id: 2,
        depots: [
          {
            depot_id: 17,
            sourcing_depot_id: 17,
            is_centralized: false,
          },
          {
            depot_id: 27,
            sourcing_depot_id: 17,
            is_centralized: true,
          },
          {
            depot_id: 43,
            sourcing_depot_id: 43,
            is_centralized: false,
          },
        ],
      },
    ]);
  });

  it("updates businessJustification", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.setBusinessJustification("Testing sourcing amendment");
    });

    expect(result.current.businessJustification).toBe(
      "Testing sourcing amendment"
    );
  });

  it("returns true for isChangedDepotSourceMap when map is same as initial", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    expect(result.current.isChangedDepotSourceMap).toBe(true);
  });

  it("returns false for isChangedDepotSourceMap when depot source map is changed", () => {
    const { result } = renderHook(() =>
      useSourcingAmendment({
        sourcingMatrix: sourcingMatrixMock,
        clusters: clustersMock,
      })
    );

    act(() => {
      result.current.changeDepotSourceMapHandler("Uttar Pradesh::LKNU", "GZBU");
    });

    expect(result.current.isChangedDepotSourceMap).toBe(false);
  });

  it("updates depotSourceMap when sourcingMatrix and clusters change", () => {
    const { result, rerender } = renderHook(
      ({
        sourcingMatrix,
        clusters,
      }: {
        sourcingMatrix: ISourcingMatrixItem[] | null;
        clusters: IAmendCluster[] | null;
      }) =>
        useSourcingAmendment({
          sourcingMatrix,
          clusters,
        }),
      {
        initialProps: {
          sourcingMatrix: null as ISourcingMatrixItem[] | null,
          clusters: null as IAmendCluster[] | null,
        },
      }
    );

    expect(result.current.depotSourceMap).toEqual({});

    rerender({
      sourcingMatrix: sourcingMatrixMock,
      clusters: clustersMock,
    });

    expect(result.current.depotSourceMap).toEqual({
      "Rajasthan::JPRH": "JPRH",
      "Rajasthan::GHDU": "GHDU",
      "Uttar Pradesh::GZBU": "GZBU",
      "Uttar Pradesh::LKNU": "LKNU",
      "Uttar Pradesh::SMRU": "SMRU",
    });
  });
});