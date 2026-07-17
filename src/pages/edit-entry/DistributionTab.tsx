import React, { useCallback, useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Building2,
    Globe,
    Users,
    Info,
    MapPin,
    Radio,
    Check,
} from "lucide-react";
import { GeographyDepot } from "../../components/GeographyDepot";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CustomerMappingTab } from "./CustomerMappingTab";
import {
    CHANNEL_BY_GEOGRAPHY,
    COVERAGE_BY_GEO_DEPOT_AND_CHANNEL,
    DEPOT, DEPOT_SELECTION_MESSAGE,
    DISTRIBUTION_MATRIX_PREVIEW,
    GEO,
    GEOGRAPHY_AND_DEPOT,
    SELECT_GEO_DEPOT_CHANNEL_TO_SEE_DISTRIBUTION,
    STOCK_DISPATCHED
} from "@/lib/constants";

interface DistributionTabProps {
    distributionTab: "geo-depot" | "geo-channel" | "summary" | "customer-mapping";
    onDistributionTabChange: (tab: string) => void;
    selectedGeo: string[];
    selectedDepotKeys: string[];
    allClustersSelected: boolean;
    selectedDepots: string[];
    totalDepots: number;
    toggleAllClusters: () => void;
    handleToggleAllDepots: () => void;
    toggleArrayItem: (key: string, value: any) => void;
    isReadOnly: boolean;
    entryNetworkStatus: string;
    topChannels: any[];
    mtSubChannels: any[];
    leafChannels: any[];
    selectedLeafCount: number;
    channelMapping: Record<string, string[]>;
    toggleGeoChannel: (geo: string, code: string) => void;
    toggleAllGeoChannels: (geo: string) => void;
    toggleColumnChannel: (code: string) => void;
    toggleAllColumnsAllGeos: () => void;
    clusters: any[];
    sortChannels: (channels: string[]) => string[];
    depotCodesForGreenHighlight?: string[];
    predecessorDistribution?: any[];
    isCopyPredecessorChecked?: boolean;
    onCopyPredecessorChange?: (checked: boolean) => void;
    customerMappingSelections?: Record<string, Record<string, string[]>>;
    onCustomerMappingChange?: (cluster: string, channel: string, selectedChains: string[]) => void;
}

