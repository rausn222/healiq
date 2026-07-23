import { useMemo, useState, useCallback, useEffect } from "react";
import {
    type TDataField,
    ICustomerChain,
    ISubChannelCustomerChain,
    IClusterCustomerChain,
    ISubChannelCustomerChainDom,
    IClusterCustomerChainDom,
    IPayloadItem,
    IPayloadSubchannel,
    IClusterCustomerChainMap,
    ICustomerChainsReview,
    ISubchannelReview,
    IReviewItem
} from "@/../shared/types/amendment-request";

interface ICustomerChainAmmendmentsProps {
    customerChains: IClusterCustomerChain[] | null;
    selectedGeo: string[] | null;
    customerChainsMap?: IClusterCustomerChainMap[] | null;
}

export const getCustomerChainSelectionKey = (
    cluster: string,
    subchannel: string
): string => `${cluster}::${subchannel}`;

const hasCustomerChainCode = (customerChain: ICustomerChain): boolean =>
    Boolean(customerChain.customer_chain_code);

const mapCustomerChains = (
    customerChains: ICustomerChain[] | null | undefined
): string[] =>
    (customerChains ?? [])
        .filter(hasCustomerChainCode)
        .map((customerChain) => customerChain.customer_chain_code);

const mapSubChannelCustomerChain = (
    subChannelCustomerChain: ISubChannelCustomerChain
): ISubChannelCustomerChainDom => ({
    subchannel: subChannelCustomerChain.subchannel,
    customerChains: mapCustomerChains(subChannelCustomerChain.customer_chains),
});

const mapSubChannelCustomerChains = (
    subchannels: ISubChannelCustomerChain[] | null | undefined
): ISubChannelCustomerChainDom[] =>
    (subchannels ?? []).filter((item) => item.subchannel !== "Unknown").map(mapSubChannelCustomerChain);

const isSelectedCluster = (
    clusterCustomerChain: IClusterCustomerChain,
    selectedGeoSet: Set<string>
): boolean => selectedGeoSet.has(clusterCustomerChain.cluster);

const mapClusterCustomerChain = (
    clusterCustomerChain: IClusterCustomerChain
): IClusterCustomerChainDom => ({
    cluster: clusterCustomerChain.cluster,
    subchannels: mapSubChannelCustomerChains(clusterCustomerChain.subchannels),
});

const getInitialSelectedCustomerChains = (
    customerChainDom: IClusterCustomerChainDom[]
): Record<string, string[]> => {
    return customerChainDom.reduce<Record<string, string[]>>((acc, clusterDom) => {
        const cluster = clusterDom.cluster ?? "";

        (clusterDom.subchannels ?? []).forEach((subchannelDom) => {
            const subchannel = subchannelDom.subchannel ?? "";

            if (!cluster || !subchannel) return;

            const selectionKey = getCustomerChainSelectionKey(cluster, subchannel);

            acc[selectionKey] = [];
        });

        return acc;
    }, {});
};

const normalizeArray = (values: string[] = []): string[] => {
    return [...new Set(values)].sort((a, b) => a.localeCompare(b));
};

const areStringArraysEqual = (
    firstArray: string[] = [],
    secondArray: string[] = []
): boolean => {
    const normalizedFirstArray = normalizeArray(firstArray);
    const normalizedSecondArray = normalizeArray(secondArray);

    if (normalizedFirstArray.length !== normalizedSecondArray.length) {
        return false;
    }

    return normalizedFirstArray.every(
        (value, index) => value === normalizedSecondArray[index]
    );
};

export const hasSelectedCustomerChainChanges = (
    initialSelectedCustomerChains: Record<string, string[]>,
    selectedCustomerChains: Record<string, string[]>
): boolean => {
    const allKeys = new Set([
        ...Object.keys(initialSelectedCustomerChains),
        ...Object.keys(selectedCustomerChains),
    ]);

    return Array.from(allKeys).some((key) => {
        return !areStringArraysEqual(
            initialSelectedCustomerChains[key] ?? [],
            selectedCustomerChains[key] ?? []
        );
    });
};

