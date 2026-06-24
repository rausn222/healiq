import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MultiSelect, MultiSelectOption } from "@/components/ui/multi-select";
import { Users, Copy, Clipboard } from "lucide-react";

// Mock data for customer chains
const CUSTOMER_CHAIN_DATA = [
    { chain: "ASDS", channel: "ECOM" },
    { chain: "ASML", channel: "RETAIL" },
    { chain: "BIGB", channel: "QCOM" },
    { chain: "BIPL", channel: "CNC" },
    { chain: "BLIT", channel: "QCOM" },
    { chain: "BTML", channel: "ECOM" },
    { chain: "BTMS", channel: "ECOM" },
    { chain: "CITI", channel: "ECOM" },
    { chain: "CLOT", channel: "ECOM" },
    { chain: "CPWI", channel: "CNC" },
    { chain: "CRWL", channel: "ECOM" },
    { chain: "DNCP", channel: "RETAIL" },
    { chain: "FKMT", channel: "ECOM" },
    { chain: "FKPT", channel: "ECOM" },
    { chain: "FLPT", channel: "ECOM" },
    { chain: "FRCY", channel: "ECOM" },
    { chain: "FSNB", channel: "RETAIL" },
    { chain: "FTHP", channel: "ECOM" },
    { chain: "HNGL", channel: "RETAIL" },
    { chain: "JBTL", channel: "CNC" },
    { chain: "JRPL", channel: "ECOM" },
    { chain: "LSIP", channel: "RETAIL" },
    { chain: "MAX", channel: "RETAIL" },
    { chain: "METRO", channel: "CNC" },
    { chain: "MOON", channel: "QCOM" },
    { chain: "MORE", channel: "RETAIL" },
    { chain: "MRPL", channel: "ECOM" },
    { chain: "MYAN", channel: "ECOM" },
    { chain: "NSPL", channel: "ECOM" },
    { chain: "NYKA", channel: "ECOM" },
    { chain: "NYKB", channel: "CNC" },
    { chain: "PRPE", channel: "ECOM" },
    { chain: "RELI", channel: "RETAIL" },
    { chain: "SLIK", channel: "ECOM" },
    { chain: "SMGS", channel: "CNC" },
    { chain: "SMYT", channel: "ECOM" },
    { chain: "SPEN", channel: "RETAIL" },
    { chain: "STAR", channel: "RETAIL" },
    { chain: "SWIN", channel: "QCOM" },
    { chain: "TCLQ", channel: "ECOM" },
    { chain: "TIRV", channel: "RETAIL" },
    { chain: "UDAN", channel: "CNC" },
    { chain: "WBWM", channel: "CNC" },
    { chain: "WFLP", channel: "ECOM" },
    { chain: "WIRL", channel: "RETAIL" },
    { chain: "WMCC", channel: "CNC" },
    { chain: "WRMC", channel: "CNC" },
    { chain: "WRRL", channel: "RETAIL" },
    { chain: "ZIPE", channel: "ECOM" },
    { chain: "ZPTO", channel: "QCOM" },
];

// MT channels to filter for
const MT_CHANNELS = ["QCOM", "ECOM", "CNC", "MT RETAIL"];

