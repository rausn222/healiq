/**
 * Shared utilities for CBU save operations (Save as Draft & Save Predecessor).
 * Extracted to eliminate duplication between useSaveAsDraft and useSavePredecessor.
 */
import { queryClient, API_BASE } from "@/lib/queryClient";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

export type TransitionResponse = {
    success: boolean;
    message?: string;
};

export const DEPOT_KEY_SEPARATOR = "::";

export const isDepotKey = (key: string): boolean => key.includes(DEPOT_KEY_SEPARATOR);

export const getDepotCodeFromKey = (key: string): string => {
    if (isDepotKey(key)) {
        const parts = key.split(DEPOT_KEY_SEPARATOR);
        return parts.at(-1) || key;
    }
    return key;
};

export const buildDistribution = (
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

            if (hasChannels) {
                const channelIds = channelsData
                    .filter((ch: any) => channels.includes(ch.code))
                    .map((ch: any) => ({ channel_id: ch.id }));
                distribution.channels = channelIds;
            }

            return distribution;
        })
        .filter(Boolean);
};

export const buildSourcingMatrix = (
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

export interface BuildPayloadParams {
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
    financeInputs?: IFinanceInput
}

export const buildCbuPayload = ({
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
    financeInputs
}: BuildPayloadParams) => ({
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
    shelf_life: form.shelfLife,
    predecessor_code: form.predecessorCode,
    header_code: form.headerCode,
    csd_index_no: form.csdIndexNo,
    assigned_person: form.assignedPerson,
    assigned_person_email: form.assignedPersonEmail,
    network_change_date: form.networkChangeDate,
    start_date: form.startDate,
    end_date: form.endDate,
    production_start: form.productionStart ?? form.production_start ?? entry?.productionStart ?? entry?.production_start ?? null,
    status: entry.networkStatus,
    finance_team_inputs: financeInputs,
    action: "save_as_draft",
    distribution: buildDistribution(selectedGeo, selectedDepots, channelMapping, apiClusters, channelsData),
    sourcing_matrix: buildSourcingMatrix(selectedGeo, selectedDepots, apiClusters, sourcingMode, centralizedGeo, centralizedDepots),
});

export const invalidateRelatedQueries = (cbuId: string) => {
    queryClient.invalidateQueries({ queryKey: ["cbu-listings"] });
    queryClient.invalidateQueries({ queryKey: ["api", "v1", "dashboard", "summary"] });
    queryClient.invalidateQueries({ queryKey: ["api", "v1", "dashboard", "stats"] });
    queryClient.invalidateQueries({ queryKey: ["api", "v1", "distribution", "cbu", cbuId] });
    queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`, "edit"] });
};