const getSelectedCustomerChainCodes = (
    selectedCustomerChains: Record<string, string[]>,
    cluster: string,
    subchannel: string
): string[] => {
    const key = getCustomerChainSelectionKey(cluster, subchannel);
    return selectedCustomerChains[key] ?? [];
};

const isSelectedCustomerChain = (
    customerChain: ICustomerChain,
    selectedCustomerChainCodes: string[]
): boolean => {
    return selectedCustomerChainCodes.includes(customerChain.customer_chain_code);
};

const mapCustomerChainToPayloadSubchannel = (
    subchannel: string,
    customerChain: ICustomerChain
): IPayloadSubchannel => ({
    channel: "MT",
    subchannel,
    customer_chain_id: customerChain.id,
});

const createPayloadForSubchannel = (
    cluster: string,
    subchannelItem: ISubChannelCustomerChain,
    selectedCustomerChains: Record<string, string[]>
): IPayloadSubchannel[] => {
    const selectedCustomerChainCodes = getSelectedCustomerChainCodes(
        selectedCustomerChains,
        cluster,
        subchannelItem.subchannel
    );

    if (selectedCustomerChainCodes.length === 0) {
        return [];
    }

    return subchannelItem.customer_chains
        .filter((customerChain) =>
            isSelectedCustomerChain(customerChain, selectedCustomerChainCodes)
        )
        .map((customerChain) =>
            mapCustomerChainToPayloadSubchannel(
                subchannelItem.subchannel,
                customerChain
            )
        );
};

const createPayloadSubchannels = (
    clusterItem: IClusterCustomerChain,
    selectedCustomerChains: Record<string, string[]>
): IPayloadSubchannel[] => {
    return clusterItem.subchannels.flatMap((subchannelItem) =>
        createPayloadForSubchannel(
            clusterItem.cluster,
            subchannelItem,
            selectedCustomerChains
        )
    );
};

const createPayloadItem = (
    clusterItem: IClusterCustomerChain,
    selectedCustomerChains: Record<string, string[]>
): IPayloadItem => ({
    cluster: clusterItem.cluster,
    subchannels: createPayloadSubchannels(clusterItem, selectedCustomerChains),
});

const hasSelectedSubchannels = (payloadItem: IPayloadItem): boolean => {
    return payloadItem.subchannels.length > 0;
};







