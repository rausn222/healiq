import { FC } from "react";
import { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";
import {Textarea} from "@/components/ui/textarea";
import {Label} from "@/components/ui/label";
import { APPROVAL_CHAIN } from "@/constants/amendment-request";
import {MapPin} from "lucide-react";

const CustomerChainAmendmentReview: FC<ICustomerChainAmendmentProps> = ({
    customerChainReviewDom, businessJustification,
    setBusinessJustification
}) => {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Header */}
            <div className="flex flex-col gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                        Changes Requested
                    </p>
                </div>
            </div>

            {/* Review Content */}
            <div className="max-h-[42vh] overflow-y-auto px-5 py-4">
                {(customerChainReviewDom ?? []).length > 0 ? (
                    <div className="space-y-4">
                        {(customerChainReviewDom ?? []).map((reviewDom) => {
                            const totalSelectedChains = (reviewDom?.subchannels ?? []).reduce(
                                (total, item) => total + (item?.customerChains ?? []).length,
                                0
                            );

                            return (
                                <div
                                    key={reviewDom.cluster ?? ""}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:border-sky-200 hover:shadow-md"
                                >
                                    {/* Cluster Header */}
                                    <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-100 bg-sky-50 shadow-sm">
                                                <MapPin className="h-4 w-4 text-sky-600" />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold capitalize text-slate-800">
                                                    {reviewDom.cluster ?? "-"}
                                                </p>

                                                <p className="mt-0.5 text-[11px] text-slate-500">
                                                    {(reviewDom?.subchannels ?? []).length} Sub-channel
                                                    {(reviewDom?.subchannels ?? []).length > 1 ? "s" : ""}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
                                            {totalSelectedChains} Selected
                                        </span>
                                    </div>

                                    {/* Sub Channels */}
                                    <div className="p-4">
                                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                            {(reviewDom?.subchannels ?? []).map((item) => (
                                                <div
                                                    key={item?.subchannel ?? ""}
                                                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                                                >
                                                    <div className="mb-3 flex items-center justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                                                                {item?.subchannel ?? "-"}
                                                            </p>
                                                        </div>

                                                        <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-medium text-slate-600">
                                                            {(item?.customerChains ?? []).length} Selected
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap gap-1.5">
                                                        {(item?.customerChains ?? []).map((customerChain) => (
                                                            <span
                                                                key={customerChain}
                                                                className="inline-flex items-center whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 shadow-sm"
                                                            >
                                                                <span className="mr-1 text-emerald-600">
                                                                    +
                                                                </span>
                                                                {customerChain}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex min-h-[180px] items-center justify-center">
                        <div className="mx-auto flex max-w-sm flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center">
                            <p className="text-sm font-medium text-slate-700">
                                No customer chain changes selected
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                                Selected customer chain changes will appear here.
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Business Justification */}
            <div className="px-5 py-4">
                <div className="space-y-2 mb-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label className="text-sm font-semibold text-slate-700">
                            Business Justification <span className="text-red-500">*</span>
                        </Label>
                    </div>

                    <Textarea
                        className="min-h-[96px] w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Explain why this change is needed (market dynamics, business case, compliance, etc.)…"
                        rows={4}
                        value={businessJustification}
                        onChange={(e) => setBusinessJustification(e.target.value)}
                    />
                </div>
                <div className="rounded-lg border bg-muted/20 px-4 py-3">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Approval Chain</p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {(APPROVAL_CHAIN ?? []).map((item, idx)=>(
                            <div key={item} className="flex items-center gap-1.5">
                                <span className="text-xs bg-white border rounded-full px-2.5 py-0.5 font-medium">{item}</span>
                                {(idx+1 !== APPROVAL_CHAIN.length) && (
                                    <span className="text-muted-foreground text-xs">→</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CustomerChainAmendmentReview;