// Mapping from normalized channel name to display name
const CHANNEL_NORMALIZE_MAP: Record<string, string> = {
    "QCOM": "QCOM",
    "ECOM": "ECOM",
    "CNC": "CNC",
    "RETAIL": "MT RETAIL"  // normalized RETAIL maps back to MT RETAIL for display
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
function getFilteredChainsForChannel(channel: string): string[] {
    const normalizedChannel = normalizeChannel(channel);
    const filteredChains = CUSTOMER_CHAIN_DATA.filter(item => {
        return normalizeChannel(item.channel) === normalizedChannel;
    });
    return Array.from(new Set(filteredChains.map(item => item.chain)));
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

// Helper function to create options from chains
function chainsToOptions(chains: string[]): MultiSelectOption[] {
    return chains.map(chain => ({
        label: chain,
        value: chain,
    }));
}

export const CustomerMappingTab: React.FC<CustomerMappingTabProps> = ({
    selectedGeo,
    channelMapping,
    clusters,
    isReadOnly,
    customerMappingSelections = {},
    onCustomerMappingChange,
}) => {
    // State to track copied selection
    const [copiedSelection, setCopiedSelection] = useState<{ values: string[]; cluster: string; channel: string } | null>(null);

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

    // Generate dropdown options for a specific channel
    const getOptionsForChannel = (channel: string): MultiSelectOption[] => {
        const chains = getFilteredChainsForChannel(channel);
        return chainsToOptions(chains);
    };

    const handleSelectAll = (clusterName: string, channel: string) => {
        const options = getOptionsForChannel(channel);
        const allValues = options.map(opt => opt.value);
        onCustomerMappingChange?.(clusterName, channel, allValues);
    };

    const handleClearAll = (clusterName: string, channel: string) => {
        onCustomerMappingChange?.(clusterName, channel, []);
    };

    const handleCopySelection = (clusterName: string, channel: string, values: string[]) => {
        setCopiedSelection({ values, cluster: clusterName, channel });
    };

    const handleApplySelection = (clusterName: string, channel: string) => {
        if (copiedSelection) {
            onCustomerMappingChange?.(clusterName, channel, copiedSelection.values);
        }
    };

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
                        <h3 className="text-sm font-semibold">Customer Mapping</h3>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-xs text-muted-foreground">
                        Please select MT channels (QCOM, ECOM, CNC, MT RETAIL) in the Geo → Channel tab to configure customer mapping.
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
                                <h3 className="text-sm font-semibold">Customer Chain Mapping</h3>
                                <Badge variant="secondary" className="text-[10px]">
                                    {clustersWithMTChannels.length} MT clusters
                                </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Select the customer chains that apply to each MT cluster.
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
                                Select all
                            </button>
                            <span className="text-xs text-gray-400">•</span>
                            <button
                                type="button"
                                onClick={handleDeselectAllGlobal}
                                className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                            >
                                Deselect all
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
                            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Cluster</p>
                        </div>
                        <div className="px-4 py-3 flex-1">
                            <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Customer Chains</p>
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
                                onCopySelection={(channel, values) => handleCopySelection(clusterName, channel, values)}
                                onApplySelection={(channel) => handleApplySelection(clusterName, channel)}
                                copiedSelection={copiedSelection}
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
    getOptionsForChannel: (channel: string) => MultiSelectOption[];
    onCopySelection: (channel: string, values: string[]) => void;
    onApplySelection: (channel: string) => void;
    copiedSelection: { values: string[]; cluster: string; channel: string } | null;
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
    onCopySelection,
    onApplySelection,
    copiedSelection,
}) => {
    if (activeMTChannels.length === 0) {
        return (
            <div className="flex">
                <div className="px-4 py-4 border-r flex items-center w-[25%]">
                    <p className="text-sm font-medium text-gray-900">{clusterName}</p>
                </div>
                <div className="px-4 py-4 text-xs text-muted-foreground flex-1">
                    No channels selected for this cluster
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
                        options={getOptionsForChannel(channel)}
                        selectedValues={selectedValues[channel] || []}
                        isReadOnly={isReadOnly}
                        onSelectAll={() => onSelectAll(channel)}
                        onClearAll={() => onClearAll(channel)}
                        onChange={(newValues) => onChange(channel, newValues)}
                        onCopySelection={(values) => onCopySelection(channel, values)}
                        onApplySelection={() => onApplySelection(channel)}
                        copiedSelection={copiedSelection}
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
    onCopySelection: (values: string[]) => void;
    onApplySelection: () => void;
    copiedSelection: { values: string[]; cluster: string; channel: string } | null;
}

const ChannelMappingDropdown: React.FC<ChannelMappingDropdownProps> = ({
    channel,
    options,
    selectedValues,
    isReadOnly,
    onSelectAll,
    onClearAll,
    onChange,
    onCopySelection,
    onApplySelection,
    copiedSelection,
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
                            Select All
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
                                    Clear
                                </button>
                            </>
                        )}
                        <span className="text-xs text-gray-300">•</span>
                        <button
                            type="button"
                            onClick={() => onCopySelection(selectedValues)}
                            disabled={selectedValues.length === 0}
                            className="text-xs text-green-600 hover:text-green-700 disabled:text-gray-400 disabled:cursor-not-allowed font-medium flex items-center gap-1"
                            title="Copy current selection"
                        >
                            <Copy className="w-3 h-3" />
                            Copy
                        </button>
                        {copiedSelection && (
                            <button
                                type="button"
                                onClick={onApplySelection}
                                className="text-xs text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
                                title={`Apply ${copiedSelection.values.length} item(s) from ${copiedSelection.cluster} - ${copiedSelection.channel}`}
                            >
                                <Clipboard className="w-3 h-3" />
                                Apply
                            </button>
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
