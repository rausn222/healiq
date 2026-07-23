import { FC, useState } from "react";
import { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";
import { CUSTOMAR_CHAIN_REVIEW_INDICATOR } from "@/constants/amendment-request";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import ApprovalChain from "./approval-chain";
import { BusinessJustificationReview } from "./business-justification";

const CustomerChainAmendmentReview: FC<ICustomerChainAmendmentProps> = ({
    customerChainReviewDom,
    effectiveDate,
    businessJustification,
}) => {
    const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});
    const [expandedChannels, setExpandedChannels] = useState<Record<string, boolean>>({});

    const customerChainChanges = customerChainReviewDom ?? [];

    const toggleCluster = (clusterKey: string) => {
        const isCurrentlyExpanded = expandedClusters[clusterKey] ?? false;

        setExpandedClusters((prev) => ({
            ...prev,
            [clusterKey]: !isCurrentlyExpanded,
        }));

        // If cluster is closing, close all channels inside this cluster
        if (isCurrentlyExpanded) {
            setExpandedChannels((prev) => {
                const updatedChannels = { ...prev };

                Object.keys(updatedChannels).forEach((channelKey) => {
                    if (channelKey.startsWith(`${clusterKey}-`)) {
                        delete updatedChannels[channelKey];
                    }
                });

                return updatedChannels;
            });
        }
    };

    const toggleChannel = (channel: string) => {
        setExpandedChannels((prev) => ({
            ...prev,
            [channel]: !(prev[channel] ?? false),
        }));
    };

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-4 border-b py-2 text-xs text-muted-foreground">
                    {(CUSTOMAR_CHAIN_REVIEW_INDICATOR ?? []).map((item) => (
                        <span className="flex items-center gap-1.5" key={item.label}>
                            <span
                                className={`inline-block h-3 w-3 shrink-0 rounded-full ${item.bgColor}`}
                            />
                            {item.label}
                        </span>
                    ))}
                </div>

                {/* Changes Requested Section */}
                <div className="rounded-xl border border-border bg-background shadow-sm">
                    <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                Changes Requested
                            </p>
                        </div>
                    </div>

                    <div className="max-h-[285px] overflow-y-auto p-4">
                        {customerChainChanges.length > 0 ? (
                            <div className="space-y-3">
                                {customerChainChanges.map((reviewDom, index) => {
                                    const clusterName = reviewDom?.cluster ?? "-";
                                    const clusterKey = `${clusterName}-${index}`;
                                    const isExpanded = expandedClusters[clusterKey] ?? false;

                                    const subchannels = reviewDom?.subchannels ?? [];

                                    return (
                                        <div
                                            key={clusterKey}
                                            className="overflow-hidden rounded-xl border border-border bg-muted/10 shadow-xs transition-colors hover:border-sky-200"
                                        >
                                            {/* Cluster Header */}
                                            <div className="flex items-center justify-between gap-3 bg-muted/20 px-4 py-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-200 bg-sky-50">
                                                        <MapPin className="h-4 w-4 text-sky-600" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-700">
                                                            {clusterName}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex shrink-0 items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleCluster(clusterKey)}
                                                        aria-expanded={isExpanded}
                                                        title={isExpanded ? "Collapse cluster" : "Expand cluster"}
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border bg-white text-muted-foreground transition-colors hover:bg-muted/40"
                                                    >
                                                        {isExpanded ? (
                                                            <ChevronUp className="h-4 w-4" />
                                                        ) : (
                                                            <ChevronDown className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Sub Channels */}
                                            {isExpanded && (
                                                <div className="border-t px-4 py-3">
                                                    {(subchannels ?? []).map((item, idx) => {
                                                        const added =
                                                            item?.customerChains?.added ?? [];
                                                        const removed =
                                                            item?.customerChains?.removed ?? [];
                                                        const unchanged =
                                                            item?.customerChains?.unchanged ?? [];

                                                        const channelName =
                                                            item?.subchannel ?? "";
                                                        const channelKey = `${clusterKey}-${channelName}-${idx}`;
                                                        const isChannelExpanded =
                                                            expandedChannels[channelKey] ?? false;

                                                        return (
                                                            <div
                                                                key={channelKey}
                                                                className="mb-3 w-full overflow-hidden rounded-xl border border-border bg-background shadow-xs"
                                                            >
                                                                {/* Channel Header */}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => toggleChannel(channelKey)}
                                                                    aria-expanded={isChannelExpanded}
                                                                    title={isChannelExpanded ? "Collapse channel" : "Expand channel"}
                                                                    className="flex w-full items-center justify-between gap-2 bg-muted/20 px-3 py-3 text-left transition-colors hover:bg-muted/40"
                                                                >
                                                                    <div className="min-w-0">
                                                                        <div className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                            {channelName}
                                                                        </div>
                                                                    </div>

                                                                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-white text-muted-foreground">
                                                                        {isChannelExpanded ? (
                                                                            <ChevronUp className="h-4 w-4" />
                                                                        ) : (
                                                                            <ChevronDown className="h-4 w-4" />
                                                                        )}
                                                                    </span>
                                                                </button>

                                                                {/* Channel Body */}
                                                                {isChannelExpanded && (
                                                                    <div className="p-3">
                                                                        {unchanged.length > 0 && (
                                                                            <div className="mb-3 space-y-1.5">
                                                                                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                                    Current Customers
                                                                                </div>

                                                                                <div className="flex flex-wrap gap-1.5">
                                                                                    {unchanged.map((customer) => (
                                                                                        <span
                                                                                            key={customer}
                                                                                            className="inline-flex items-center whitespace-nowrap rounded-full border border-blue-300 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                                                                                        >{ customer}</span>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {added.length > 0 && (
                                                                            <div className="mb-3 space-y-1.5">
                                                                                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                                    New Additions
                                                                                </div>

                                                                                <div className="flex flex-wrap gap-1.5">
                                                                                    {added.map((customer) => (
                                                                                        <span
                                                                                            key={customer}
                                                                                            className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                                                                                        >{customer}</span>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {removed.length > 0 && (
                                                                            <div className="space-y-1.5">
                                                                                <div className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                                    Removed Customers
                                                                                </div>

                                                                                <div className="flex flex-wrap gap-1.5">
                                                                                    {removed.map((customer) => (
                                                                                        <span 
                                                                                            key={customer}
                                                                                            className="inline-flex items-center whitespace-nowrap rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700"
                                                                                        >{customer}</span>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {(unchanged.length === 0 && added.length === 0 && removed.length === 0) && (
                                                                            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-4 text-center">
                                                                                <p className="text-xs font-medium text-muted-foreground">
                                                                                    No customer chain changes available for this channel.
                                                                                </p>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-8 text-center">
                                <p className="text-sm font-medium text-muted-foreground">
                                    No customer chain changes selected
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Selected customer chain changes will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
                
                <BusinessJustificationReview
                    effectiveDate = {effectiveDate}
                    businessJustification = {businessJustification}
                />
                <ApprovalChain />
            </div>
        </div>
    );
};

export default CustomerChainAmendmentReview;