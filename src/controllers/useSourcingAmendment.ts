import { useState, useMemo, useEffect } from "react";
import {
    TSourcingType,
    ISourcingAmendmentProps,
    ISourcingDom
} from "@/../shared/types/amendment-request";

interface IUseSourcingAmendmentProps {
    sourcingMatrix: string[] | null;
    initialDepotSourceMap: Record<string, string>;
}

const getDepotFromKey = (key: string) => key.split("::")[1] ?? "";

const createDepotSourceMap = (
    sourcingMatrix: string[] | null
): Record<string, string> => {
    return Object.fromEntries(
        (sourcingMatrix ?? []).map(item => [item, getDepotFromKey(item)])
    ) as Record<string, string>;
};

export const useSourcingAmendment = ({
    sourcingMatrix, initialDepotSourceMap
}: IUseSourcingAmendmentProps): ISourcingAmendmentProps => {
    const [sourcingType, setSourcingType] = useState<TSourcingType>("decentralized");

    const [depotSourceMap, setDepotSourceMap] = useState<Record<string, string>>(() =>({
        ...createDepotSourceMap(sourcingMatrix), ...initialDepotSourceMap
    }));

    console.log({sourcingMatrix})

    useEffect(() => {
        setDepotSourceMap(createDepotSourceMap(sourcingMatrix));
    }, [sourcingMatrix]);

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

    const sourcingDom = useMemo<ISourcingDom[]>(() => {
        return (sourcingMatrix ?? []).map(item => {
            const [geography = "", selectedDepot = ""] = item.split("::");

            return {
                geography,
                selectedDepot,
                depotKey: item
            };
        });
    }, [sourcingMatrix]);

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
                (sourcingMatrix ?? [])
                    .map(item => getDepotFromKey(item))
                    .filter(Boolean)
            )
        ];

        return allDepots.filter(depot => !hiddenDepotSet.has(depot));
    }, [sourcingMatrix, hiddenDepotSet]);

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

    return {
        sourcingType,
        changeSourcingTypeHandler,
        sourcingDom,
        depotSourceMap,
        sourcingDepots,
        disabledDepotSet,
        changeDepotSourceMapHandler,
        resetDepotSourceMapHandler
    };
};