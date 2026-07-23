import { FC, useState } from "react";
import { ICustomerChainAmendmentProps } from "@/../shared/types/amendment-request";
import { MultiSelect } from "@/components/ui/multi-select";
import clsx from "clsx";
import { ChevronDown, ChevronUp, MapPin, Layers, CheckCircle2, XCircle } from "lucide-react";

import { BusinessJustificationEdit } from "./business-justification";

const getCustomerChainSelectionKey = (
    cluster: string,
    subchannel: string
): string => `${cluster}::${subchannel}`;

const CustomerChainAmendmentEdit: FC<ICustomerChainAmendmentProps> = ({
    customerChainDom,
    selectedCustomerChains,
    effectiveDate,
    businessJustification,
    handleCustomerChainChange,
    handleSelectAllClusterCustomerChains,
    handleClearClusterCustomerChains,
    setEffectiveDate,
    setBusinessJustification,
}) => {
    const [expandedClusters, setExpandedClusters] = useState<Record<string, boolean>>({});

    const toggleCluster = (clusterKey: string) => {
        setExpandedClusters((prev) => ({
            ...prev,
            [clusterKey]: !(prev[clusterKey] ?? false),
        }));
    };

    return (
        <div className="max-h-[70vh] overflow-y-auto pr-1">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm mb-3">
                {/* Content */}
                <div className="max-h-[365px] overflow-y-auto bg-slate-50/50 p-4">
                    {(customerChainDom ?? []).length > 0 ? (
                        <div className="space-y-4">
                            {(customerChainDom ?? []).map((dom, idx) => {
                                const cluster = dom.cluster ?? "";
                                const clusterKey = `${cluster}-${idx}`;
                                const isExpanded = expandedClusters[clusterKey] ?? false;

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
                                        key={clusterKey}
                                        className={clsx(
                                            "overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-200",
                                            isExpanded
                                                ? "border-sky-200 shadow-md ring-1 ring-sky-100"
                                                : "border-slate-200 hover:border-sky-200 hover:shadow-md"
                                        )}
                                    >
                                        {/* Cluster Header */}
                                        <div className="flex flex-col gap-4 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                                            <button
                                                type="button"
                                                onClick={() => toggleCluster(clusterKey)}
                                                className="flex min-w-0 flex-1 items-start gap-3 text-left"
                                            >
                                                <div
                                                    className={clsx(
                                                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border shadow-sm transition-colors",
                                                        isExpanded
                                                            ? "border-sky-200 bg-sky-50"
                                                            : "border-slate-200 bg-slate-50"
                                                    )}
                                                >
                                                    <MapPin
                                                        className={clsx(
                                                            "h-4 w-4",
                                                            isExpanded
                                                                ? "text-sky-700"
                                                                : "text-slate-500"
                                                        )}
                                                    />
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="truncate text-sm font-semibold capitalize text-slate-900">
                                                            {cluster || "-"}
                                                        </p>
                                                    </div>

                                                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                                        <span>
                                                            <span className="font-semibold text-slate-700">
                                                                {selectedCustomerChainsCount}
                                                            </span>{" "}
                                                            of {totalCustomerChains} selected
                                                        </span>

                                                        <span className="h-1 w-1 rounded-full bg-slate-300" />

                                                        <span>
                                                            {(dom.subchannels ?? []).length} Sub-channel
                                                            {(dom.subchannels ?? []).length > 1 ? "s" : ""}
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>

                                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        if (isClusterAllSelected) {
                                                            handleClearClusterCustomerChains(cluster);

                                                            setExpandedClusters((prev) => ({
                                                                ...prev,
                                                                [clusterKey]: false,
                                                            }));
                                                        } else {
                                                            handleSelectAllClusterCustomerChains(cluster);

                                                            setExpandedClusters((prev) => ({
                                                                ...prev,
                                                                [clusterKey]: true,
                                                            }));
                                                        }
                                                    }}
                                                    disabled={totalCustomerChains === 0}
                                                    className={clsx(
                                                        "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold shadow-sm transition-all",
                                                        isClusterAllSelected
                                                            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                                            : "border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100",
                                                        totalCustomerChains === 0 &&
                                                            "cursor-not-allowed opacity-50"
                                                    )}
                                                >
                                                    {isClusterAllSelected ? (
                                                        <>
                                                            <XCircle className="h-3.5 w-3.5" />
                                                            Clear All
                                                        </>
                                                    ) : (
                                                        <>
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Select All
                                                        </>
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => toggleCluster(clusterKey)}
                                                    aria-expanded={isExpanded}
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700"
                                                    title={isExpanded ? "Collapse cluster" : "Expand cluster"}
                                                >
                                                    {isExpanded ? (
                                                        <ChevronUp className="h-4 w-4" />
                                                    ) : (
                                                        <ChevronDown className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Sub-channel Cards */}
                                        {isExpanded && (
                                            <div className="bg-slate-50/60 p-4">
                                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                                    {(dom.subchannels ?? []).map((subchannelDom) => {
                                                        const subchannel =
                                                            subchannelDom.subchannel ?? "";

                                                        const selectionKey =
                                                            getCustomerChainSelectionKey(
                                                                cluster,
                                                                subchannel
                                                            );

                                                        const selectedCount =
                                                            selectedCustomerChains[selectionKey]
                                                                ?.length ?? 0;

                                                        const availableCount =
                                                            subchannelDom.customerChains?.length ?? 0;

                                                        return (
                                                            <div
                                                                key={`${cluster}::${subchannel}`}
                                                                className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-sky-200 hover:shadow-md"
                                                            >
                                                                <div className="mb-3 flex min-w-0 items-start justify-between gap-3">
                                                                    <div className="min-w-0">
                                                                        <p className="truncate text-xs font-bold uppercase tracking-wide text-slate-800">
                                                                            {subchannel || "-"}
                                                                        </p>

                                                                        <p className="mt-1 text-[11px] text-slate-500">
                                                                            {availableCount} customer chain
                                                                            {availableCount > 1 ? "s" : ""} available
                                                                        </p>
                                                                    </div>

                                                                    <span
                                                                        className={clsx(
                                                                            "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
                                                                            selectedCount > 0
                                                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                                                                : "border-slate-200 bg-slate-50 text-slate-500"
                                                                        )}
                                                                    >
                                                                        {selectedCount} Selected
                                                                    </span>
                                                                </div>

                                                                <div className="w-full min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-3">
                                                                    <MultiSelect
                                                                        label={subchannel}
                                                                        isAllCheck={true}
                                                                        options={(subchannelDom?.customerChains ?? []).map((chain) => ({
                                                                            label: chain,
                                                                            value: chain,
                                                                        }))}
                                                                        value={selectedCustomerChains[selectionKey] ?? []}
                                                                        name={selectionKey}
                                                                        isSearchable={true}
                                                                        width="100%"
                                                                        className="w-full min-w-0 max-w-full"
                                                                        onValueChange={(values) => handleCustomerChainChange(selectionKey, values)}
                                                                    />
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="px-5 py-10 text-center">
                            <div className="mx-auto flex max-w-sm flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 shadow-sm">
                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                                    <Layers className="h-5 w-5 text-slate-500" />
                                </div>

                                <p className="text-sm font-semibold text-slate-800">
                                    No customer chains available
                                </p>

                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    Customer chain data will appear here once available.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <BusinessJustificationEdit 
                effectiveDate={effectiveDate}
                setEffectiveDate={setEffectiveDate}
                businessJustification={businessJustification}
                setBusinessJustification={setBusinessJustification}
            />
        </div>
    );
};

export default CustomerChainAmendmentEdit;