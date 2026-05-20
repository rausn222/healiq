import { useState, useMemo, useEffect, Fragment } from "react";
import { Skeleton } from "@mui/material";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Clock, Download, MapPin, RefreshCw, LoaderCircle, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import useNetworkUpdates from "@/controllers/useNetworkUpdates";
import Pagination from "@/components/pagination";
import clsx from "clsx";

/**----------------------------------------*
 * * Type and Interfaces
 *-----------------------------------------*/
type Total = number;

type subTab = "relaunch" | "new-launch"

interface INewLaunches {
    last_update: string;
    bg_category: string;
    brand: string;
    basepack: string;
    material_code: string;
    description: string;
    grammage: number;
    mrp: number | null;
    case_cfg: number;
    ean: string;
    artwork: string | null;
    clusters: string[];
    channels: string[];
    network_status: string;
    price_valid: string | null;
}

interface IRelaunch {
    last_update: string;
    bg_category: string;
    brand: string;
    basepack: string;
    old_cbu: string | null;
    new_cbu: string;
    grammage_new: number;
    grammage_old: number | null;
    grammage_change: number | null;
    mrp: number | null;
    old_case_cfg: number | null;
    new_case_cfg: number;
    old_ean: string | null;
    new_ean: string;
    artwork: string | null;
    clusters: string[];
    channels: string[];
    network_status: string;
    price_valid: string;
}

interface INetworkUpdates {
    relaunches: IRelaunch[];
    relaunchesTotal: Total;
    relaunchLoading: boolean;
    newLaunches: IRelaunch[];
    newLaunchesTotal: Total;
    newLaunchLoading: boolean;
}


/*----------------------------*
 ** MOC Calculation
 *-----------------------------*/
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getCurrentMoc(): { number: number; label: string } {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();
    let endMonth: number;
    let endYear: number;
    if (day >= 21) {
        endMonth = (month % 12) + 1;
        endYear = month === 12 ? year + 1 : year;
    } else {
        endMonth = month;
        endYear = year;
    }
    const mocNumber = endMonth;
    const label = `${MONTH_NAMES[endMonth - 1]} ${endYear}`;
    return { number: mocNumber, label };
}


/** -----------------------------
 ** Helpers
 * ------------------------------ */

function decodeHtml(s: string) {
    return s.replace(/&amp;/g, "&");
}

function formatLastUpdate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const day = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(d);
    const time = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, }).format(d);
    return `${day.replace(" ", "-")}`;
}

function formatPriceValid(priceValid: string | null) {
    if (!priceValid) return "-";
    if (priceValid.startsWith("9999")) return "9999 ∞";
    // optional: format to DD-MMM-YY if you want; keeping as is for now
    return priceValid;
}

function toChangedField(fromVal: unknown, toVal: unknown): IChangedField {
    const from = fromVal === null || fromVal === undefined || fromVal === "" ? undefined : String(fromVal);
    const to = toVal === null || toVal === undefined || toVal === "" ? undefined : String(toVal);
    if (!from && !to) return { changed: false };
    if (!from && to) return { changed: true, to };
    if (from && to && from !== to) return { changed: true, from, to };
    return { changed: false };
}

function parseNumericVal(s: string): number | null {
    const m = s.replace(/,/g, "").match(/[\d.]+/);
    return m ? parseFloat(m[0]) : null;
}

function formatMoneyINR(val: number | null) {
    if (val === null || val === undefined) return null;
    return `₹${val}`;
}

function formatGrammage(grammage: INewLaunchGridRow["grammage"], description: string) {
    if (grammage === null || grammage === undefined || grammage === "") return null;
    const text = String(description ?? "");
    const isMl = /\bml\b/i.test(text); // crude but practical
    // If grammage is already "400ml" from API, keep it
    if (typeof grammage === "string" && /[a-z]/i.test(grammage)) return decodeHtml(grammage);
    return `${grammage}${isMl ? "ml" : "g"}`;
}


/** -----------------------------
 ** Small pill for tooltip lists
 * ------------------------------ */
function TooltipPill({ label }: TooltipPillProps) {
    return (
        <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 bg-slate-50 text-slate-700 border-slate-200">
            {label}
        </span>
    );
}


