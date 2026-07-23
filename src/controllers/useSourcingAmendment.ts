import { useMemo, useState, useEffect } from "react";

import { 
    ISourcingMatrixItem, IAmendCluster, IAmendDepot,
    ISourcingDom, type TSourcingType, type TDataField
} from "@/../shared/types/amendment-request";


interface IUseSourcingAmendmentProps {
    sourcingMatrix: ISourcingMatrixItem[] | null;
    clusters: IAmendCluster[] | null;
}


const getDepotFromKey = (key: string) => key.split("::")[1] ?? "";

const getInitialSourcing = (
  sourcingMatrix: ISourcingMatrixItem[] = [],
  clusters: IAmendCluster[] = []
): Record<string, string> => {
    if (!sourcingMatrix.length || !clusters.length) return {};
    const clusterMap = new Map<number, IAmendCluster>();
    const depotMapByClusterId = new Map<number, Map<number, IAmendDepot>>();
    const globalDepotMap = new Map<number, IAmendDepot>();
    clusters.forEach((cluster) => {
        clusterMap.set(cluster.clusterId, cluster);
        const depotMap = new Map<number, IAmendDepot>();
        cluster.depots?.forEach((depot) => {
            depotMap.set(depot.depotId, depot);
            globalDepotMap.set(depot.depotId, depot);
        });
        depotMapByClusterId.set(cluster.clusterId, depotMap);
    });

    return sourcingMatrix.reduce<Record<string, string>>((acc, sourceCluster) => {
        const matchedCluster = clusterMap.get(sourceCluster.cluster_id);
        const currentDepotMap = depotMapByClusterId.get(sourceCluster.cluster_id);
        if (!matchedCluster || !currentDepotMap) return acc;
        sourceCluster.depots?.forEach((sourceDepot) => {
            const currentDepot = currentDepotMap.get(sourceDepot.depot_id);
            const sourcingDepot = globalDepotMap.get(sourceDepot.sourcing_depot_id);
            if (!currentDepot || !sourcingDepot) return;
            const key = `${matchedCluster.geoKey}::${currentDepot.depotName}`;
            const value = sourcingDepot.depotName;
            acc[key] = value;
        });
        return acc;
    }, {});
};





