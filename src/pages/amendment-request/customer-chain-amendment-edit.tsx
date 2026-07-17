import { FC } from "react";
import { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";
import {MultiSelect} from "@/components/ui/multi-select";
import clsx from "clsx";
import {MapPin} from "lucide-react";


const getCustomerChainSelectionKey = (cluster: string, subchannel: string): string => `${cluster}::${subchannel}`;


const CustomerChainAmendmentEdit: FC<ICustomerChainAmendmentProps> = ({
    customerChainDom, selectedCustomerChains,
    handleCustomerChainChange, handleSelectAllClusterCustomerChains,
    handleClearClusterCustomerChains
}) => {
    
    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1 -mr-1">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {/* Header */}
                <div className="flex flex-col gap-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                            Changes Requested
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="max-h-[390px] overflow-y-auto p-4">
                    {(customerChainDom ?? []).length > 0 ? (
                        <div className="space-y-4">
                            {(customerChainDom ?? []).map((dom, idx) => {
                                const cluster = dom.cluster ?? "";

                                const clusterSelectionKeys = (dom.subchannels ?? []).map(
                                    (subchannelDom) =>
                                        getCustomerChainSelectionKey(
                                            cluster,
                                            subchannelDom.subchannel ?? ""
                                        )
                                );

                                const totalCustomerChains = (dom.subchannels ?? []).reduce(
                                    (total, subchannelDom) =>
                                        total + (subchannelDom.customerChains ?? []).length,
                                    0
                                );

                                const selectedCustomerChainsCount = clusterSelectionKeys.reduce(
                                    (total, key) =>
                                        total + (selectedCustomerChains[key]?.length ?? 0),
                                    0
                                );

                                const isClusterAllSelected =
                                    totalCustomerChains > 0 &&
                                    selectedCustomerChainsCount === totalCustomerChains;

                                return (
                                    <div
                                        key={cluster}
                                        className={clsx(
                                            "rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:border-sky-200 hover:shadow-md",
                                            idx % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                                        )}
                                    >
                                        {/* Cluster Header */}
                                        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sky-100 bg-sky-50 shadow-sm">
                                                    <MapPin className="h-4 w-4 text-sky-600" />
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800 capitalize">
                                                        {cluster || "-"}
                                                    </p>

                                                    <div className="mt-1 flex flex-wrap items-center gap-2">
                                                        <span className="text-[11px] text-slate-500">
                                                            {selectedCustomerChainsCount} of{" "}
                                                            {totalCustomerChains} selected
                                                        </span>

                                                        <span className="h-1 w-1 rounded-full bg-slate-300" />

                                                        <span className="text-[11px] text-slate-400">
                                                            {(dom.subchannels ?? []).length} Sub-channel
                                                            {(dom.subchannels ?? []).length > 1
                                                                ? "s"
                                                                : ""}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    isClusterAllSelected
                                                        ? handleClearClusterCustomerChains(cluster)
                                                        : handleSelectAllClusterCustomerChains(cluster)
                                                }
                                                disabled={totalCustomerChains === 0}
                                                className={clsx(
                                                    "inline-flex w-full items-center justify-center rounded-lg border px-3 py-2 text-xs font-semibold shadow-sm transition-colors sm:w-auto",
                                                    isClusterAllSelected
                                                        ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                        : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100",
                                                    totalCustomerChains === 0 &&
                                                        "cursor-not-allowed opacity-50"
                                                )}
                                            >
                                                {isClusterAllSelected
                                                    ? "Clear All"
                                                    : "Select All"}
                                            </button>
                                        </div>

                                        {/* Sub-channel Cards */}
                                        <div className="p-4">
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                                {(dom.subchannels ?? []).map((subchannelDom) => {
                                                    const selectionKey = getCustomerChainSelectionKey(
                                                        cluster,
                                                        subchannelDom.subchannel ?? ""
                                                    );

                                                    const selectedCount =
                                                        selectedCustomerChains[selectionKey]?.length ?? 0;

                                                    const availableCount =
                                                        subchannelDom.customerChains?.length ?? 0;

                                                    return (
                                                        <div
                                                            key={`${cluster}::${subchannelDom.subchannel ?? ""}`}
                                                            className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-sky-200 hover:shadow-md"
                                                        >
                                                            <div className="mb-3 flex min-w-0 items-start justify-between gap-3">
                                                                <div className="min-w-0">
                                                                    <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-700">
                                                                        {subchannelDom.subchannel ?? "-"}
                                                                    </p>

                                                                    <p className="mt-1 text-[11px] text-slate-400">
                                                                        {availableCount} available
                                                                    </p>
                                                                </div>

                                                                <span
                                                                    className={clsx(
                                                                        selectedCount > 0
                                                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                                            : "border-slate-200 bg-slate-50 text-slate-500",
                                                                        "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium"
                                                                    )}
                                                                >
                                                                    {selectedCount} Selected
                                                                </span>
                                                            </div>

                                                            {/* MultiSelect Wrapper */}
                                                            <div className="w-full min-w-0 rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                                                                <MultiSelect
                                                                    label={subchannelDom.subchannel ?? ""}
                                                                    options={(
                                                                        subchannelDom?.customerChains ?? []
                                                                    ).map((chain) => ({
                                                                        label: chain,
                                                                        value: chain,
                                                                    }))}
                                                                    value={
                                                                        selectedCustomerChains[
                                                                            selectionKey
                                                                        ] ?? []
                                                                    }
                                                                    name={selectionKey}
                                                                    isSearchable={true}
                                                                    width="100%"
                                                                    className="w-full min-w-0 max-w-full"
                                                                    onValueChange={(values) =>
                                                                        handleCustomerChainChange(
                                                                            selectionKey,
                                                                            values
                                                                        )
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="px-5 py-10 text-center">
                            <div className="mx-auto flex max-w-sm flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-8">
                                <p className="text-sm font-medium text-slate-700">
                                    No customer chains available
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Customer chain data will appear here once available.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CustomerChainAmendmentEdit;