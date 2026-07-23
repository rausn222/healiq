import { FC } from "react";
import { ISourcingAmendmentProps } from "@/../shared/types/amendment-request";
import { SOURCING_AMENDMENT_REVIEW_INDICATOR } from "@/constants/amendment-request";
import clsx from "clsx";
import {BusinessJustificationReview} from "./business-justification";
import ApprovalChain from "./approval-chain";

const SourcingAmendmentReview: FC<ISourcingAmendmentProps> = ({
    sourcingReviewDom,
    effectiveDate,
    businessJustification,
}) => {
    const sourcingChanges = sourcingReviewDom ?? [];

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground py-2 border-b">
                    {(SOURCING_AMENDMENT_REVIEW_INDICATOR ?? []).map((item)=>(
                        <span className="flex items-center gap-1.5" key={item.label}>
                            <span className={`w-3 h-3 rounded-full ${item.bgColor} inline-block shrink-0`} />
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

                    <div className="max-h-[275px] overflow-auto">
                        <table className="min-w-full border-separate border-spacing-0 text-xs">
                            <thead className="sticky top-0 z-20 bg-muted/50 backdrop-blur">
                                <tr>
                                    <th className="border-b px-4 py-3 text-left text-xs font-semibold text-muted-foreground">
                                        Geography
                                    </th>
                                    <th className="border-b px-4 py-3 text-left text-xs font-semibold text-muted-foreground">
                                        Selected DC
                                    </th>
                                    <th className="border-b px-4 py-3 text-left text-xs font-semibold text-muted-foreground">
                                        Sourcing DC
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {sourcingChanges.length > 0 ? (
                                    sourcingChanges.map((dom, idx) => {
                                        const geoName = dom?.geoName ?? "-";
                                        const selectedDepot = dom?.depotId ?? "-";
                                        const sourcingDepot = dom?.sourcingDepotId ?? "-";

                                        return (
                                            <tr
                                                key={`${geoName}-${idx}`}
                                                className="transition-colors hover:bg-muted/40"
                                            >
                                                <td className="border-b px-4 py-3 align-middle">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={clsx(
                                                                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                                                dom?.isCentralized
                                                                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                                                                    : "border-blue-300 bg-blue-50 text-blue-700"
                                                            )}
                                                        >
                                                            {geoName}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="border-b px-4 py-3 align-middle text-xs font-medium text-foreground">
                                                    {selectedDepot}
                                                </td>

                                                <td className="border-b px-4 py-3 align-middle text-xs font-medium text-foreground">
                                                    {sourcingDepot}
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-8 text-center text-sm text-muted-foreground"
                                        >
                                            No sourcing changes are available for review.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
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

export default SourcingAmendmentReview;