/** ------------------------------------
 ** Reusable cell for "changed" display
 * -------------------------------------*/
function ChangeCell({ field, mono, delta }: { field: IChangedField; mono?: boolean; delta?: boolean; }) {
    if (!field.changed) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    // from + to (show strike-through old and new)
    if (field.from && field.to) {
        if (delta) {
            const fromNum = parseNumericVal(field.from);
            const toNum = parseNumericVal(field.to);
            const hasDelta = fromNum !== null && toNum !== null && fromNum !== 0;

            const pct = hasDelta ? ((toNum! - fromNum!) / fromNum!) * 100 : 0;
            const up = pct >= 0;

            return (
                <div className={["flex flex-col gap-0.5", mono ? "font-mono" : ""].join(" ")}>
                    <span className={["text-xs font-semibold", up ? "text-emerald-600" : "text-rose-600"].join(" ")}>
                        {field.to}
                    </span>
                    {hasDelta && (
                        <span
                            className={[
                                "inline-flex items-center gap-1 text-xs font-medium cursor-help",
                                up ? "text-emerald-600" : "text-rose-600",
                            ].join(" ")}
                            title={`Was: ${field.from}`}
                        >
                            <span className="text-[10px]">{up ? "▲" : "▼"}</span>
                            {up ? "+" : ""}
                            {pct.toFixed(1)}%
                        </span>
                    )}
                </div>
            );
        }

        return (
            <div className={["flex flex-col gap-0.5", mono ? "font-mono" : ""].join(" ")}>
                <span className="text-xs text-muted-foreground line-through">{field.from}</span>
                <span className="text-xs font-semibold text-emerald-600">{field.to}</span>
            </div>
        );
    }

    // changed but only "to" exists
    return (
        <span className={["text-xs", mono ? "font-mono" : ""].join(" ")}>
            {field.to ?? "Changed"}
        </span>
    );
}


/** -----------------------------
 ** Tooltip cells
 * ------------------------------ */
