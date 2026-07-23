import { useCallback, useMemo, useState } from "react";
import { type TDataField, IAmendCluster, IGeoAmemdClusterDom, IGeoAmemdClusterReviewDom, IGeoRequestedDistribution } from "@/../shared/types/amendment-request";

interface IUseGeoExtensionAmendmentProps {
    clusters: IAmendCluster[] | null;
    selectedGeo: string[] | null;
    selectedDepotKeys: string[] | null;
}

export const useGeoExtensionAmendment = ({ clusters, selectedGeo, selectedDepotKeys }: IUseGeoExtensionAmendmentProps) => {
    const [effectiveDate, setEffectiveDate] = useState<TDataField>(null);
    const [businessJustification, setBusinessJustification] = useState<string>("");
    // Current selected state
    const [geographies, setGeographies] = useState<string[] | null>(() => selectedGeo ?? []); // To store the selected geographies
    const [depots, setdepots] = useState<string[] | null>(() => selectedDepotKeys ?? []); // To store the selected depots

    const {
        initialGeoCount, initialDepotCount
    }: {
        initialGeoCount: number; initialDepotCount: number;
    } = useMemo(() => {
        const initialGeoCount = (selectedGeo ?? []).length ?? 0;
        const initialDepotCount = (selectedDepotKeys ?? []).length ?? 0;
        return {
            initialGeoCount,
            initialDepotCount
        }
    }, [selectedGeo, selectedDepotKeys])

    /**
     * add geographies list
     * add geographies count
     * removed geographies list
     * removed geographies count
     */
    const {
        addedGeos, addedGeoCount, removedGeos, removedGeoCount
    }: {
        addedGeos: string[] | null; addedGeoCount: number; removedGeos: string[] | null; removedGeoCount: number
    } = useMemo(() => {
        const selectedGeoSet = new Set(selectedGeo);
        const geographiesSet = new Set(geographies);

        const addedGeos = (geographies ?? []).filter((geo) => !selectedGeoSet?.has(geo));
        const removedGeos = (selectedGeo ?? []).filter((geo) => !geographiesSet?.has(geo));
        const addedGeoCount = (addedGeos ?? [])?.length ?? 0;
        const removedGeoCount = (removedGeos ?? [])?.length ?? 0;

        return {
            addedGeos, addedGeoCount,
            removedGeos, removedGeoCount
        }
    }, [selectedGeo, geographies])



    /**
     * add Depots list
     * add Depots count
     * removed Depots list
     * removed Depots count
     */
    const {
        addedDepots, addedDepotCount, removedDepots, removedDepotCount
    }: {
        addedDepots: string[] | null; addedDepotCount: number; removedDepots: string[] | null; removedDepotCount: number
    } = useMemo(() => {
        const selectedDepotKeysSet = new Set(selectedDepotKeys);
        const depotsSet = new Set(depots);
        const addedDepots = (depots ?? []).filter((depot) => !selectedDepotKeysSet?.has(depot));
        const removedDepots = (selectedDepotKeys ?? []).filter((item) => !depotsSet?.has(item));
        const addedDepotCount = (addedDepots ?? [])?.length ?? 0;
        const removedDepotCount = (removedDepots ?? [])?.length ?? 0;

        return {
            addedDepots, addedDepotCount,
            removedDepots, removedDepotCount
        }

    }, [selectedDepotKeys, depots]);


    const clusterDom = useMemo<IGeoAmemdClusterDom[]>(() => {
        const selectedGeoSet = new Set(selectedGeo);
        const depotsSet = new Set(depots);
        const geographiesSet = new Set(geographies);
        const selectedDepotKeysSet = new Set(selectedDepotKeys);

        return (clusters ?? []).map((cluster): IGeoAmemdClusterDom => {
            const selectedDepotCount = cluster.geoKey === null ? 0 : (depots ?? []).filter((depot) => depot.startsWith(cluster.geoKey)).length;
            const isPreSelected = cluster.geoKey ? selectedGeoSet.has(cluster.geoKey) : false;
            const isChecked = cluster.geoKey ? geographiesSet.has(cluster.geoKey) : false;
            const isAllDepotChecked = cluster.depotCount === null ? false : cluster.depotCount === selectedDepotCount;
            return {
                ...cluster,
                isPreSelected, isChecked, isAllDepotChecked,
                depots: (cluster?.depots ?? []).map((depot) => ({
                    ...depot,
                    isChecked: depot?.depotKey ? depotsSet.has(depot.depotKey) : false,
                    isPreCheck: depot?.depotKey ? (selectedDepotKeysSet.has(depot.depotKey) && depotsSet.has(depot.depotKey)) : false,
                    isAdded: depot?.depotKey ? (!selectedDepotKeysSet.has(depot.depotKey) && depotsSet.has(depot.depotKey)) : false,
                    isRemoved: depot?.depotKey ? (selectedDepotKeysSet.has(depot.depotKey) && !depotsSet.has(depot.depotKey)) : false,
                }))
            };
        });

    }, [clusters, selectedGeo, selectedDepotKeys, depots, geographies])


    const clusterReviewDom = useMemo<IGeoAmemdClusterReviewDom[]>(() => {
        const selectedGeoSet = new Set(selectedGeo);
        const addedGeosSet = new Set(addedGeos);
        const removedGeosSet = new Set(removedGeos);
        const selectedDepotKeysSet = new Set(selectedDepotKeys);
        const addedDepotsSet = new Set(addedDepots);
        const removedDepotsSet = new Set(removedDepots);


        const isGeoShowOnReview = (arg: string | null) => arg === null ? false : (selectedGeoSet.has(arg) || addedGeosSet.has(arg) || removedGeosSet.has(arg));
        const isDepotShowOnReview = (arg: string | null) => arg === null ? false : (selectedDepotKeysSet.has(arg) || addedDepotsSet.has(arg) || removedDepotsSet.has(arg));

        return (clusters ?? []).filter((cluster) => isGeoShowOnReview(cluster?.geoKey ?? null)).map((cluster) => {
            const geoKey = cluster?.geoKey;
            return {
                ...cluster,
                isPreSelected: geoKey != null && selectedGeoSet.has(geoKey),
                isAdded: geoKey != null && addedGeosSet.has(geoKey),
                isRemoved: geoKey != null && removedGeosSet.has(geoKey),
                isExist: geoKey != null && (!removedGeosSet.has(geoKey) && selectedGeoSet.has(geoKey)),
                addedDepotCount: (cluster?.depots ?? []).filter((depot) => addedDepotsSet.has(depot.depotKey)).length ?? 0,
                removedDepotCount: (cluster?.depots ?? []).filter((depot) => removedDepotsSet.has(depot.depotKey)).length ?? 0,
                depots: (cluster?.depots ?? []).filter((depot) => isDepotShowOnReview(depot?.depotKey ?? null)).map((depot) => {
                    const depotKey = depot?.depotKey;
                    return {
                        ...depot,
                        isPreSelected: depotKey != null && selectedDepotKeysSet.has(depotKey),
                        isAdded: depotKey != null && addedDepotsSet.has(depotKey),
                        isRemoved: depotKey != null && removedDepotsSet.has(depotKey),
                        isExist: depotKey != null && (!removedDepotsSet.has(depotKey) && selectedDepotKeysSet.has(depotKey)),
                    }
                })
            }
        })

    }, [clusters, selectedGeo, selectedDepotKeys, addedGeos, removedGeos, addedDepots, removedDepots])


    const allDepotCheckHandler = useCallback((checked: boolean, geo: string) => {
        const actualGeo = (clusters ?? []).find((cluster) => cluster?.geoKey === geo);
        const depots = (actualGeo?.depots ?? []).map((depot) => depot?.depotKey ?? "");
        if (checked) {
            setdepots((prev) => Array.from(new Set([
                ...(prev ?? []),
                ...(depots ?? [])
            ])))
        } else {
            setdepots((prev) => (prev ?? []).filter((d) => !depots.includes(d)))
        }
    }, [clusters])


    const depotHandleByGeo = useCallback((checked: boolean, geo: string) => {
        const isPreSelected = geo ? new Set(selectedGeo).has(geo) : false;
        if (isPreSelected && checked) {
            const selectedDeports = (selectedDepotKeys ?? [])?.filter(depot => depot.startsWith(geo) ?? "");
            setdepots((prev) => {
                return [
                    ...(prev ?? []),
                    ...(selectedDeports ?? [])
                ]
            })
        }
        if (!checked) {
            setdepots((prev) => {
                const updated = (prev ?? [])?.filter(depot => !depot.startsWith(geo));
                return updated;
            })
        }

    }, [selectedGeo, selectedDepotKeys])


    const geoCheckHandler = useCallback((checked: boolean, geo: string) => {
        if (checked) setGeographies((prev) => [...(prev ?? []), geo]);
        if (!checked) setGeographies((prev) => (prev ?? []).filter((g) => g !== geo))
        depotHandleByGeo(checked, geo);
    }, [depotHandleByGeo])


    const geoHandleByDepot = useCallback((geo: string, depots: string[]) => {
        const isPreSelected = geo ? new Set(selectedGeo).has(geo) : false;
        const selectedDepot = (depots ?? []).filter((depot) => depot?.startsWith(geo)).length ?? 0;
        if (isPreSelected && selectedDepot === 0) {
            setGeographies((prev) => (prev ?? []).filter((g) => g !== geo))
        }

        if (isPreSelected && selectedDepot > 0) {
            setGeographies((prev) => [...new Set([...(prev ?? []), geo])]);
        }

    }, [selectedGeo])

    const removeDeport = useCallback((deport: string) => {
        const parentGeo = (deport ?? "").split("::")[0] ?? "";
        setdepots((prev) => {
            const updatedDepot = (prev ?? []).filter((d) => d !== deport);
            geoHandleByDepot(parentGeo, updatedDepot);
            return updatedDepot;
        });
    }, [geoHandleByDepot])


    const addDeport = useCallback((deport: string) => {
        const parentGeo = (deport ?? "").split("::")[0] ?? "";
        setdepots((prev) => {
            const updatedDepot = [...(prev ?? []), deport];
            geoHandleByDepot(parentGeo, updatedDepot);
            return updatedDepot;
        });
    }, [geoHandleByDepot])


    const depoCheckHandler = (checked: boolean, deport: string) => {
        if (!checked) removeDeport(deport)
        if (checked) addDeport(deport);
    }


    const geoRequestedDistribution = useMemo<IGeoRequestedDistribution[]>(() => {
        return (clusters ?? []).filter((cluster) => geographies?.includes(cluster?.geoKey ?? "")).map((cluster) => ({
            cluster_id: cluster?.clusterId ?? null,
            depots: (cluster?.depots ?? []).filter((depot) => depots?.includes(depot?.depotKey ?? "")).map((depot) => ({
                depot_id: depot?.depotId ?? null,
            }))
        }))
    }, [clusters, geographies, depots])


    return {
        initialGeoCount, initialDepotCount,
        addedGeos, addedGeoCount, removedGeos, removedGeoCount,
        addedDepots, addedDepotCount, removedDepots, removedDepotCount,
        clusterDom, clusterReviewDom, effectiveDate,
        businessJustification, geoRequestedDistribution,
        geoCheckHandler, depoCheckHandler, allDepotCheckHandler,
        setBusinessJustification, setEffectiveDate
    }

}

