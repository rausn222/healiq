import { FC, useState } from "react";
import { ChevronDown } from "lucide-react";
import { IChannelAmendmentProps } from "@/../shared/types/amendment-request";
import { CHANNEL_AMENDMENT_REVIEW_INDICATOR } from "@/constants/amendment-request";
import clsx from "clsx";
import { BusinessJustificationReview } from "./business-justification";
import ApprovalChain from "./approval-chain";

const ChannelAmendmentReview: FC<IChannelAmendmentProps> = ({
    channelReviewDom,
    effectiveDate,
    businessJustification,
}) => {
    const channelChanges = channelReviewDom ?? [];

    const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});

    const handleToggleCluster = (clusterKey: string) => {
        setExpandedClusters((prev) => ({
            ...prev,
            [clusterKey]: !prev[clusterKey],
        }));
    };

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-5">
                {/* Change Indicator Section */}
                <div className="flex flex-wrap items-center gap-4 border-b py-2 text-xs text-muted-foreground">
                    {(CHANNEL_AMENDMENT_REVIEW_INDICATOR ?? []).map((item) => (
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

                    <div className="max-h-[275px] overflow-y-auto p-4">
                        {channelChanges.length > 0 ? (
                            <div className="space-y-3">
                                {channelChanges.map((item, index) => {
                                    const existingChannels = item?.existingChannels ?? [];
                                    const addedChannels = item?.addedChannels ?? [];
                                    const removedChannels = item?.removedChannels ?? [];
                                    const clusterName = item?.cluster ?? "-";
                                    const clusterKey = `${clusterName}-${index}`;
                                    const isExpanded = expandedClusters[clusterKey] ?? false;

                                    const totalChannels =
                                        existingChannels.length +
                                        addedChannels.length +
                                        removedChannels.length;

                                    return (
                                        <div
                                            className="overflow-hidden rounded-xl border border-border bg-muted/10 shadow-xs"
                                            key={clusterKey}
                                        >
                                            <button
                                                type="button"
                                                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/30"
                                                onClick={() => handleToggleCluster(clusterKey)}
                                                aria-expanded={isExpanded}
                                            >
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                                                        {clusterName}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {totalChannels} channel
                                                        {totalChannels !== 1 ? "s" : ""} available for review
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <ChevronDown
                                                        className={clsx(
                                                            "h-4 w-4 text-muted-foreground transition-transform duration-200",
                                                            isExpanded && "rotate-180"
                                                        )}
                                                    />
                                                </div>
                                            </button>

                                            {isExpanded && (
                                                <div className="space-y-3 border-t px-4 py-3">
                                                    {existingChannels.length > 0 && (
                                                        <div className="space-y-1.5">
                                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                Current Channels
                                                            </p>

                                                            <div className="flex flex-wrap gap-1.5">
                                                                {existingChannels.map((existItem: string) => (
                                                                    <span
                                                                        className="inline-flex items-center whitespace-nowrap rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                                                                        key={existItem}
                                                                    >
                                                                        {existItem ?? ""}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {addedChannels.length > 0 && (
                                                        <div className="space-y-1.5">
                                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                New Additions
                                                            </p>

                                                            <div className="flex flex-wrap gap-1.5">
                                                                {addedChannels.map((addedItem: string) => (
                                                                    <span
                                                                        className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700"
                                                                        key={addedItem}
                                                                    >
                                                                        {addedItem ?? ""}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {removedChannels.length > 0 && (
                                                        <div className="space-y-1.5">
                                                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                                                Removed Channels
                                                            </p>

                                                            <div className="flex flex-wrap gap-1.5">
                                                                {removedChannels.map((removedItem: string) => (
                                                                    <span
                                                                        className="inline-flex items-center whitespace-nowrap rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700"
                                                                        key={removedItem}
                                                                    >
                                                                        {removedItem ?? ""}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}

                                                    {totalChannels === 0 && (
                                                        <p className="text-xs text-muted-foreground">
                                                            No channel details are available for this cluster.
                                                        </p>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-8 text-center">
                                <p className="text-sm font-medium text-muted-foreground">
                                    No channel changes are available for review.
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Requested channel amendments will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Business Justification Section */}
                <BusinessJustificationReview 
                    effectiveDate={effectiveDate}
                    businessJustification={businessJustification}
                />

                {/* Approval Chain Section */}
                <ApprovalChain />
            </div>
        </div>
    );
};

export default ChannelAmendmentReview;