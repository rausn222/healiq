import { formatDateDisplay } from "@/lib/date-utils";
import { MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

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
}



type THasValueArg = string | number | null;

const isPercentage = (arg?: string | null) => {
    if (!arg || arg !== "Percentage") return null;
    return "%";
};

const hasValue = (value?: THasValueArg) => {
    return value !== null && value !== undefined && value !== "";
};


const getPercentageSymbol = (
    primaryValue?: THasValueArg,
    primaryType?: string | null,
    fallbackValue?: THasValueArg,
    fallbackType?: string | null
) => {
    if (hasValue(primaryValue)) {
        return isPercentage(primaryType);
    }

    if (hasValue(fallbackValue)) {
        return isPercentage(fallbackType);
    }
    return null;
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
    depotSourceMap = {}
}: Readonly<ConfirmDialogProps>) {
    return (
        <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" data-testid="dialog-confirm-submit">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        {status === "Draft" ? "Confirm Activation" : "Confirm and Save"}
                    </DialogTitle>
                    <DialogDescription>
                        {status === "Draft" ? "Review the summary below before moving this entry from Draft to Active." :
                            "Review the summary before submitting this entry."}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Network Change Date</p>
                            <p className="font-medium" data-testid="summary-change-date">{formatDateDisplay(form?.networkChangeDate)}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Start Date</p>
                            <p className="font-medium" data-testid="summary-start-date">{formatDateDisplay(form?.startDate)}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">End Date</p>
                            <p className="font-medium" data-testid="summary-end-date">{formatDateDisplay(form?.endDate)}</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm border-t pt-3">
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Predecessor CBU</p>
                            <p className="font-mono text-xs" data-testid="summary-predecessor">{form?.predecessorCode || "-"}</p>
                        </div>
                        <div>
                            <p className="text-muted-foreground text-xs mb-0.5">Successor CBU</p>
                            <p className="font-mono text-xs" data-testid="summary-successor">{form?.successorCode || "-"}</p>
                        </div>
                    </div>
                    <div className="border-t pt-3">
                        <p className="text-muted-foreground text-xs mb-2">Distribution Matrix Preview</p>
                        {(() => {
                            const geo = (form?.geography as string[]) || [];
                            const dep = selectedDepots;
                            const mapping = (form?.channelMapping as Record<string, string[]>) || {};
                            const allCh = sortChannels(Array.from(new Set(geo.flatMap(g => (mapping[g] || []).filter(c => c !== "MT")))));
                            const mtSubCodes = new Set(MT_SUB_CHANNELS.map(c => c.code));
                            return geo.length > 0 && dep.length > 0 && allCh.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs border-collapse">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium align-top">Cluster</th>
                                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium align-top">Depot</th>
                                                {allCh.map((c: any) => (
                                                    <th key={c} className="text-center py-1 px-1 text-muted-foreground font-medium align-top">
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
                                            {geo.map((g, i) => {
                                                const geoCh = new Set((mapping[g] || []).filter(c => c !== "MT"));
                                                const geoDepotsMaster = apiClusters.find((d: any) => d.cluster_name === g);
                                                const geoDepots = geoDepotsMaster?.depots
                                                    .filter((depot: any) => dep.includes(depot.depot_code))
                                                    .map((depot: any) => depot.depot_code);
                                                return (
                                                    <tr key={g} className="border-b border-border/50 align-top">
                                                        <td className="py-1 pr-2 font-medium text-left align-top">{g.length > 16 ? g.substring(0, 14) + "..." : g}</td>
                                                        <td className="py-1 pr-2 font-mono text-muted-foreground text-left align-top max-w-[160px] whitespace-normal break-words leading-snug">
                                                            {geoDepots.map((gd: any) => gd).join(",")}
                                                        </td>
                                                        {allCh.map((c: any) => (
                                                            <td key={c} className="text-center py-1 px-1 align-top">
                                                                {geoCh.has(c) ? (
                                                                    <Check className="h-3 w-3 text-primary mx-auto" />
                                                                ) : (
                                                                    <span className="text-muted-foreground">-</span>
                                                                )}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground">No distribution data selected.</p>
                            );
                        })()}
                    </div>
                    <div className="border-t pt-3">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-muted-foreground text-xs">Sourcing Matrix Preview</p>
                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-[#00b0d7]/10 text-[#00b0d7]">
                                {sourcingMode === "centralized" ? "Centralized" : "Decentralized"}
                            </span>
                        </div>
                        {(() => {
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
                                <div className="overflow-x-auto">
                                    <table className="w-full text-xs border-collapse">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium align-top">Cluster</th>
                                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium align-top">Distribution Depot</th>
                                                <th className="text-left py-1 pr-2 text-muted-foreground font-medium align-top">Sourcing Depot</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {geoRows.map(row => (
                                                <tr key={`${row.geo}-${row.depot}`} className="border-b border-border/50 align-top">
                                                    <td className="py-1 pr-2 font-medium text-left align-top">{row.geo.length > 16 ? row.geo.substring(0, 14) + "..." : row.geo}</td>
                                                    <td className="py-1 pr-2 font-mono text-muted-foreground text-left align-top">
                                                        {row.depot}
                                                    </td>
                                                    <td className="py-1 pr-2 font-mono text-muted-foreground text-left align-top">
                                                        {row.sourcingDepot}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-muted-foreground">No sourcing data selected.</p>
                            );
                        })()}
                    </div>
                    <div className="w-full border-t pt-3">
                        <p className="text-muted-foreground text-xs mb-3">Finance Inputs</p>
                        <div className="w-full text-xs">
                            <div className="grid grid-cols-2 items-center mb-2">
                                <div className="font-medium pr-2">MRP</div>
                                <div className="text-muted-foreground">{financeInputs?.mrp ?? form?.finance_team_inputs?.mrp ?? null}</div>
                            </div>
                            <div className="grid grid-cols-2 items-center mb-2">
                                <div className="font-medium pr-2">Retailer Margin</div>
                                <div className="text-muted-foreground">
                                    {financeInputs?.retailerMargin ?? form?.finance_team_inputs?.retailer_margin ?? null}
                                    {getPercentageSymbol(
                                        financeInputs?.retailerMargin, financeInputs?.retailerMarginType,
                                        form?.finance_team_inputs?.retailer_margin, form?.finance_team_inputs?.retailer_margin_type
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 items-center mb-2">
                                <div className="font-medium pr-2">RS Margin</div>
                                <div className="text-muted-foreground">
                                    {financeInputs?.rsMargin ?? form?.finance_team_inputs?.rs_margin ?? null}
                                    {getPercentageSymbol(
                                        financeInputs?.rsMargin, financeInputs?.rsMarginType,
                                        form?.finance_team_inputs?.rs_margin, form?.finance_team_inputs?.rs_margin_type
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 items-center mb-2">
                                <div className="font-medium pr-2">Price Off</div>
                                <div className="text-muted-foreground">
                                    {financeInputs?.priceOff ?? form?.finance_team_inputs?.price_off ?? null}
                                    {getPercentageSymbol(
                                        financeInputs?.priceOff, financeInputs?.priceOffType,
                                        form?.finance_team_inputs?.price_off, form?.finance_team_inputs?.price_off_type
                                    )}
                                </div>
                            </div>
                            <div className="grid grid-cols-2 items-center mb-2">
                                <div className="font-medium pr-2">Price to be printed on wrapper by Factory</div>
                                <div className="text-muted-foreground">{financeInputs?.wrapperPrice ?? form?.finance_team_inputs?.wrapper_price ?? null}</div>
                            </div>
                        </div>

                    </div>
                </div>
                <DialogFooter className="gap-2">
                    <Button variant="outline" onClick={() => setShowConfirmDialog(false)} data-testid="button-cancel-confirm">
                        Cancel
                    </Button>
                    <Button onClick={() => handleConfirmActivate()} disabled={isPending} data-testid="button-confirm-activate">
                        {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                        {status === "Draft" ? "Confirm & Activate" : "Confirm & Save"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}