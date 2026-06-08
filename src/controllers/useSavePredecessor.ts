import { queryClient, apiRequest, API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

type TransitionResponse = {
    success: boolean;
    message?: string;
};

const DEPOT_KEY_SEPARATOR = "::";

const isDepotKey = (key: string): boolean => key.includes(DEPOT_KEY_SEPARATOR);

const getDepotCodeFromKey = (key: string): string => {
    if (isDepotKey(key)) {
        const parts = key.split(DEPOT_KEY_SEPARATOR);
        return parts.at(-1) || key;
    }
    return key;
};

const buildDistribution = (
    geography: string[],
    depots: string[],
    channelMapping: Record<string, string[]>,
    clusterMap: any[],
    channelsData: any[]
) => {
    const selectedDepotKeys = depots;
    const selectedGeoSet = new Set(geography);
    const selectedDepotKeysByGeo = new Map<string, Set<string>>();

    selectedDepotKeys.forEach(key => {
        if (isDepotKey(key)) {
            const [geo, ...rest] = key.split(DEPOT_KEY_SEPARATOR);
            const depotCode = rest.join(DEPOT_KEY_SEPARATOR);
            const set = selectedDepotKeysByGeo.get(geo) || new Set<string>();
            set.add(depotCode);
            selectedDepotKeysByGeo.set(geo, set);
        }
    });

    return clusterMap
        .map(cluster => {
            if (!selectedGeoSet.has(cluster.cluster_name)) return null;

            const selectedDepots = new Set(selectedDepotKeys.map(getDepotCodeFromKey));

            const matchedDepotIds = cluster.depots
                .filter((d: any) => selectedDepots.has(d.depot_code))
                .map((d: any) => ({ depot_id: d.depot_id }));

            if (matchedDepotIds.length === 0) return null;

            const channels = channelMapping[cluster.cluster_name];
            const hasChannels = Array.isArray(channels) && channels.length > 0;

            const distribution: any = {
                cluster_id: cluster.cluster_id,
                depots: matchedDepotIds,
            };

            // Only include channels if they are selected
            if (hasChannels) {
                const channelIds = channelsData
                    .filter((ch: any) => channels.includes(ch.code))
                    .map((ch: any) => ({
                        channel_id: ch.id,
                    }));
                distribution.channels = channelIds;
            }

            return distribution;
        })
        .filter(Boolean);
};

const buildSourcingMatrix = (
    geography: string[],
    depots: string[],
    clusterMap: any[],
    sourcingMode?: string,
    centralizedGeo?: string[],
    centralizedDepots?: string[]
) => {
    const geoToUse = sourcingMode === "centralized" && centralizedGeo?.length ? centralizedGeo : geography;
    const depotsToUse = sourcingMode === "centralized" && centralizedDepots?.length ? centralizedDepots : depots;

    const selectedDepotKeys = depotsToUse;
    const selectedGeoSet = new Set(geoToUse);

    const depotsByGeo = new Map<string, Set<string>>();
    selectedDepotKeys.forEach(key => {
        if (isDepotKey(key)) {
            const [geo, ...rest] = key.split(DEPOT_KEY_SEPARATOR);
            const depotCode = rest.join(DEPOT_KEY_SEPARATOR);
            const set = depotsByGeo.get(geo) || new Set<string>();
            set.add(depotCode);
            depotsByGeo.set(geo, set);
        }
    });

    return clusterMap
        .map(cluster => {
            if (!selectedGeoSet.has(cluster.cluster_name)) return null;

            const depotSet = depotsByGeo.get(cluster.cluster_name);
            const matchedDepotIds = cluster.depots
                .filter((d: any) => depotSet?.has(d.depot_code))
                .map((d: any) => ({ depot_id: d.depot_id }));

            if (matchedDepotIds.length === 0) return null;

            return {
                cluster_id: cluster.cluster_id,
                depots: matchedDepotIds,
            };
        })
        .filter(Boolean);
};

interface BuildPayloadParams {
    form: any;
    entry: any;
    selectedGeo: string[];
    selectedDepots: string[];
    channelMapping: Record<string, string[]>;
    apiClusters: any[];
    channelsData: any[];
    sourcingMode?: string;
    centralizedGeo?: string[];
    centralizedDepots?: string[];
}

const buildSavePredecessorPayload = ({
    form,
    entry,
    selectedGeo,
    selectedDepots,
    channelMapping,
    apiClusters,
    channelsData,
    sourcingMode,
    centralizedGeo,
    centralizedDepots,
}: BuildPayloadParams) => {
    return {
        basepack_description: form.basepackDescription,
        business_group: form.bg,
        profit_centre: form.profitCentre,
        sales_category: form.salesCategory,
        small_c: form.smallC,
        brand: form.brand,
        format: form.format,
        material_description: form.materialDescription,
        network_type: form.typeOfNetwork,
        copy_from_resource_code: form.copyCbu,
        case_config: Number(form.caseConfig),
        ean: form.ean,
        itf: form.itf,
        net_weight_g: Number(form.netWeight),
        gross_weight_g: Number(form.grossWeight),
        length_mm: Number(form.length),
        width_mm: Number(form.width),
        height_mm: Number(form.height),
        predecessor_code: form.predecessorCode,
        header_code: form.headerCode,
        csd_index_no: form.csdIndexNo,
        assigned_person: form.assignedPerson,
        assigned_person_email: form.assignedPersonEmail,
        network_change_date: form.networkChangeDate,
        start_date: form.startDate,
        end_date: form.endDate,
        status: entry.networkStatus,
        action: "save_as_draft",
        distribution: buildDistribution(
            selectedGeo,
            selectedDepots,
            channelMapping,
            apiClusters,
            channelsData
        ),
        sourcing_matrix: buildSourcingMatrix(
            selectedGeo,
            selectedDepots,
            apiClusters,
            sourcingMode,
            centralizedGeo,
            centralizedDepots
        ),
    };
};

const invalidateRelatedQueries = (cbuId: string) => {
    queryClient.invalidateQueries({
        queryKey: ["cbu-listings"],
    });
    queryClient.invalidateQueries({
        queryKey: ["api", "v1", "dashboard", "summary"],
    });
    queryClient.invalidateQueries({
        queryKey: ["api", "v1", "dashboard", "stats"],
    });
    queryClient.invalidateQueries({
        queryKey: ["api", "v1", "distribution", "cbu", cbuId],
    });
    queryClient.invalidateQueries({
        queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`, "edit"],
    });
};

interface UseSavePredecessorParams {
    cbuId: string;
    form: any;
    entry: any;
    selectedDepots: string[];
    selectedGeo: string[];
    channelMapping: Record<string, string[]>;
    apiClusters: any[];
    channelsData: any[];
    onSuccess?: () => void;
    sourcingMode?: string;
    centralizedGeo?: string[];
    centralizedDepots?: string[];
}

export function useSavePredecessor({
    cbuId,
    form,
    entry,
    selectedDepots,
    selectedGeo,
    channelMapping,
    apiClusters,
    channelsData,
    onSuccess,
    sourcingMode,
    centralizedGeo,
    centralizedDepots,
}: UseSavePredecessorParams) {
    const { toast } = useToast();
    const [isPending, setIsPending] = useState(false);

    const handleSavePredecessor = async () => {
        if (!form || !entry) return;
        if (!form.predecessorCode) {
            toast({
                title: "Predecessor Code Required",
                description: "Please select a predecessor code before saving",
                variant: "destructive",
            });
            return;
        }

        try {
            setIsPending(true);

            const payload = buildSavePredecessorPayload({
                form,
                entry,
                selectedGeo,
                selectedDepots,
                channelMapping,
                apiClusters,
                channelsData,
                sourcingMode,
                centralizedGeo,
                centralizedDepots,
            });

            const res = await apiRequest<TransitionResponse>(
                "PATCH",
                `/api/v1/cbu-listings/${cbuId}`,
                payload
            );

            if (!res.success) {
                throw new Error(res.message ?? "Failed to save predecessor");
            }

            invalidateRelatedQueries(cbuId);

            toast({
                title: `${entry?.cbuCode} predecessor saved successfully`,
                className: "bg-emerald-400 text-white border-emerald-500"
            });

            if (onSuccess) {
                onSuccess();
            }
        } catch (error: any) {
            toast({
                title: "Save Predecessor Failed",
                description: error.message || "An error occurred while saving the predecessor",
                variant: "destructive",
            });
        } finally {
            setIsPending(false);
        }
    };

    return {
        handleSavePredecessor,
        isPending,
    };
}
