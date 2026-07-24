import { useState } from "react";
import { formatDateDisplay } from "@/lib/date-utils";
import { MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { AlertTriangle, Check, ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IFinanceInput, IFinanceFieldConfig, TFinanceValue } from "@/../shared/types/finance-inputs";
import { getFinanceFieldConfigs } from "@/pages/edit-entry/FinanceInputsTab";
import { formatDateForInput } from "@/utils/paidbible_utils";
import {
    cancelButtonLabel,
    CLUSTER,
    CONFIRM_ACTIVATION,
    CONFIRM_AND_SAVE,
    DISTRIBUTION_DEPOT,
    DISTRIBUTION_PREVIEW,
    FINANCE_INPUT,
    INVOICING_PREVIEW,
    NETWORK_CHANGE_DATE,
    NETWORK_STATUS,
    NO_DISTRIBUTION_DATA,
    NO_SOURCING_DATA,
    PREDECESSOR_CBU,
    PRICING_END_DATE,
    PRICING_START_DATE,
    PRODUCTION_START_DATE,
    REVIEW_SUMMARY_DRAFT,
    REVIEW_SUMMARY_POST_DRAFT,
    SOURCING_DEPOT,
    SUCCESSOR_CBU
} from "@/lib/constants";

interface ConfirmDialogProps {
    showConfirmDialog: boolean;
    setShowConfirmDialog: any;
    form: any;
    selectedDepots: string[];
    sortChannels: any;
    apiClusters: any;
    isPending: boolean;
    sourcingMode: any;
    handleConfirmActivate: any;
    centralizedGeo: string[];
    centralizedDepots: string[];
    status: string;
    financeInputs: IFinanceInput;
    depotSourceMap?: Record<string, string>;
    customerMappingSelections?: Record<string, Record<string, string[]>>;
}


const hasValue = (value?: TFinanceValue): boolean => {
    return value !== null && value !== undefined && value !== "";
};

const isPercentage = (arg?: unknown): string => {
    return arg === "percentage" ? "%" : "";
};

const getPercentageSymbol = (
    primaryValue?: TFinanceValue,
    primaryType?: unknown,
    fallbackValue?: TFinanceValue,
    fallbackType?: unknown
): string => {
    if (hasValue(primaryValue)) {
        return isPercentage(primaryType);
    }

    if (hasValue(fallbackValue)) {
        return isPercentage(fallbackType);
    }

    return "";
};

const getFinanceDisplayValue = (
    financeInputs: IFinanceInput,
    form: any,
    field: IFinanceFieldConfig
): string => {
    const manualValue = financeInputs?.[field.name] as TFinanceValue;
    const apiValue = form?.finance_team_inputs?.[field.name] as TFinanceValue;

    const value = hasValue(manualValue) ? manualValue : apiValue;

    if (!hasValue(value)) {
        return "-";
    }

    if (field.inputType === "date") {
        return formatDateForInput(value as Date | string | null | undefined) || "-";
    }

    const percentageSymbol = field.typeSelectorName
        ? getPercentageSymbol(
            manualValue,
            financeInputs?.[field.typeSelectorName],
            apiValue,
            form?.finance_team_inputs?.[field.typeSelectorName]
        )
        : "";

    return `${String(value)}${percentageSymbol}`;
};


export function ConfirmDialog({
    showConfirmDialog,
    setShowConfirmDialog,
    form,
    selectedDepots,
    sortChannels,
    apiClusters,
    isPending,
    sourcingMode,
    handleConfirmActivate,
    centralizedGeo,
    centralizedDepots,
    status,
    financeInputs,
    depotSourceMap = {},
    customerMappingSelections: customerMappingSelectionsProp
}: Readonly<ConfirmDialogProps>) {

    const networkType = form?.network_type ?? null;
    const customerMappingSelections = customerMappingSelectionsProp ?? (form?.customerMappingSelections as Record<string, Record<string, string[]>>) ?? {};
    const visibleFinanceFields = getFinanceFieldConfigs(networkType).filter((field) => field.show);
    const [isDistributionPreviewOpen, setIsDistributionPreviewOpen] = useState(true);
    const [isInvoicingPreviewOpen, setIsInvoicingPreviewOpen] = useState(true);

    return (
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0" data-testid="dialog-confirm-submit">
                <DialogHeader className="px-6 pt-6 pb-4 border-b">
                    <DialogTitle className="flex items-center gap-2 text-base">
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                        {status === NETWORK_STATUS.DRAFT ? CONFIRM_ACTIVATION : CONFIRM_AND_SAVE}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                        {status === NETWORK_STATUS.DRAFT ? REVIEW_SUMMARY_DRAFT : REVIEW_SUMMARY_POST_DRAFT}
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto px-6 pb-4 pt-4 space-y-3">
                    <div className="bg-secondary/30 rounded-md p-3 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{NETWORK_CHANGE_DATE}</p>
                                <p className="font-semibold text-sm" data-testid="summary-change-date">{formatDateDisplay(form?.networkChangeDate)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{PRICING_START_DATE}</p>
                                <p className="font-semibold text-sm" data-testid="summary-start-date">{formatDateDisplay(form?.startDate)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{PRICING_END_DATE}</p>
                                <p className="font-semibold text-sm" data-testid="summary-end-date">{formatDateDisplay(form?.endDate)}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{PRODUCTION_START_DATE}</p>
                                <p className="font-semibold text-sm" data-testid="summary-production-start-date">{formatDateDisplay(form?.productionStart)}</p>
                            </div>
                        </div>
                        <div className="flex gap-4 pt-1">
                            <div className="flex-1">
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{PREDECESSOR_CBU}</p>
                                <p className="font-mono text-xs text-primary" data-testid="summary-predecessor">{form?.predecessorCode || "-"}</p>
                            </div>
                            <div className="flex-1">
                                <p className="text-muted-foreground text-[11px] font-medium mb-0.5">{SUCCESSOR_CBU}</p>
                                <p className="font-mono text-xs text-primary" data-testid="summary-successor">{form?.successorCode || "-"}</p>
                            </div>
                        </div>
                    </div>
                    <div>
                        <button
                            type="button"
                            className="flex w-full items-center justify-between rounded-md border border-border/50 bg-background/60 px-3 py-2 text-left"
                            onClick={() => setIsDistributionPreviewOpen((prev) => !prev)}
                            data-testid="toggle-distribution-preview"
                        >
                            <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-wide">{DISTRIBUTION_PREVIEW}</p>
                            {isDistributionPreviewOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        {isDistributionPreviewOpen ? (() => {
                            const geo = (form?.geography as string[]) || [];
                            const dep = selectedDepots;
                            const mapping = (form?.channelMapping as Record<string, string[]>) || {};
                            const allCh = sortChannels(Array.from(new Set(geo.flatMap(g => (mapping[g] || []).filter(c => c !== "MT")))));
                            const mtSubCodes = new Set(MT_SUB_CHANNELS.map(c => c.code));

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

                            const getCustomerMappingValues = (cluster: string, channel: string) => {
                                const normalizedChannel = normalizeCustomerMappingChannel(channel);
                                const clusterSelections = customerMappingSelections[cluster] || {};
                                const values = clusterSelections[normalizedChannel] || clusterSelections[channel] || [];
                                return Array.isArray(values) ? values.filter(Boolean) : [];
                            };

                            return geo.length > 0 && dep.length > 0 && allCh.length > 0 ? (
                                <div className="mt-2 overflow-x-auto rounded-md border border-border/50" data-testid="distribution-preview-content">
                                    <table className="w-full text-[11px] border-collapse">
                                        <thead className="bg-muted/50">
                                            <tr className="border-b">
                                                <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold text-[10px] align-top">Cluster</th>
                                                <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold text-[10px] align-top">DC</th>
                                                {allCh.map((c: any) => (
                                                    <th key={c} className="text-center py-1.5 px-1 text-muted-foreground font-semibold text-[10px] align-top">
                                                        {mtSubCodes.has(c) ? (
                                                            <div className="flex flex-col items-center">
                                                                <div className="bg-[#00b0d7] text-white text-[10px] px-1.5 py-0.5 rounded mb-0.5 font-medium">MT</div>
                                                                <div className="text-xs">{c}</div>
                                                            </div>
                                                        ) : c}</th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {geo.map((g) => {
                                                const geoCh = new Set((mapping[g] || []).filter(c => c !== "MT"));
                                                const geoDepotsMaster = apiClusters.find((d: any) => d.cluster_name === g);
                                                const geoDepots = geoDepotsMaster?.depots
                                                    .filter((depot: any) => dep.includes(depot.depot_code))
                                                    .map((depot: any) => depot.depot_code);
                                                return (
                                                    <tr key={g} className="border-b border-border/30 hover:bg-muted/30 transition-colors align-top">
                                                        <td className="py-1.5 px-2 font-medium text-left align-top text-xs">{g.length > 16 ? g.substring(0, 14) + "..." : g}</td>
                                                        <td className="py-1.5 px-2 font-mono text-muted-foreground text-left align-top max-w-[160px] whitespace-normal break-words leading-snug text-xs">
                                                            {geoDepots.map((gd: any) => gd).join(",")}
                                                        </td>
                                                        {allCh.map((c: any) => {
                                                            const values = getCustomerMappingValues(g, c);
                                                            const tooltipText = values.join(", ");
                                                            let customerLabel: string | null = null;

                                                            if (values.length === 1) {
                                                                customerLabel = values[0];
                                                            } else if (values.length > 1) {
                                                                customerLabel = `${values[0]} +${values.length - 1}`;
                                                            }

                                                            return (
                                                                <td key={c} className="text-center py-1.5 px-1 align-top">
                                                                    {geoCh.has(c) ? (
                                                                        <TooltipProvider delayDuration={0}>
                                                                            <Tooltip>
                                                                                <TooltipTrigger asChild>
                                                                                    <div className="inline-flex max-w-full min-w-[72px] items-center justify-center gap-1.5 overflow-x-auto whitespace-nowrap rounded-full bg-primary/10 px-2 py-1 text-[10px] text-primary">
                                                                                        <Check className="h-3 w-3" />
                                                                                        <span className="truncate font-medium">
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
                                                                        <span className="text-muted-foreground">-</span>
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
                            ) : (
                                <p className="mt-2 text-xs text-muted-foreground">{NO_DISTRIBUTION_DATA}</p>
                            );
                        })() : null}
                    </div>
                    <div>
                        <button
                            type="button"
                            className="flex w-full items-center justify-between rounded-md border border-border/50 bg-background/60 px-3 py-2 text-left"
                            onClick={() => setIsInvoicingPreviewOpen((prev) => !prev)}
                            data-testid="toggle-invoicing-preview"
                        >
                            <div className="flex items-center gap-2">
                                <p className="text-muted-foreground text-[11px] font-semibold uppercase tracking-wide">{INVOICING_PREVIEW}</p>
                                <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#00b0d7]/15 text-[#00b0d7]">
                                    {sourcingMode === "centralized" ? "Centralized" : "Decentralized"}
                                </span>
                            </div>
                            {isInvoicingPreviewOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        </button>
                        {isInvoicingPreviewOpen ? (() => {
                            const distributionGeo = (form?.geography as string[]) || [];
                            let geo = centralizedGeo.length > 0 ? centralizedGeo : distributionGeo;
                            geo = geo.filter((g: string) => distributionGeo.includes(g));
                            const depots = centralizedDepots.length > 0 ? centralizedDepots : selectedDepots;
                            const DEPOT_KEY_SEPARATOR = "::";

                            const getGeoDepots = (geoName: string): string[] => {
                                const geoDepotsMaster = apiClusters.find((d: any) => d.cluster_name === geoName);
                                if (!geoDepotsMaster) return [];

                                const prefix = geoName + DEPOT_KEY_SEPARATOR;
                                const usePrefixedFormat = depots.some((d: string) => d.includes(DEPOT_KEY_SEPARATOR));

                                return geoDepotsMaster.depots
                                    .filter((depot: any) =>
                                        usePrefixedFormat
                                            ? depots.includes(prefix + depot.depot_code)
                                            : depots.includes(depot.depot_code)
                                    )
                                    .map((depot: any) => depot.depot_code);
                            };

                            const geoRows = geo.flatMap((g: any) => {
                                const depotList = getGeoDepots(g);
                                return depotList.map(depot => {
                                    const depotKey = `${g}::${depot}`;
                                    const sourcingDepot = depotSourceMap[depotKey] || depot;
                                    return {
                                        geo: g,
                                        depot: depot,
                                        sourcingDepot: sourcingDepot
                                    };
                                });
                            });

                            return geo.length > 0 && depots.length > 0 ? (
                                <div className="mt-2 overflow-x-auto rounded-md border border-border/50" data-testid="invoicing-preview-content">
                                    <table className="w-full text-[11px] border-collapse">
                                        <thead className="bg-muted/50">
                                            <tr className="border-b">
                                                <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold text-[10px] align-top">{CLUSTER}</th>
                                                <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold text-[10px] align-top">{DISTRIBUTION_DEPOT}</th>
                                                <th className="text-left py-1.5 px-2 text-muted-foreground font-semibold text-[10px] align-top">{SOURCING_DEPOT}</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {geoRows.map(row => (
                                                <tr key={`${row.geo}-${row.depot}`} className="border-b border-border/30 hover:bg-muted/30 transition-colors align-top">
                                                    <td className="py-1.5 px-2 font-medium text-left align-top text-xs">{row.geo.length > 16 ? row.geo.substring(0, 14) + "..." : row.geo}</td>
                                                    <td className="py-1.5 px-2 font-mono text-muted-foreground text-left align-top text-xs">
                                                        {row.depot}
                                                    </td>
                                                    <td className="py-1.5 px-2 font-mono text-primary text-left align-top text-xs font-semibold">
                                                        {row.sourcingDepot}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="mt-2 text-xs text-muted-foreground">{NO_SOURCING_DATA}</p>
                            );
                        })() : null}
                    </div>
                    <div className="bg-secondary/20 rounded-md p-3">
                        <p className="text-muted-foreground text-[11px] font-semibold mb-2 uppercase tracking-wide">{FINANCE_INPUT}</p>
                        <div className="space-y-1.5 text-xs">
                            {visibleFinanceFields.map((field) => (
                                <div
                                    key={field.name}
                                    className="grid grid-cols-2 items-center gap-2"
                                >
                                    <div className="text-muted-foreground text-[11px] font-medium">{field.label}</div>
                                    <div className="text-right font-semibold text-xs">
                                        {getFinanceDisplayValue(financeInputs, form, field)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <DialogFooter className="gap-2 border-t px-6 py-4 bg-muted/10">
                    <Button variant="outline" onClick={() => setShowConfirmDialog(false)} data-testid="button-cancel-confirm">
                        {cancelButtonLabel}
                    </Button>
                    <Button onClick={() => handleConfirmActivate()} disabled={isPending} data-testid="button-confirm-activate">
                        {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                        {status === NETWORK_STATUS.DRAFT ? "Confirm & Activate" : "Confirm & Save"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}