export const useSourcingAmendment = ({
    sourcingMatrix, clusters
}: IUseSourcingAmendmentProps) => {
    const [effectiveDate, setEffectiveDate] = useState<TDataField>(null);
    const [sourcingType, setSourcingType] = useState<TSourcingType>("decentralized");
    const [depotSourceMap, setDepotSourceMap] = useState<Record<string, string>>(() =>({
        ...getInitialSourcing(sourcingMatrix ?? [], clusters ?? [])
    }));
    const [businessJustification, setBusinessJustification] = useState<string>("");

    const initialSourcing = useMemo(()=>{
        if (!sourcingMatrix?.length || !clusters?.length) return {};
        return getInitialSourcing(sourcingMatrix, clusters);
    },[sourcingMatrix, clusters])
    
    useEffect(() => {
        setDepotSourceMap(initialSourcing);
    }, [initialSourcing]);

    const isChangedDepotSourceMap = useMemo(()=>{
        const preDepotSourceMap = {...getInitialSourcing(sourcingMatrix ?? [], clusters ?? [])};
        const keys1 = Object.keys(preDepotSourceMap);
        const keys2 = Object.keys(depotSourceMap);
        if (keys1.length !== keys2.length) return false;
        return keys1.every((key) => preDepotSourceMap[key] === depotSourceMap[key])
    },[clusters, sourcingMatrix, depotSourceMap])

    const sourcingClusterMap = useMemo(()=>{
        const sourcingClusterIds = new Set(
            (sourcingMatrix ?? []).map((item) => item.cluster_id)
        );
        return Object.fromEntries(
            (clusters ?? [])
            .filter((cluster) => sourcingClusterIds.has(cluster.clusterId))
            .map((cluster)=>[cluster.geoKey, cluster.clusterId])
        )
    },[clusters, sourcingMatrix])

    const depotMap = useMemo(()=>{
        const sourcingClusterIds = new Set(
            (sourcingMatrix ?? []).map((item) => item.cluster_id)
        );
        return Object.fromEntries(
            (clusters ?? [])
            .filter((cluster) => sourcingClusterIds.has(cluster.clusterId))
            .flatMap((cluster) => cluster.depots ?? [])
            .map((depot) => [depot.depotName, depot.depotId])
        );
    },[clusters, sourcingMatrix]);


    const actualDepotMap = useMemo<string[]>(() => {
        if (!sourcingMatrix?.length || !clusters?.length) return [];
        const clusterMap = new Map<number, IAmendCluster>();
        clusters.forEach((cluster) => {
            clusterMap.set(cluster.clusterId, cluster);
        });
        return sourcingMatrix.flatMap((sourceCluster) => {
            const matchedCluster = clusterMap.get(sourceCluster.cluster_id);
            if (!matchedCluster) return [];
            const depotMap = new Map<number, IAmendDepot>();
            matchedCluster.depots?.forEach((depot) => {
                depotMap.set(depot.depotId, depot);
            });
            return (sourceCluster.depots ?? []).map((sourceDepot) => {
                const matchedDepot = depotMap.get(sourceDepot.depot_id);
                return matchedDepot
                ? `${matchedCluster.geoKey}::${matchedDepot.depotName}`
                : null;
            }).filter((item): item is string => Boolean(item));
        });
    }, [sourcingMatrix, clusters]);

    const sourcingDom = useMemo<ISourcingDom[]>(() => {
        return (actualDepotMap ?? []).map(item => {
            const [geography = "", selectedDepot = ""] = item.split("::");

            return {
                geography,
                selectedDepot,
                depotKey: item
            };
        });
    }, [actualDepotMap]);


    const isCentralized = useMemo(() => {
        return Object.entries(depotSourceMap).some(([depotKey, sourceDepot]) => {
            const originalDepot = getDepotFromKey(depotKey);

            return Boolean(sourceDepot && sourceDepot !== originalDepot);
        });
    }, [depotSourceMap]);

    useEffect(() => {
        setSourcingType(isCentralized ? "centralized" : "decentralized");
    }, [isCentralized]);

    const changeSourcingTypeHandler = (type: TSourcingType) => {
        setSourcingType(type);
    };


    const disabledDepotSet = useMemo<Set<string>>(() => {
        const disabledSet = new Set<string>();

        Object.entries(depotSourceMap).forEach(([depotKey, sourceDepot]) => {
            const originalDepot = getDepotFromKey(depotKey);

            if (sourceDepot && sourceDepot !== originalDepot) {
                disabledSet.add(sourceDepot);
            }
        });

        return disabledSet;
    }, [depotSourceMap]);

    const hiddenDepotSet = useMemo<Set<string>>(() => {
        const hiddenSet = new Set<string>();

        Object.entries(depotSourceMap).forEach(([depotKey, sourceDepot]) => {
            const originalDepot = getDepotFromKey(depotKey);

            if (sourceDepot && sourceDepot !== originalDepot) {
                hiddenSet.add(originalDepot);
            }
        });

        return hiddenSet;
    }, [depotSourceMap]);

    const sourcingDepots = useMemo<string[]>(() => {
        const allDepots = [
            ...new Set(
                (actualDepotMap ?? [])
                    .map(item => getDepotFromKey(item))
                    .filter(Boolean)
            )
        ];

        return allDepots.filter(depot => !hiddenDepotSet.has(depot));
    }, [actualDepotMap, hiddenDepotSet]);

    const changeDepotSourceMapHandler = (key: string, value: string) => {
        const selectedDepot = getDepotFromKey(key);

        setDepotSourceMap(prev => {
            const nextMap = { ...prev };

            Object.keys(nextMap).forEach(depotKey => {
                const originalDepot = getDepotFromKey(depotKey);

                if (originalDepot === selectedDepot) {
                    nextMap[depotKey] = value;
                }
            });

            return nextMap;
        });
    };

    const resetDepotSourceMapHandler = (key: string) => {
        const selectedDepot = getDepotFromKey(key);

        setDepotSourceMap(prev => {
            const nextMap = { ...prev };

            Object.keys(nextMap).forEach(depotKey => {
                const originalDepot = getDepotFromKey(depotKey);

                if (originalDepot === selectedDepot) {
                    nextMap[depotKey] = selectedDepot;
                }
            });

            return nextMap;
        });
    };

    const sourcingReviewDom = useMemo(()=>{
        return Object.entries(depotSourceMap).map(([key, value]) => {
            const [geoName, depotId] = key?.split("::") ?? [];

            return {
                geoName, depotId,
                sourcingDepotId: value,
                isCentralized: depotId !== value

            }
        });
    },[depotSourceMap])


    const sourcingMap = useMemo(()=>{
        const groupedMap = Object.entries(depotSourceMap).reduce<Record<string, ISourcingMatrixItem>>((acc, [depotKey, sourcingDepotName]) => {
            const [clusterName, depotName] = depotKey.split("::");
            const clusterId = sourcingClusterMap[clusterName];
            const depotId = depotMap[depotName];
            const sourcingDepotId = depotMap[sourcingDepotName];
            if (clusterId === undefined || depotId === undefined || sourcingDepotId === undefined) return acc;

            if (!acc[clusterId]) {
                acc[clusterId] = {
                    cluster_id: clusterId,
                    depots: [],
                };
            }

            (acc[clusterId].depots ?? []).push({
                depot_id: depotId,
                sourcing_depot_id: sourcingDepotId,
                is_centralized: depotName !== sourcingDepotName,
            });

            return acc;
        }, {});
        return Object.values(groupedMap);
    },[depotMap, sourcingClusterMap, depotSourceMap])

    // console.log({depotSourceMap, initialSourcing})

    return {
        sourcingType,
        changeSourcingTypeHandler,
        sourcingDom,
        depotSourceMap,
        sourcingDepots,
        disabledDepotSet,
        sourcingReviewDom,
        businessJustification,
        effectiveDate, 
        sourcingMap,
        isChangedDepotSourceMap,
        changeDepotSourceMapHandler,
        resetDepotSourceMapHandler,
        setBusinessJustification,
        setEffectiveDate
    };
}