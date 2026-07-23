import { FC, useCallback, useState } from "react";
import { ChevronDown } from "lucide-react";
import { IGeoExtensionProps } from "@/../shared/types/amendment-request";
import {
    GEO_REVIEW_SECTION,
    GEO_EXTENSION_REVIEW_INDICATOR,
} from "@/constants/amendment-request";
import { BusinessJustificationReview } from "./business-justification";
import ApprovalChain from "./approval-chain";
import clsx from "clsx";

const GeoExtensionReview: FC<IGeoExtensionProps> = ({
    clusterReviewDom,
    effectiveDate,
    businessJustification,
}) => {
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

    const reviewDomGenerator = useCallback(
        (key: string) => {
            if (key === "existing") {
                return (clusterReviewDom ?? [])
                    .filter((cluster) => cluster.isExist)
                    .map((cluster) => ({
                        ...cluster,
                        depots: (cluster?.depots ?? []).filter(
                            (depot) => depot.isExist && !depot.isRemoved
                        ),
                    }))
                    .filter(({ depots }) => depots.length > 0);
            }

            if (key === "added") {
                return (clusterReviewDom ?? [])
                    .filter(
                        (cluster) =>
                            (cluster.isExist && cluster.addedDepotCount > 0) ||
                            cluster.isAdded
                    )
                    .map((cluster) => ({
                        ...cluster,
                        depots: (cluster?.depots ?? []).filter((depot) => depot.isAdded),
                    }))
                    .filter(({ depots }) => depots.length > 0);
            }

            if (key === "removed") {
                return (clusterReviewDom ?? [])
                    .filter(
                        (cluster) =>
                            (cluster.isExist && cluster.removedDepotCount > 0) ||
                            cluster.isRemoved
                    )
                    .map((cluster) => ({
                        ...cluster,
                        depots: (cluster?.depots ?? []).filter((depot) => depot.isRemoved),
                    }))
                    .filter(({ depots }) => depots.length > 0);
            }

            return [];
        },
        [clusterReviewDom]
    );

    const handleToggleSection = (sectionKey: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [sectionKey]: !prev[sectionKey],
        }));
    };

    const availableSections = (GEO_REVIEW_SECTION ?? [])
        .map((section) => ({
            ...section,
            reviewDom: reviewDomGenerator(section.key),
        }))
        .filter((section) => section.reviewDom.length > 0);

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-4 border-b py-2 text-xs text-muted-foreground">
                    {(GEO_EXTENSION_REVIEW_INDICATOR ?? []).map((item) => (
                        <span className="flex items-center gap-1.5" key={item.label}>
                            <span
                                className={`inline-block h-3 w-3 shrink-0 rounded-full ${item.bgColor}`}
                            />
                            <span className="font-medium">{item.label}</span>
                        </span>
                    ))}
                </div>

                <div className="rounded-xl border border-border bg-background shadow-sm">
                    <div className="flex items-center justify-between border-b bg-muted/30 px-4 py-3">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                Changes Requested
                            </p>
                        </div>

                        <span className="rounded-full border bg-white px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                            {availableSections.length} Section
                            {availableSections.length !== 1 ? "s" : ""}
                        </span>
                    </div>

                    <div className="max-h-[275px] overflow-y-auto p-4">
                        {availableSections.length > 0 ? (
                            <div className="space-y-4">
                                {availableSections.map((section) => {
                                    const isExpanded = expandedSections[section.key] ?? false;

                                    return (
                                        <div
                                            className="overflow-hidden rounded-xl border border-border bg-muted/10 shadow-xs"
                                            key={section.key}
                                        >
                                            <button
                                                type="button"
                                                className="flex w-full items-center justify-between gap-3 bg-muted/20 px-4 py-3 text-left transition-colors hover:bg-muted/30"
                                                onClick={() => handleToggleSection(section.key)}
                                                aria-expanded={isExpanded}
                                            >
                                                <div>
                                                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                                                        {section.title}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {section.reviewDom.length}{" "}
                                                        {section.reviewDom.length === 1
                                                            ? "geography"
                                                            : "geographies"}{" "}
                                                        available for review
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
                                                <div className="overflow-x-auto border-t">
                                                    <table className="min-w-full border-separate border-spacing-0 text-xs">
                                                        <thead className="sticky top-0 z-20 bg-background">
                                                            <tr>
                                                                <th className="border-b px-4 py-3 text-left text-xs font-semibold text-muted-foreground">
                                                                    Geography
                                                                </th>
                                                                <th className="border-b px-4 py-3 text-left text-xs font-semibold text-muted-foreground">
                                                                    Depots
                                                                </th>
                                                            </tr>
                                                        </thead>

                                                        <tbody>
                                                            {section.reviewDom.map((dom) => (
                                                                <tr
                                                                    key={dom.id}
                                                                    className="transition-colors hover:bg-muted/30"
                                                                >
                                                                    <td className="w-[220px] border-b px-4 py-3 align-top">
                                                                        <span
                                                                            className={clsx(
                                                                                "inline-flex w-fit items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                                                                dom.isExist &&
                                                                                    "border-blue-300 bg-blue-50 text-blue-700",
                                                                                dom.isAdded &&
                                                                                    "border-emerald-300 bg-emerald-50 text-emerald-700",
                                                                                dom.isRemoved &&
                                                                                    "border-red-300 bg-red-50 text-red-700"
                                                                            )}
                                                                        >
                                                                            {dom?.geoName ?? "-"}
                                                                        </span>
                                                                    </td>

                                                                    <td className="border-b px-4 py-3 align-top">
                                                                        <div className="flex flex-wrap gap-1.5">
                                                                            {(dom?.depots ?? []).map((depot) => (
                                                                                <span
                                                                                    key={depot.depotId}
                                                                                    className={clsx(
                                                                                        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                                                                        depot.isExist &&
                                                                                            "border-blue-300 bg-blue-50 text-blue-700",
                                                                                        depot.isAdded &&
                                                                                            "border-emerald-300 bg-emerald-50 text-emerald-700",
                                                                                        depot.isRemoved &&
                                                                                            "border-red-300 bg-red-50 text-red-700"
                                                                                    )}
                                                                                >
                                                                                    {depot?.depotName ?? "-"}
                                                                                </span>
                                                                            ))}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed bg-muted/20 px-4 py-8 text-center">
                                <p className="text-sm font-medium text-muted-foreground">
                                    No geography extension changes are available for review.
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Requested depot extension changes will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                <BusinessJustificationReview
                    effectiveDate={effectiveDate}
                    businessJustification={businessJustification}
                />

                <ApprovalChain />
            </div>
        </div>
    );
};

export default GeoExtensionReview;