function ClustersCell({ clusters }: { clusters: string[] }) {
    const normalized = (clusters ?? []).map(decodeHtml);
    const first = normalized[0] ?? "—";
    const rest = Math.max(0, normalized.length - 1);

    if (normalized.length === 0) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1 cursor-default select-none max-w-40">
                    <span className="inline-flex items-center gap-0.5 text-xs text-slate-700">
                        <MapPin className="h-2.5 w-2.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{first}</span>
                    </span>
                    {rest > 0 && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-500 rounded px-1 py-0 leading-4 border border-slate-200">
                            +{rest}
                        </span>
                    )}
                </div>
            </TooltipTrigger>

            <TooltipContent className="w-72 p-0">
                <div className="px-3 py-2 text-xs font-semibold border-b">Geography (Clusters)</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {normalized.map((c) => (
                            <span
                                key={c}
                                className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 bg-slate-50 text-slate-700 border-slate-200"
                            >
                                {c}
                            </span>
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}

function NewLaunchClustersCell({ clusters }: { clusters: string[] }) {
    const normalized = (clusters ?? []).map(decodeHtml);
    if (normalized.length === 0) return <span className="text-xs text-muted-foreground/60">—</span>;

    const first = normalized[0];
    const rest = normalized.length - 1;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1 cursor-default select-none" data-testid="clusters-trigger">
                    <span className="inline-flex items-center gap-0.5 text-xs text-slate-700">
                        <MapPin className="h-2.5 w-2.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate max-w-32">{first.toUpperCase()}</span>
                    </span>
                    {rest > 0 && <span className="text-[10px] font-medium bg-slate-100 text-slate-500 rounded px-1 py-0 leading-4 border border-slate-200"> +{rest}</span>}
                </div>
            </TooltipTrigger>
            <TooltipContent className="w-72 p-0">
                <div className="px-3 py-2 text-xs font-semibold border-b">Geography (Clusters)</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {normalized.map((c) => (
                            <TooltipPill key={c} label={c} />
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}

function ChannelsCell({ channels }: { channels: string[] }) {
    const items = channels ?? [];
    if (items.length === 0) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    const preview = items.length === 1 ? items[0] : `${items[0]} +${items.length - 1}`;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1 cursor-default select-none">
                    <span className="text-xs text-slate-700 whitespace-nowrap">{preview}</span>
                    {items.length > 1 && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-500 rounded px-1 py-0 leading-4 border border-slate-200">
                            {items.length}
                        </span>
                    )}
                </div>
            </TooltipTrigger>

            <TooltipContent className="w-72 p-0">
                <div className="px-3 py-2 text-xs font-semibold border-b">Channels</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {items.map((ch) => (
                            <span
                                key={ch}
                                className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 bg-slate-50 text-slate-700 border-slate-200"
                            >
                                {ch}
                            </span>
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}

function NewLaunchChannelsCell({ channels }: { channels: string[] }) {
    const items = (channels ?? []).map(decodeHtml);
    if (items.length === 0) return <span className="text-xs text-muted-foreground/60">—</span>;
    const preview = items.length === 1 ? items[0] : `${items[0]} +${items.length - 1}`;

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1 cursor-default select-none" data-testid="channels-trigger">
                    <span className="text-xs text-slate-700 whitespace-nowrap">{preview}</span>
                    {items.length > 1 && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-500 rounded px-1 py-0 leading-4 border border-slate-200">
                            {items.length}
                        </span>
                    )}
                </div>
            </TooltipTrigger>
            <TooltipContent className="w-72 p-0">
                <div className="px-3 py-2 text-xs font-semibold border-b">Channels</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {items.map((ch) => (
                            <TooltipPill key={ch} label={ch} />
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}


/** -----------------------------
 ** Network status pill 
 * ------------------------------ */
const STATUS_FLOW = [
    "Draft",
    "Submitted",
    "Pending Approval",
    "Approved",
    "Pricing Updated",
    "Stock Movement Initiated",
    "Stock Movement Completed",
] as const;

const SMI_INDEX = STATUS_FLOW.indexOf("Stock Movement Initiated");

function StatusPill({ status }: { status: string }) {
    const idx = STATUS_FLOW.indexOf(status as (typeof STATUS_FLOW)[number]);
    const cls = idx < 0
        ? "bg-slate-100 text-slate-600 border-slate-200"
        : idx >= SMI_INDEX
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-amber-50 text-amber-700 border-amber-200";

    return (
        <span
            className={[
                "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap",
                cls,
            ].join(" ")}
        >
            {status}
        </span>
    );
}

function NewLaunchStatusPill({ status }: { status: string }) {
    const greenStatuses = new Set(["Active", "Pricing Updated", "Stock Movement Initiated", "Stock Movement Completed"]);
    const amberStatuses = new Set(["FTR Approved", "Approved", "Pending Approval", "Submitted"]);

    const cls = greenStatuses.has(status)
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : amberStatuses.has(status)
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-slate-100 text-slate-600 border-slate-200";

    return (
        <span className={["inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap", cls].join(" ")}>
            {status}
        </span>
    );
}


/** -----------------------------
 ** Grid Loading Component
 * ------------------------------ */
const GridLoading = ({ columsNo }: { columsNo: number }) => {
    return Array.from({ length: 10 }).map((_, rowId) => (
        <TableRow
            key={`ltRow${rowId}`}
            className="border-b transition-colors hover:bg-muted/50"
        >
            {Array.from({ length: columsNo }).map((_, colId) => (
                <TableCell key={`ltCell${colId}`}>
                    <Skeleton variant="text" animation="wave" />
                </TableCell>
            ))}
        </TableRow>
    ))

}


/** -----------------------------
 ** Relaunch Grid Component
 * ------------------------------ */
const RelaunchGrid = ({ gridData, isLoading }: { gridData: IRelauncgGridRow[]; isLoading: boolean }) => {
    const columns: string[] = ["Last Update", "BG / Category", "Brand", "Basepack", "Old CBU", "New CBU", "Grammage", "MRP", "Case Cfg", "EAN", "Artwork", "Geography (Clusters)", "Channels", "Network Status", "Price Valid Till"];
    const rows = useMemo(() => {
        const sorted = [...(gridData ?? [])].sort((a, b) => new Date(b.last_update).getTime() - new Date(a.last_update).getTime());

        return sorted.map((g) => {
            const grammage = toChangedField(
                g.grammage_old === null ? null : `${g.grammage_old}g`,
                g.grammage_new === null ? null : `${g.grammage_new}g`
            );

            const mrp = toChangedField(null, g.mrp === null ? null : formatMoneyINR(g.mrp));
            const caseCfg = toChangedField(g.old_case_cfg, g.new_case_cfg);
            const ean = toChangedField(g.old_ean, g.new_ean);

            const artwork: IChangedField = g.artwork && g.artwork.trim().length > 0 ? { changed: true, to: g.artwork } : { changed: false };

            return {
                lastUpdate: formatLastUpdate(g.last_update),
                bgCategory: g.bg_category,
                brand: g.brand,
                basepack: g.basepack,
                oldCbu: g.old_cbu ?? "—",
                newCbu: g.new_cbu,
                grammage,
                mrp,
                caseCfg,
                ean,
                artwork,
                clusters: g.clusters ?? [],
                channels: g.channels ?? [],
                networkStatus: g.network_status,
                priceValid: formatPriceValid(g.price_valid),
            };
        });
    }, [gridData]);

    return (
        <div className="rounded-md border overflow-x-auto bg-white">
            <div className="relative w-full overflow-auto">
                <TooltipProvider delayDuration={120}>
                    <Table>
                        <TableHeader>
                            <TableRow className="border-b bg-muted/50">
                                {columns.map((h) => <TableHead key={h} className="text-xs">{h}</TableHead>)}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <GridLoading columsNo={columns.length} />
                            ) : rows.map((r, i) => (
                                <TableRow
                                    key={`${r.newCbu}-${i}`}
                                    data-testid={`relaunch-row-${i}`}
                                    className="border-b transition-colors hover:bg-muted/50"
                                >
                                    <TableCell className="text-xs font-medium">{r.lastUpdate}</TableCell>
                                    <TableCell className="text-xs text-muted-foreground">{r.bgCategory}</TableCell>
                                    <TableCell className="text-xs font-medium">{r.brand}</TableCell>
                                    <TableCell className="text-xs font-mono">{r.basepack}</TableCell>
                                    <TableCell className="text-xs font-mono text-muted-foreground">{r.oldCbu}</TableCell>
                                    <TableCell className="text-xs font-mono text-blue-600 font-medium">{r.newCbu}</TableCell>
                                    <TableCell><ChangeCell field={r.grammage} delta /></TableCell>
                                    <TableCell><ChangeCell field={r.mrp} delta /></TableCell>
                                    <TableCell><ChangeCell field={r.caseCfg} /></TableCell>
                                    <TableCell><ChangeCell field={r.ean} mono /></TableCell>
                                    <TableCell><ChangeCell field={r.artwork} /></TableCell>
                                    <TableCell className="max-w-40"><ClustersCell clusters={r.clusters} /></TableCell>
                                    <TableCell><ChannelsCell channels={r.channels} /></TableCell>
                                    <TableCell><StatusPill status={r.networkStatus} /></TableCell>

                                    <TableCell
                                        className={["text-xs font-medium", r.priceValid === "-" ? "text-muted-foreground" : r.priceValid.includes("9999") ? "text-emerald-600" : "text-slate-700",].join(" ")}
                                    >
                                        {r.priceValid}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TooltipProvider>
            </div>
        </div>
    );
}



/** -----------------------------
 ** New Launch Grid Component
 * ------------------------------ */
const NewLaunchGrid = ({ gridData, onViewFtr, isLoading }: { gridData: INewLaunchGridRow[]; onViewFtr?: (row: INewLaunchGridRow) => void; isLoading: boolean }) => {
    const columns: string[] = ["Last Update", "BG / Category", "Brand", "Basepack", "Material Code", "Description", "Grammage", "MRP", "Case Config", "EAN", "Artwork / FTR", "Geography (Clusters)", "Channels", "Network Status", "Price Valid Till",]
    const rows = useMemo(() => {
        return [...(gridData ?? [])].sort((a, b) => new Date(b.last_update).getTime() - new Date(a.last_update).getTime());
    }, [gridData]);

    return (
        <div className="rounded-md border overflow-x-auto bg-white">
            <div className="relative w-full overflow-auto">
                <TooltipProvider delayDuration={120}>
                    <Table className="w-full caption-bottom text-sm">
                        <TableHeader className="[&_tr]:border-b">
                            <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                                {columns.map((h) => (
                                    <TableHead
                                        key={h}
                                        className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-xs"
                                    >
                                        {h}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>

                        <TableBody className="[&_tr:last-child]:border-0">
                            {isLoading ? (
                                <GridLoading columsNo={columns.length} />
                            ) : rows.map((r, i) => {
                                const desc = decodeHtml(r.description ?? "");
                                const grammage = formatGrammage(r.grammage, desc);
                                const mrp = formatMoneyINR(r.mrp);
                                const bg = decodeHtml(r.bg_category ?? "");
                                const priceValid = formatPriceValid(r.price_valid);

                                return (
                                    <TableRow
                                        key={`${r.material_code}-${i}`}
                                        data-testid={`newlaunch-row-${i}`}
                                        className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                                    >
                                        <TableCell className="p-4 align-middle text-xs font-medium">{formatLastUpdate(r.last_update)}</TableCell>
                                        <TableCell className="p-4 align-middle text-xs text-muted-foreground">{bg}</TableCell>
                                        <TableCell className="p-4 align-middle text-xs font-medium">{r.brand}</TableCell>
                                        <TableCell className="p-4 align-middle text-xs font-mono">{r.basepack}</TableCell>
                                        <TableCell className="p-4 align-middle text-xs font-mono text-blue-600 font-medium">{r.material_code}</TableCell>
                                        <TableCell
                                            className="p-4 align-middle text-xs max-w-40 truncate"
                                            title={desc}
                                        >
                                            {desc || "—"}
                                        </TableCell>
                                        <TableCell className="p-4 align-middle text-xs">
                                            {grammage ?? <span className="text-xs text-muted-foreground/60">—</span>}
                                        </TableCell>
                                        <TableCell className="p-4 align-middle text-xs font-medium">
                                            {mrp ?? <span className="text-xs text-muted-foreground/60">—</span>}
                                        </TableCell>
                                        <TableCell className="p-4 align-middle text-xs">
                                            {r.case_cfg ?? <span className="text-xs text-muted-foreground/60">—</span>}
                                        </TableCell>
                                        <TableCell className="p-4 align-middle text-xs font-mono text-muted-foreground">
                                            {r.ean ?? <span className="text-xs text-muted-foreground/60">—</span>}
                                        </TableCell>
                                        <TableCell className="p-4 align-middle">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 px-2 text-xs gap-1 text-blue-600 hover:bg-transparent"
                                                onClick={() => onViewFtr?.(r)}
                                                disabled={!onViewFtr}
                                                title={onViewFtr ? "View FTR" : "No action configured"}
                                            >
                                                <FileText className="h-3 w-3" />
                                                View FTR
                                            </Button>
                                        </TableCell>
                                        <TableCell className="p-4 align-middle max-w-40">
                                            <NewLaunchClustersCell clusters={r.clusters ?? []} />
                                        </TableCell>
                                        <TableCell className="p-4 align-middle">
                                            <NewLaunchChannelsCell channels={r.channels ?? []} />
                                        </TableCell>
                                        <TableCell className="p-4 align-middle">
                                            <NewLaunchStatusPill status={r.network_status} />
                                        </TableCell>

                                        <TableCell
                                            className={["p-4 align-middle text-xs font-medium", priceValid === "-" ? "text-muted-foreground" : priceValid.includes("9999") ? "text-emerald-600" : "text-slate-700",
                                            ].join(" ")}
                                        >
                                            {priceValid}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </TooltipProvider>
            </div>
        </div>
    );
}



/**-----------------------------*
 **  NetworkUpdates Page
 *-----------------------------*/

const subTabs = [
    {
        title: "Relaunch",
        key: "relaunch",
        badge: "ml-2 text-xs bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100"
    },
    {
        title: "New Launch",
        key: "new-launch",
        badge: "ml-2 text-xs bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100"
    }
] as const


const NetworkUpdates = () => {
    const moc = getCurrentMoc();
    const [subTab, setSubTab] = useState<subTab>("relaunch");
    const [relaunchPage, setRelaunchPage] = useState<number>(1);
    const [newLaunchPage, setNewLaunchPage] = useState<number>(1);
    const pageSize = 10;
    const {
        relaunches, relaunchesTotal, relaunchLoading,
        newLaunches, newLaunchesTotal, newLaunchLoading
    } = useNetworkUpdates({
        relaunchPage: relaunchPage,
        newLaunchPage: newLaunchPage,
        pageSize: pageSize
    }) as INetworkUpdates;

    useEffect(() => {
        setRelaunchPage(1)
        setNewLaunchPage(1)
    }, [subTab])

    return (
        <main className="flex-1 overflow-y-auto">
            <div className="px-6 py-6 max-w-[1600px] mx-auto w-full">
                <div className="mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-[#0d8ecf] to-[#00b0d7] p-2.5 rounded-md">
                                <BookOpen className="h-5 w-5 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">Paid Bible</h1>
                                <p className="text-sm text-muted-foreground mt-0.5">Assortment &amp; Listing Automation · What to sell · Where · To Whom · How · When</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="gap-1.5 text-xs">
                                <MapPin className="h-3 w-3" /> All India
                            </Badge>
                            <Badge variant="outline" className="gap-1.5 text-xs">
                                <Clock className="h-3 w-3" /> MOC {moc.number} · {moc.label}
                            </Badge>
                            {/* <Button size="sm" variant="outline" className="gap-1.5">
                                <RefreshCw className="h-3.5 w-3.5" /> Sync Listing Master
                            </Button> */}
                        </div>
                    </div>
                </div>
                <div className="space-y-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">Network Updates</h2>
                            <p className="text-xs text-muted-foreground">Auto-fetched from Listing Master · Restricted post 11th of every month</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="gap-1.5 text-xs">
                                <Clock className="h-3 w-3" /> Last sync: 14-Oct, 09:30 AM
                            </Badge>
                            <Button size="sm" variant="outline" className="gap-1.5">
                                <Download className="h-3.5 w-3.5" /> Export
                            </Button>
                        </div>
                    </div>
                    {/* Sub-tabs */}
                    <div className="flex gap-1 border-b">
                        {subTabs.map((tab) => (
                            <button
                                key={tab.key}
                                data-testid="tab-relaunch"
                                onClick={() => setSubTab(tab.key as subTab)}
                                className={clsx(
                                    "px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px",
                                    subTab === tab.key ? "border-[#1f36c7] text-[#1f36c7]" : "border-transparent text-muted-foreground hover:text-foreground"
                                )}

                            >
                                {tab.title}
                                <Badge className={tab.badge}>{tab.key === "relaunch" ? relaunchesTotal : newLaunchesTotal}</Badge>
                            </button>
                        ))}
                    </div>
                    <div className="space-y-3">
                        {subTab === "relaunch" && (
                            <Fragment>
                                <p className="text-xs text-muted-foreground">Updated in last 2 weeks · Descending order</p>
                                <RelaunchGrid gridData={relaunches} isLoading={relaunchLoading} />
                                <Pagination
                                    page={relaunchPage}
                                    pageSize={pageSize}
                                    totalPages={Math.ceil(relaunchesTotal / pageSize)}
                                    totalRecords={relaunchesTotal}
                                    handlePageChange={(page) => setRelaunchPage(page)}
                                />
                            </Fragment>
                        )}
                        {subTab === "new-launch" && (
                            <Fragment>
                                <p className="text-xs text-muted-foreground">Innovation pipeline · Listing N-45 days</p>
                                <NewLaunchGrid
                                    gridData={newLaunches}
                                    onViewFtr={(row) => { console.log("View FTR for:", row.material_code); }}
                                    isLoading={newLaunchLoading}
                                />
                                <Pagination
                                    page={newLaunchPage}
                                    pageSize={pageSize}
                                    totalPages={Math.ceil(newLaunchesTotal / pageSize)}
                                    totalRecords={newLaunchesTotal}
                                    handlePageChange={(page) => setNewLaunchPage(page)}
                                />
                            </Fragment>
                        )}
                    </div>
                </div>
            </div>
        </main>
    )
}

export default NetworkUpdates;