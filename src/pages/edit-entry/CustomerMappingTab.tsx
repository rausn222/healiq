import React, { useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MultiSelect, MultiSelectOption } from "@/components/ui/multi-select";
import { Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
    CLEAR,
    CLUSTER,
    CNC,
    CUSTOMER_CHAIN_MAPPING,
    CUSTOMER_CHAIN_SELECTIONS_MESSAGE,
    CUSTOMER_CHAINS, CUSTOMER_CHAINS_SUBMESSAGE,
    CUSTOMER_MAPPING,
    DESELECT_ALL,
    ECOM,
    MT_CLUSTERS,
    MT_RETAIL,
    NO_CHANNEL_MESSAGE,
    QCOM,
    RETAIL,
    SELECT_ALL
} from "@/lib/constants";

// Fetch customer chain master data from API
const useCustomerChainData = () =>
    useQuery<any>({ queryKey: ["api", "v1", "master-data", "customer_chain"] });

// MT channels to filter for
const MT_CHANNELS = [QCOM, ECOM, CNC, MT_RETAIL];

// Mapping from normalized channel name to display name
const CHANNEL_NORMALIZE_MAP: Record<string, string> = {
    [QCOM]: "QCOM",
    [ECOM]: "ECOM",
    [CNC]: "CNC",
    [RETAIL]: "MT RETAIL"  // normalized RETAIL maps back to MT RETAIL for display
};

interface CustomerMappingTabProps {
    selectedGeo: string[];
    channelMapping: Record<string, string[]>;
    clusters: any[];
    isReadOnly: boolean;
    customerMappingSelections?: Record<string, Record<string, string[]>>;
    onCustomerMappingChange?: (cluster: string, channel: string, selectedChains: string[]) => void;
}

// Helper function to check if a channel string matches an MT channel
function isChannelMatchingMT(channels: string[]): boolean {
    return channels.some(ch => {
        const normalized = normalizeChannel(ch);
        return MT_CHANNELS.some(mt => normalizeChannel(mt) === normalized);
    });
}

// Helper function to normalize channel name for comparison
function normalizeChannel(channel: string): string {
    let normalized = channel.toUpperCase().trim();
    // Handle "MT RETAIL" -> "RETAIL" mapping
    if (normalized === "MT RETAIL") {
        return "RETAIL";
    }
    // Remove "MT " prefix if present
    normalized = normalized.replace(/^MT\s+/, "").trim();
    return normalized;
}

// Helper function to filter chains for a specific channel
// Helper to get options for a given cluster + channel from remote data
export function getOptionsFromRemoteData(remoteData: any[], clusterName: string, channel: string): MultiSelectOption[] {
    const normalizedChannel = normalizeChannel(channel);
    const clusterObj = (remoteData || []).find((c: any) => String(c.cluster).toUpperCase() === String(clusterName).toUpperCase());
    if (!clusterObj || !Array.isArray(clusterObj.subchannels)) return [];

    const sub = clusterObj.subchannels.find((s: any) => normalizeChannel(s.subchannel || "") === normalizedChannel || normalizeChannel(s.subchannel || "") === normalizeChannel(channel));
    if (!sub || !Array.isArray(sub.customer_chains)) return [];

    return sub.customer_chains.map((cc: any) => {
        const hasCustomerChainCode =
            cc.customer_chain_code != null &&
            String(cc.customer_chain_code).trim() !== "";

        let value: string;

        if (hasCustomerChainCode) {
            value = String(cc.customer_chain_code);
        } else if (cc.id === null) {
            value = String(cc.customer_chain_description ?? "");
        } else {
            value = String(cc.id);
        }

        return {
            label:
                cc.customer_chain_code ||
                cc.customer_chain_description ||
                String(cc.id),
            value,
        };
    });
}

// Helper function to get all MT channels from a list of channels
function getActiveMTChannels(channels: string[]): string[] {
    const mtChannels = new Set<string>();
    channels.forEach(ch => {
        const normalized = normalizeChannel(ch);
        if (MT_CHANNELS.some(mt => normalizeChannel(mt) === normalized)) {
            // Add the display name from the mapping
            const displayName = CHANNEL_NORMALIZE_MAP[normalized];
            mtChannels.add(displayName);
        }
    });
    return Array.from(mtChannels);
}