export const DistributionTab: React.FC<DistributionTabProps> = ({
    distributionTab,
    onDistributionTabChange,
    selectedGeo,
    selectedDepotKeys,
    allClustersSelected,
    selectedDepots,
    totalDepots,
    toggleAllClusters,
    handleToggleAllDepots,
    toggleArrayItem,
    isReadOnly,
    entryNetworkStatus,
    topChannels,
    mtSubChannels,
    leafChannels,
    selectedLeafCount,
    channelMapping,
    toggleGeoChannel,
    toggleAllGeoChannels,
    toggleColumnChannel,
    toggleAllColumnsAllGeos,
    clusters,
    sortChannels,
    depotCodesForGreenHighlight = [],
    predecessorDistribution = [],
    isCopyPredecessorChecked = false,
    onCopyPredecessorChange,
    customerMappingSelections = {},
    onCustomerMappingChange,
}) => {
    const isDistributionSourcingDisabled =
        entryNetworkStatus === "Stock Movement Initiated" || entryNetworkStatus === "Network Transition Complete";

    // Calculate count of selected depots with stock movement initiated
    const selectedDepotsWithStockMovement = selectedDepots.filter((depot: string) =>
        depotCodesForGreenHighlight.includes(depot)
    ).length;

    // Memoized helper for channel state calculation
    const allMtSubCodes = useMemo(() => mtSubChannels.map(c => c.code), [mtSubChannels]);

    const colState = useCallback(
        (code: string): boolean | "indeterminate" => {
            const codes = code === "MT" ? allMtSubCodes : [code];
            const all = selectedGeo.every((g) =>
                codes.every((c) => (channelMapping[g] || []).includes(c))
            );
            const some = selectedGeo.some((g) =>
                codes.some((c) => (channelMapping[g] || []).includes(c))
            );
            const checkSelectedGeo = some ? "indeterminate" : false;
            return all ? true : checkSelectedGeo;
        },
        [selectedGeo, channelMapping, allMtSubCodes]
    );

    const allColState = useMemo((): boolean | "indeterminate" => {
        const leafCodes = leafChannels.map(c => c.code);
        const all = selectedGeo.every((g) =>
            leafCodes.every((c) => (channelMapping[g] || []).includes(c))
        );
        const some = selectedGeo.some((g) =>
            leafCodes.some((c) => (channelMapping[g] || []).includes(c))
        );
        const checkSelectedGeo = some ? "indeterminate" : false;
        return all ? true : checkSelectedGeo;
    }, [selectedGeo, channelMapping, leafChannels]);

    const normalizeCustomerMappingChannel = (channel: string) => {
        let normalized = channel.toUpperCase().trim();
        if (normalized === "MT RETAIL") {
            return "MT RETAIL";
        }
        normalized = normalized.replace(/^MT\s+/, "").trim();
        if (normalized === "RETAIL") {
            return "MT RETAIL";
        }
        return normalized;
    };

    const getCustomerMappingValues = (geo: string, channel: string) => {
        const normalizedChannel = normalizeCustomerMappingChannel(channel);
        const clusterSelections = customerMappingSelections[geo] || {};
        const values = clusterSelections[normalizedChannel] || clusterSelections[channel] || [];
        return Array.isArray(values) ? values.filter(Boolean) : [];
    };

    // Pill component for column header toggles
    // Pill component for column header toggles
    interface ColPillProps {
        label: string;
        state: boolean | "indeterminate";
        disabled?: boolean;
    }
    const ColPill = useCallback((props: ColPillProps) => {
        const { label, state, disabled = false } = props;
        let stateClasses: string;
        if (state === true) {
            stateClasses = "bg-[#00b0d7] border-[#00b0d7] text-white";
        } else if (state === "indeterminate") {
            stateClasses = "bg-[#00b0d7]/10 border-[#00b0d7]/30 text-[#00b0d7]";
        } else {
            stateClasses =
                "bg-white border-border text-muted-foreground hover:border-[#00b0d7]/40";
        }

        const disabledClasses = disabled
            ? "opacity-50 cursor-not-allowed select-none"
            : "cursor-pointer";

        return (
            <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-all ${stateClasses} ${disabledClasses}`}
                aria-disabled={disabled}
                data-disabled={disabled ? "true" : "false"}
            >
                {label}
            </div>
        );
    }, []);

    const readOnlyClass = (isReadOnly: boolean) =>
        isReadOnly ? "opacity-50 cursor-not-allowed" : "cursor-pointer";

    return (
        <Tabs
            value={distributionTab}
            onValueChange={onDistributionTabChange}
            className="w-full"
        >
            <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="geo-depot" className="text-xs">
                    <Building2 className="h-3.5 w-3.5 mr-1.5" />
                    Geo → DC
                </TabsTrigger>
                <TabsTrigger value="geo-channel" className="text-xs">
                    <Radio className="h-3.5 w-3.5 mr-1.5" />
                    Geo → Channel
                </TabsTrigger>
                <TabsTrigger value="customer-mapping" className="text-xs">
                    <Users className="h-3.5 w-3.5 mr-1.5" />
                    Customer Mapping
                </TabsTrigger>
                <TabsTrigger value="summary" className="text-xs">
                    <Info className="h-3.5 w-3.5 mr-1.5" />
                    Summary
                </TabsTrigger>
            </TabsList>

            <TabsContent value="geo-depot" className="mt-0">
                <Card data-testid="distribution-geography-depot">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Globe className="h-4 w-4 text-primary" />
                                <h3 className="text-sm font-semibold">{GEOGRAPHY_AND_DEPOT}</h3>
                                <Badge variant="secondary" className="text-[10px]">
                                    {selectedGeo.length}/{clusters.length} {GEO}
                                </Badge>
                                <Badge variant="outline" className="text-[10px]">
                                    {selectedDepots.length}/{totalDepots} {DEPOT}
                                </Badge>
                                {selectedDepotsWithStockMovement > 0 && (
                                    <Badge className="text-[10px] bg-green-200 border-green-600 text-green-900">
                                        {selectedDepotsWithStockMovement}/{selectedDepots.length} {STOCK_DISPATCHED}
                                    </Badge>
                                )}
                            </div>
                            <div className="flex items-center gap-4">
                                {predecessorDistribution && predecessorDistribution.length > 0 && (
                                    <label
                                        className={`flex items-center gap-2 ${readOnlyClass(
                                            isReadOnly || isDistributionSourcingDisabled
                                        )}`}
                                        data-testid="copy-predecessor"
                                        title="Copy distribution from predecessor"
                                    >
                                        <Checkbox
                                            checked={isCopyPredecessorChecked}
                                            onCheckedChange={
                                                isReadOnly || isDistributionSourcingDisabled
                                                    ? undefined
                                                    : onCopyPredecessorChange
                                            }
                                            disabled={isReadOnly || isDistributionSourcingDisabled}
                                        />
                                        <div className="flex items-center gap-1">
                                            <span className="text-xs font-medium">Copy Predecessor</span>
                                        </div>
                                    </label>
                                )}
                                <label
                                    className={`flex items-center gap-2 ${readOnlyClass(
                                        isReadOnly || isDistributionSourcingDisabled
                                    )}`}
                                    data-testid="toggle-all-clusters"
                                >
                                    <Checkbox
                                        checked={allClustersSelected}
                                        onCheckedChange={
                                            isReadOnly || isDistributionSourcingDisabled
                                                ? undefined
                                                : toggleAllClusters
                                        }
                                        disabled={isReadOnly || isDistributionSourcingDisabled}
                                    />
                                    <span className="text-xs font-medium">All Clusters</span>
                                </label>
                                <label
                                    className={`flex items-center gap-2 ${readOnlyClass(
                                        isReadOnly || isDistributionSourcingDisabled
                                    )}`}
                                    data-testid="toggle-all-depots"
                                >
                                    <Checkbox
                                        checked={selectedDepots.length === totalDepots}
                                        onCheckedChange={
                                            isReadOnly ||
                                                isDistributionSourcingDisabled ||
                                                !allClustersSelected
                                                ? undefined
                                                : handleToggleAllDepots
                                        }
                                        disabled={
                                            isReadOnly ||
                                            isDistributionSourcingDisabled ||
                                            !allClustersSelected
                                        }
                                    />
                                    <span className="text-xs font-medium">All DC</span>
                                </label>
                            </div>
                        </div>
                    </CardHeader>
                    <GeographyDepot
                        selectedGeo={selectedGeo}
                        selectedDepotKeys={selectedDepotKeys}
                        toggleArrayItem={toggleArrayItem}
                        disabled={
                            isReadOnly || entryNetworkStatus === "Stock Movement Initiated"
                        }
                        clusters={clusters}
                        depotCodesForGreenHighlight={depotCodesForGreenHighlight}
                    />
                </Card>
            </TabsContent>

            <TabsContent value="geo-channel" className="mt-0">
                <Card data-testid="distribution-channel">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Radio className="h-4 w-4 text-primary" />
                                <h3 className="text-sm font-semibold">{CHANNEL_BY_GEOGRAPHY}</h3>
                                <Badge variant="secondary" className="text-[10px]">
                                    {selectedLeafCount} channel(s)
                                </Badge>
                            </div>
                        </div>
                        {selectedGeo.length === 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                                {DEPOT_SELECTION_MESSAGE}
                            </p>
                        )}
                    </CardHeader>
                    {selectedGeo.length > 0 && (
                        <CardContent className="pt-0 px-0" data-testid="checkboxes-channel">
                            <div className="overflow-auto max-h-[34.5rem]">
                                <table className="w-full text-xs border-separate border-spacing-0">
                                    <thead className="sticky top-0 z-10">
                                        {(() => {
                                            return (
                                                <>
                                                    {/* Row 1: Cluster label + top-level channel pills + MT group label + All pill */}
                                                    <tr>
                                                        <th className="text-left py-3 pl-6 pr-4 text-muted-foreground font-medium w-40 bg-white border-b border-border/60">
                                                            Cluster
                                                        </th>
                                                        {topChannels.map((ch) => {
                                                            const isDisabled = isReadOnly || isDistributionSourcingDisabled;
                                                            return (
                                                                <th
                                                                    key={ch.code}
                                                                    onClick={isDisabled ? undefined : () => toggleColumnChannel(ch.code)}
                                                                    data-testid={`toggle-col-${ch.code.toLowerCase()}`}
                                                                    className={`text-center py-3 px-3 bg-white border-b border-border/60 select-none ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                                                >
                                                                    <ColPill label={ch.code} state={colState(ch.code)} disabled={isDisabled} />
                                                                </th>
                                                            );
                                                        })}
                                                        {/* MT group header — label only, not a toggle */}
                                                        <th
                                                            colSpan={mtSubChannels.length + 1}
                                                            className="text-center py-3 px-4 font-semibold text-[#00b0d7] bg-[#e6f7fb] border-b-2 border-[#00b0d7]/40"
                                                        >
                                                            MT
                                                        </th>
                                                        {/* All — toggles every channel for every geo */}
                                                        <th
                                                            onClick={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleAllColumnsAllGeos()}
                                                            data-testid="toggle-col-all"
                                                            className={`text-center py-3 px-3 bg-white border-b border-border/60 select-none ${isReadOnly || isDistributionSourcingDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                                        >
                                                            <ColPill label="All" state={allColState} disabled={isReadOnly || isDistributionSourcingDisabled} />
                                                        </th>
                                                    </tr>
                                                    {/* Row 2: MT sub-channel pills */}
                                                    <tr>
                                                        <th className="py-2 pl-6 bg-white border-b border-border/50" />
                                                        {topChannels.map((ch) => (
                                                            <th
                                                                key={ch.code}
                                                                className="py-2 px-3 bg-white border-b border-border/50"
                                                            />
                                                        ))}
                                                        {/* MT All pill */}
                                                        <th
                                                            onClick={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleColumnChannel("MT")}
                                                            data-testid="toggle-col-mt"
                                                            className={`text-center py-2 px-3 bg-[#e6f7fb] border-b border-border/50 select-none ${isReadOnly || isDistributionSourcingDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                                        >
                                                            <ColPill label="All" state={colState("MT")} disabled={isReadOnly || isDistributionSourcingDisabled} />
                                                        </th>
                                                        {/* MT sub-channel pills */}
                                                        {mtSubChannels.map((ch) => {
                                                            const isDisabled = isReadOnly || isDistributionSourcingDisabled;
                                                            return (
                                                                <th
                                                                    key={ch.code}
                                                                    onClick={isDisabled ? undefined : () => toggleColumnChannel(ch.code)}
                                                                    data-testid={`toggle-col-${ch.code
                                                                        .toLowerCase()
                                                                        .replaceAll(/\s/g, "-")}`}
                                                                    className={`text-center py-2 px-3 bg-[#e6f7fb] border-b border-border/50 select-none ${isDisabled ? "cursor-not-allowed" : "cursor-pointer"}`}
                                                                >
                                                                    <ColPill label={ch.code} state={colState(ch.code)} disabled={isDisabled} />
                                                                </th>
                                                            );
                                                        })}
                                                        <th className="py-2 px-3 bg-white border-b border-border/50" />
                                                    </tr>
                                                </>
                                            );
                                        })()}
                                    </thead>
                                    <tbody>
                                        {selectedGeo.map((geo, idx) => {
                                            const geoChannels = channelMapping[geo] || [];
                                            // Filter out "MT" as it's just a helper code, not an actual channel
                                            const actualSelectedChannels = geoChannels.filter(c => c !== "MT");
                                            const allGeoSelected = leafChannels.every((c) =>
                                                geoChannels.includes(c.code)
                                            );
                                            const mtSubCodes = mtSubChannels.map((c) => c.code);
                                            const geoMtAllSelected = mtSubCodes.every((c) =>
                                                geoChannels.includes(c)
                                            );
                                            const geoMtSomeSelected = mtSubCodes.some((c) =>
                                                geoChannels.includes(c)
                                            );
                                            const geoKey = geo
                                                .toLowerCase()
                                                .replaceAll(/[\s-]+/g, "-");
                                            return (
                                                <tr
                                                    key={geo}
                                                    className={`border-b border-border/30 transition-colors hover:bg-muted/20 ${idx % 2 === 0 ? "" : "bg-muted/10"
                                                        }`}
                                                    data-testid={`geo-channel-${geoKey}`}
                                                >
                                                    {/* Cluster name */}
                                                    <td className="py-3 pl-6 pr-4">
                                                        <div className="flex items-center gap-2">
                                                            <MapPin className="h-3 w-3 text-[#0d8ecf] shrink-0" />
                                                            <span className="text-[13px] font-medium text-[#00b0d7] capitalize leading-tight">
                                                                {geo.toLowerCase()}
                                                            </span>
                                                            <span className="text-[11px] font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                                                                {actualSelectedChannels.length}/{leafChannels.length}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    {/* Top-level channels */}
                                                    {topChannels.map((ch) => (
                                                        <td key={ch.code} className="text-center py-3 px-4">
                                                            <Checkbox
                                                                checked={geoChannels.includes(ch.code)}
                                                                onCheckedChange={
                                                                    isReadOnly || isDistributionSourcingDisabled
                                                                        ? undefined
                                                                        : () =>
                                                                            toggleGeoChannel(geo, ch.code)
                                                                }
                                                                data-testid={`checkbox-channel-${geoKey}-${ch.code.toLowerCase()}`}
                                                                className="mx-auto"
                                                                disabled={
                                                                    isReadOnly || isDistributionSourcingDisabled
                                                                }
                                                            />
                                                        </td>
                                                    ))}
                                                    {/* MT All — selects/deselects all MT sub-channels for this geo */}
                                                    <td className="text-center py-3 px-4 bg-[#f0fafd]">
                                                        <Checkbox
                                                            checked={geoMtAllSelected}
                                                            data-state={
                                                                geoMtSomeSelected && !geoMtAllSelected
                                                                    ? "indeterminate"
                                                                    : undefined
                                                            }
                                                            onCheckedChange={
                                                                isReadOnly || isDistributionSourcingDisabled
                                                                    ? undefined
                                                                    : () => toggleGeoChannel(geo, "MT")
                                                            }
                                                            data-testid={`checkbox-channel-${geoKey}-mt`}
                                                            className="mx-auto"
                                                            disabled={
                                                                isReadOnly || isDistributionSourcingDisabled
                                                            }
                                                        />
                                                    </td>
                                                    {/* MT sub-channels */}
                                                    {mtSubChannels.map((ch) => (
                                                        <td
                                                            key={ch.code}
                                                            className="text-center py-3 px-4 bg-[#f0fafd]"
                                                        >
                                                            <Checkbox
                                                                checked={geoChannels.includes(ch.code)}
                                                                onCheckedChange={
                                                                    isReadOnly || isDistributionSourcingDisabled
                                                                        ? undefined
                                                                        : () =>
                                                                            toggleGeoChannel(geo, ch.code)
                                                                }
                                                                data-testid={`checkbox-channel-${geoKey}-${ch.code
                                                                    .toLowerCase()
                                                                    .replaceAll(/\s/g, "-")}`}
                                                                className="mx-auto"
                                                                disabled={
                                                                    isReadOnly || isDistributionSourcingDisabled
                                                                }
                                                            />
                                                        </td>
                                                    ))}
                                                    {/* All channels */}
                                                    <td className="text-center py-3 px-4">
                                                        <Checkbox
                                                            checked={allGeoSelected}
                                                            onCheckedChange={
                                                                isReadOnly || isDistributionSourcingDisabled
                                                                    ? undefined
                                                                    : () => toggleAllGeoChannels(geo)
                                                            }
                                                            data-testid={`toggle-all-channels-${geoKey}`}
                                                            className="mx-auto"
                                                            disabled={
                                                                isReadOnly || isDistributionSourcingDisabled
                                                            }
                                                        />
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    )}
                </Card>
            </TabsContent>

            <TabsContent value="customer-mapping" className="mt-0">
                <CustomerMappingTab
                    selectedGeo={selectedGeo}
                    channelMapping={channelMapping}
                    clusters={clusters}
                    isReadOnly={isReadOnly}
                    customerMappingSelections={customerMappingSelections}
                    onCustomerMappingChange={onCustomerMappingChange}
                />
            </TabsContent>

            <TabsContent value="summary" className="mt-0">
                <Card data-testid="distribution-matrix">
                    <CardHeader className="pb-3">
                        <div>
                            <p className="text-sm font-semibold">{DISTRIBUTION_MATRIX_PREVIEW}</p>
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                                {COVERAGE_BY_GEO_DEPOT_AND_CHANNEL}
                            </p>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {(() => {
                            const mtSubCodes = new Set(mtSubChannels.map((c) => c.code));

                            const allChannels = Array.from(
                                new Set(
                                    selectedGeo.flatMap((g) => (channelMapping[g] || []))
                                )
                            );

                            const nonMtChannels = allChannels.filter((c) => !mtSubCodes.has(c) && c !== "MT");
                            const mtChannels = allChannels.filter((c) => mtSubCodes.has(c));
                            const allMatrixChannels = [
                                ...sortChannels(nonMtChannels),
                                ...sortChannels(mtChannels),
                            ];
                            const hasDistributionData =
                                selectedGeo.length > 0 &&
                                selectedDepots.length > 0 &&
                                allMatrixChannels.length > 0;

                            if (!hasDistributionData) {
                                return (
                                    <p className="text-xs text-muted-foreground text-center py-6">
                                        {SELECT_GEO_DEPOT_CHANNEL_TO_SEE_DISTRIBUTION}
                                    </p>
                                );
                            }

                            return (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full text-xs">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="sticky left-0 z-20 w-[20%] min-w-[220px] bg-white border-r border-border/80 text-left py-2 pr-3 text-muted-foreground font-medium">
                                                    Geography
                                                </th>
                                                <th className="sticky left-[20%] z-20 w-[20%] min-w-[220px] bg-white border-r border-border/80 text-left py-2 pr-3 text-muted-foreground font-medium">
                                                    DC
                                                </th>
                                                {allMatrixChannels.map((ch) => (
                                                    <th
                                                        key={ch}
                                                        className="text-center py-2 px-2 text-muted-foreground font-medium min-w-[120px]"
                                                    >
                                                        {mtSubCodes.has(ch) ? (
                                                            <div className="flex flex-col items-center">
                                                                <div className="bg-[#00b0d7] text-white text-[10px] px-1.5 py-0.5 rounded mb-0.5 font-medium">
                                                                    MT
                                                                </div>
                                                                <div className="text-xs">{ch}</div>
                                                            </div>
                                                        ) : (
                                                            ch
                                                        )}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedGeo.map((geo) => {
                                                const cluster = clusters.find(
                                                    (c: any) => c.cluster_name === geo
                                                );
                                                const allowedDepots =
                                                    cluster?.depots?.map((d: any) => d.depot_code) || [];
                                                const matchedDepots = allowedDepots.filter(
                                                    (depot: any) => selectedDepots.includes(depot)
                                                );
                                                const geoChannels = new Set(channelMapping[geo] || []);

                                                return (
                                                    <tr key={geo} className="border-b border-border/50">
                                                        <td className="sticky left-0 z-10 w-[20%] min-w-[220px] bg-white py-2 pr-3 font-medium">
                                                            {geo.length > 22 ? geo.substring(0, 20) + "..." : geo}
                                                        </td>

                                                        <td className="sticky left-[20%] z-10 w-[20%] min-w-[220px] bg-white py-2 pr-3 font-mono text-muted-foreground">
                                                            {matchedDepots.length > 0 ? matchedDepots.join(", ") : "-"}
                                                        </td>

                                                        {allMatrixChannels.map((ch) => {
                                                            const values = getCustomerMappingValues(geo, ch);
                                                            const tooltipText = values.join(", ");
                                                            let customerLabel: string | null;

                                                            if (values.length === 0) {
                                                                customerLabel = null;
                                                            } else if (values.length === 1) {
                                                                customerLabel = values[0];
                                                            } else {
                                                                customerLabel = `${values[0]} +${values.length - 1}`;
                                                            }
                                                            return (
                                                                <td key={ch} className="text-center py-2 px-2">
                                                                    {geoChannels.has(ch) ? (
                                                                        <TooltipProvider delayDuration={0}>
                                                                            <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                    <div className="inline-flex max-w-full min-w-[80px] items-center justify-center gap-2 overflow-x-auto whitespace-nowrap rounded-full bg-primary/10 px-2 py-1 text-[10px] text-primary">
                                                                                        <Check className="h-3 w-3" />
                                                                                        <span
                                                                                            data-testid={`customer-mapping-inline-label-${geo.toLowerCase().replaceAll(/\s+/g, "-")}-${ch.toLowerCase().replaceAll(/\s+/g, "-")}`}
                                                                                            className="truncate font-medium"
                                                                                        >
                                                                                            {customerLabel ?? null}
                                                                                        </span>
                                                                                    </div>
                                                                                </TooltipTrigger>
                                                                                {tooltipText && (
                                                                                    <TooltipContent side="top" className="max-w-[320px] whitespace-normal">
                                                                                        <p className="text-xs">{tooltipText}</p>
                                                                                    </TooltipContent>
                                                                                )}
                                                                            </Tooltip>
                                                                        </TooltipProvider>
                                                                    ) : (
                                                                        <div className="w-5 h-5 mx-auto rounded-full bg-muted/30 flex items-center justify-center">
                                                                            <span className="text-[10px] text-muted-foreground">
                                                                                -
                                                                            </span>
                                                                        </div>
                                                                    )}
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            );
                        })()}
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
};