export const useCustomerChainAmmendments = ({
    customerChains,
    selectedGeo,
    customerChainsMap
}: ICustomerChainAmmendmentsProps) => {
    const [effectiveDate, setEffectiveDate] = useState<TDataField>(null);
    const [businessJustification, setBusinessJustification] = useState<string>("");
    const [selectedCustomerChains, setSelectedCustomerChains] = useState<Record<string, string[]>>({});

    const selectedGeoSet = useMemo(
        () => new Set(selectedGeo ?? []),
        [selectedGeo]
    );

    const customerChainDom = useMemo<IClusterCustomerChainDom[]>(() => {
        return (customerChains ?? [])
            .filter((clusterCustomerChain) =>
                isSelectedCluster(clusterCustomerChain, selectedGeoSet)
            )
            .map(mapClusterCustomerChain);
    }, [customerChains, selectedGeoSet]);

    const initialSelectedCustomerChains = useMemo<Record<string, string[]>>(() => {
        // Start with empty arrays for every subchannel in the selected geo
        const domKeys = getInitialSelectedCustomerChains(customerChainDom);

        // Overlay with any pre-existing selections from the server (customerChainsMap)
        const mapKeys = (customerChainsMap ?? []).reduce<Record<string, string[]>>((acc, cc) => {
            const key = `${cc.cluster}::${cc.subchannel === "MT Retail" ? "RETAIL" : cc.subchannel}`;
            acc[key] = (cc.customer_chains ?? []).map((customer) => customer?.customer_chain_code ?? "");
            return acc;
        }, {});

        return { ...domKeys, ...mapKeys };
    }, [customerChainDom, customerChainsMap]);

    useEffect(() => {
        setSelectedCustomerChains(initialSelectedCustomerChains);
    }, [initialSelectedCustomerChains]);

    const handleCustomerChainChange = useCallback(
        (key: string, values: string[]) => {
            setSelectedCustomerChains((prev) => ({
                ...prev,
                [key]: values
            }));
        },
        []
    );

    const handleSelectAllClusterCustomerChains = useCallback(
        (cluster: string) => {
            const clusterDom = customerChainDom.find(
                (item) => item.cluster === cluster
            );

            if (!clusterDom) return;

            setSelectedCustomerChains((prev) => {
                const updatedSelectedCustomerChains = { ...prev };

                (clusterDom.subchannels ?? []).forEach((subchannelDom) => {
                    const selectionKey = getCustomerChainSelectionKey(
                        cluster,
                        subchannelDom.subchannel ?? ""
                    );

                    updatedSelectedCustomerChains[selectionKey] = [
                        ...(subchannelDom.customerChains ?? []),
                    ];
                });

                return updatedSelectedCustomerChains;
            });
        },
        [customerChainDom]
    );

    const handleClearClusterCustomerChains = useCallback(
        (cluster: string) => {
            const clusterDom = customerChainDom.find(
                (item) => item.cluster === cluster
            );

            if (!clusterDom) return;

            setSelectedCustomerChains((prev) => {
                const updatedSelectedCustomerChains = { ...prev };

                (clusterDom.subchannels ?? []).forEach((subchannelDom) => {
                    const selectionKey = getCustomerChainSelectionKey(
                        cluster,
                        subchannelDom.subchannel ?? ""
                    );

                    updatedSelectedCustomerChains[selectionKey] = [];
                });

                return updatedSelectedCustomerChains;
            });
        },
        [customerChainDom]
    );



    const getCustomerChainDiff = useMemo<Record<string, ICustomerChainsReview>>(() => {
        const diff: Record<string, ICustomerChainsReview> = {};

        const allKeys = new Set([
            ...Object.keys(initialSelectedCustomerChains),
            ...Object.keys(selectedCustomerChains),
        ]);

        allKeys.forEach((key) => {
            const initialItems = initialSelectedCustomerChains[key] ?? [];
            const selectedItems = selectedCustomerChains[key] ?? [];

            const initialSet = new Set(initialItems);
            const selectedSet = new Set(selectedItems);

            const added = selectedItems.filter((item) => !initialSet.has(item));
            const removed = initialItems.filter((item) => !selectedSet.has(item));
            const unchanged = selectedItems.filter((item) => initialSet.has(item));

            diff[key] = {
                added,
                removed,
                unchanged,
            };
        });

        return diff;
    }, [initialSelectedCustomerChains, selectedCustomerChains]);


    const customerChainReviewDom = useMemo<IReviewItem[]>(()=>{
        const reviewMap = new Map<string, ISubchannelReview[]>();

        Object.entries(getCustomerChainDiff).forEach(([key, customerChainsDiff]) => {
            // Only include subchannels that have actual additions or removals
            if (customerChainsDiff.added.length === 0 && customerChainsDiff.removed.length === 0) return;

            const [cluster, subchannel] = key.split("::");

            if (!reviewMap.has(cluster)) {
                reviewMap.set(cluster, []);
            }

            reviewMap.get(cluster)?.push({
                subchannel,
                customerChains: customerChainsDiff,
            });
        });

        return Array.from(reviewMap.entries()).map(([cluster, subchannels]) => ({
            cluster,
            subchannels,
        }));

    },[getCustomerChainDiff])


    const hasCustomerChainChanges = useMemo(() => {
        return hasSelectedCustomerChainChanges(
            initialSelectedCustomerChains,
            selectedCustomerChains
        );
    }, [initialSelectedCustomerChains, selectedCustomerChains]);

    const createCustomerChainPayload: IPayloadItem[] = useMemo(() => {
        return (customerChains ?? [])
            .map((clusterItem) =>
                createPayloadItem(clusterItem, selectedCustomerChains)
            )
            .filter(hasSelectedSubchannels);
    }, [selectedCustomerChains, customerChains]);




    return {
        effectiveDate, 
        customerChainDom,
        customerChainReviewDom,
        selectedCustomerChains,
        businessJustification,
        hasCustomerChainChanges,
        createCustomerChainPayload,
        setEffectiveDate,
        handleCustomerChainChange,
        handleSelectAllClusterCustomerChains,
        handleClearClusterCustomerChains,
        setBusinessJustification,
        setSelectedCustomerChains,
    };
};