// (options are derived from remote data via `getOptionsFromRemoteData`)

export const CustomerMappingTab: React.FC<CustomerMappingTabProps> = ({
    selectedGeo,
    channelMapping,
    clusters,
    isReadOnly,
    customerMappingSelections = {},
    onCustomerMappingChange,
}) => {
    const { data: customerChainResp } = useCustomerChainData();
    const customerChainData = customerChainResp?.data ?? [];
    // (no copy/apply selection feature)

    // Get clusters with MT channels selected
    const clustersWithMTChannels = useMemo(() => {
        return selectedGeo.filter(geo => {
            const channels = channelMapping[geo] || [];
            return isChannelMatchingMT(channels);
        });
    }, [selectedGeo, channelMapping]);

    // Get the active MT channels for a cluster
    const getActiveMTChannelsForCluster = (clusterName: string): string[] => {
        const channels = channelMapping[clusterName] || [];
        return getActiveMTChannels(channels);
    };

    // Generate dropdown options for a specific cluster + channel
    const getOptionsForChannel = (clusterName: string, channel: string): MultiSelectOption[] => {
        return getOptionsFromRemoteData(customerChainData, clusterName, channel);
    };

    const handleSelectAll = (clusterName: string, channel: string) => {
        const options = getOptionsForChannel(clusterName, channel);
        const allValues = options.map(opt => opt.value);
        onCustomerMappingChange?.(clusterName, channel, allValues);
    };

    const handleClearAll = (clusterName: string, channel: string) => {
        onCustomerMappingChange?.(clusterName, channel, []);
    };

    // copy/apply removed

    // Select all chains across all clusters and channels
    const handleSelectAllGlobal = () => {
        clustersWithMTChannels.forEach(clusterName => {
            const activeMTChannels = getActiveMTChannelsForCluster(clusterName);
            activeMTChannels.forEach(channel => {
                handleSelectAll(clusterName, channel);
            });
        });
    };

    // Deselect all chains across all clusters and channels
    const handleDeselectAllGlobal = () => {
        clustersWithMTChannels.forEach(clusterName => {
            const activeMTChannels = getActiveMTChannelsForCluster(clusterName);
            activeMTChannels.forEach(channel => {
                handleClearAll(clusterName, channel);
            });
        });
    };

    if (clustersWithMTChannels.length === 0) {
        return (
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-primary" />
                        <h3 className="text-sm font-semibold">{CUSTOMER_MAPPING}</h3>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-xs text-muted-foreground">
                        {CUSTOMER_CHAIN_SELECTIONS_MESSAGE}
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Users className="h-4 w-4 text-primary" />
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-semibold">{CUSTOMER_CHAIN_MAPPING}</h3>
                                <Badge variant="secondary" className="text-[10px]">
                                    {clustersWithMTChannels.length} {MT_CLUSTERS}
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {CUSTOMER_CHAINS_SUBMESSAGE}
                            </p>
                        </div>
                    </div>
                    {!isReadOnly && (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleSelectAllGlobal}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                {SELECT_ALL}
                            </button>
                            <span className="text-xs text-gray-400">•</span>
                            <button
                                type="button"
                                onClick={handleDeselectAllGlobal}
                                className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                            >
                                {DESELECT_ALL}
                            </button>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="border rounded-lg overflow-hidden">
                    {/* Header Row */}
                    <div className="flex bg-gray-50 border-b">
                        <div className="px-4 py-3 border-r w-[25%]">
                            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{CLUSTER}</p>
                        </div>
                        <div className="px-4 py-3 flex-1">
                            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">{CUSTOMER_CHAINS}</p>
                        </div>
                    </div>

                    {/* Data Rows */}
                    <div className="divide-y">
                        {clustersWithMTChannels.map(clusterName => (
                            <ClusterMappingSection
                                key={clusterName}
                                clusterName={clusterName}
                                activeMTChannels={getActiveMTChannelsForCluster(clusterName)}
                                selectedValues={customerMappingSelections[clusterName] || {}}
                                isReadOnly={isReadOnly}
                                onSelectAll={(channel) => handleSelectAll(clusterName, channel)}
                                onClearAll={(channel) => handleClearAll(clusterName, channel)}
                                onChange={(channel, newValues) =>
                                    onCustomerMappingChange?.(clusterName, channel, newValues)
                                }
                                getOptionsForChannel={getOptionsForChannel}

                            />
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

// Separate component for cluster mapping section
interface ClusterMappingSectionProps {
    clusterName: string;
    activeMTChannels: string[];
    selectedValues: Record<string, string[]>;
    isReadOnly: boolean;
    onSelectAll: (channel: string) => void;
    onClearAll: (channel: string) => void;
    onChange: (channel: string, newValues: string[]) => void;
    getOptionsForChannel: (clusterName: string, channel: string) => MultiSelectOption[];

}

const ClusterMappingSection: React.FC<ClusterMappingSectionProps> = ({
    clusterName,
    activeMTChannels,
    selectedValues,
    isReadOnly,
    onSelectAll,
    onClearAll,
    onChange,
    getOptionsForChannel,
}) => {
    if (activeMTChannels.length === 0) {
        return (
            <div className="flex">
                <div className="px-4 py-4 border-r flex items-center w-[25%]">
                    <p className="text-sm font-medium text-gray-900">{clusterName}</p>
                </div>
                <div className="px-4 py-4 text-xs text-muted-foreground flex-1">
                    {NO_CHANNEL_MESSAGE}
                </div>
            </div>
        );
    }

    return (
        <div className="flex">
            {/* Left Column: Cluster Name */}
            <div className="px-4 py-4 border-r flex items-center w-[25%]">
                <p className="text-sm font-semibold text-gray-900">{clusterName}</p>
            </div>

            {/* Right Column: Channels and Dropdowns (Horizontal) */}
            <div className="px-4 py-4 flex flex-wrap items-center gap-4 flex-1">
                {activeMTChannels.map(channel => (
                    <ChannelMappingDropdown
                        key={`${clusterName}-${channel}`}
                        channel={channel}
                        options={getOptionsForChannel(clusterName, channel)}
                        selectedValues={selectedValues[channel] || []}
                        isReadOnly={isReadOnly}
                        onSelectAll={() => onSelectAll(channel)}
                        onClearAll={() => onClearAll(channel)}
                        onChange={(newValues) => onChange(channel, newValues)}
                    />
                ))}
            </div>
        </div>
    );
};

// Sub-component for individual channel dropdown
interface ChannelMappingDropdownProps {
    channel: string;
    options: MultiSelectOption[];
    selectedValues: string[];
    isReadOnly: boolean;
    onSelectAll: () => void;
    onClearAll: () => void;
    onChange: (newValues: string[]) => void;

}

const ChannelMappingDropdown: React.FC<ChannelMappingDropdownProps> = ({
    channel,
    options,
    selectedValues,
    isReadOnly,
    onSelectAll,
    onClearAll,
    onChange,

}) => {
    const allSelected = selectedValues.length === options.length && options.length > 0;

    return (
        <div className="space-y-1.5 min-w-fit">
            <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-gray-700">{channel}</label>
                {!isReadOnly && options.length > 0 && (
                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={onSelectAll}
                            disabled={allSelected}
                            className="text-xs text-blue-600 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed font-medium"
                        >
                            {SELECT_ALL}
                        </button>
                        {selectedValues.length > 0 && (
                            <>
                                <span className="text-xs text-gray-300">|</span>
                                <button
                                    type="button"
                                    onClick={onClearAll}
                                    disabled={isReadOnly}
                                    className="text-xs text-gray-600 hover:text-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed font-medium"
                                >
                                    {CLEAR}
                                </button>
                            </>
                        )}

                    </div>
                )}
            </div>
            <MultiSelect
                name={`customer-mapping-${channel}`}
                options={options}
                value={selectedValues}
                onValueChange={onChange}
                placeholder={`Select...`}
                disabled={isReadOnly}
                width="w-44"
                maxDisplayCount={2}
            />
        </div>
    );
};
