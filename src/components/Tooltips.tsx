import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CircleDot, MapPin, MoveDown, MoveUp } from "lucide-react";
import { decodeHtml, parseNumericVal } from "@/utils/paidbible_utils";
import { STATUS_FLOW } from "@/lib/constants";

interface ChangeField {
    changed: boolean;
    from?: string | number | null;
    to?: string | number | null;
}

interface ChangeCellProps {
    field: ChangeField;
    mono?: boolean;
    delta?: boolean;
}

const getTextClass = (isPositive: boolean) => isPositive ? "text-emerald-600" : "text-rose-600";


export const TitleCell = ({ title }: { title: string }) => {
    if (!title) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span className="block max-w-[180px] truncate text-sm align-middle cursor-default">{title}</span>
            </TooltipTrigger>
            <TooltipContent>
                <p>{title}</p>
            </TooltipContent>
        </Tooltip>
    )
}


export const ClustersCell = ({ clusters, title="Geography (Clusters)" }: { clusters: string | string[], title?: string }) => {

    let normalized: string[];

    if (Array.isArray(clusters)) {
        normalized = clusters.map((cluster) => decodeHtml(cluster));
    } else if (clusters) {
        normalized = clusters
            .trim()
            .split(",")
            .map((item) => decodeHtml(item.trim()));
    } else {
        normalized = [];
    }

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
                <div className="px-3 py-2 text-[10px] font-semibold text-slate-400">{title}</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {normalized.map((c) => (
                            <span
                                key={c}
                                className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 bg-slate-50 text-slate-700 border-slate-200"
                            >
                                <MapPin className="h-2.5 w-2.5 text-blue-600 flex-shrink-0 mr-2" />
                                {c}
                            </span>
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}



export const ChannelsCell = ({ channels }: { channels: string | string[] }) => {

    let items: string[];

    if (Array.isArray(channels)) {
        items = channels.map((item) => decodeHtml(item));
    } else if (channels) {
        items = channels
            .trim()
            .split(",")
            .map((item) => decodeHtml(item.trim()));
    } else {
        items = [];
    }

    if (items.length === 0) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    const first = items[0] ?? "—";
    const rest = Math.max(0, items.length - 1);

    if (items.length === 0) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div className="inline-flex items-center gap-1 cursor-default select-none">
                    <span className="text-xs text-slate-700 whitespace-nowrap">{first}</span>
                    {rest > 0 && (
                        <span className="text-[10px] font-medium bg-slate-100 text-slate-500 rounded px-1 py-0 leading-4 border border-slate-200">
                            +{rest}
                        </span>
                    )}
                </div>
            </TooltipTrigger>

            <TooltipContent className="w-72 p-0">
                <div className="px-3 py-2 text-[10px] font-semibold text-slate-400">Channels</div>
                <div className="p-2 max-h-56 overflow-auto">
                    <div className="flex flex-wrap gap-1">
                        {items.map((ch) => (
                            <span
                                key={ch}
                                className="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-4 bg-slate-50 text-slate-700 border-slate-200"
                            >
                                <CircleDot className="h-2.5 w-2.5 text-blue-600 flex-shrink-0 mr-2" />
                                {ch}
                            </span>
                        ))}
                    </div>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}






export const ChangeCell = ({ field, mono = false, delta = false }: ChangeCellProps) => {
    if (!field.changed) {
        return <span className="text-xs text-muted-foreground/60">—</span>;
    }

    const wrapperClass = `flex flex-col gap-0.5 ${mono ? "font-mono" : ""}`.trim();
    const hasFromAndTo = field.from != null && field.to != null;

    if (!hasFromAndTo) {
        return (
            <span className={`text-xs ${mono ? "font-mono" : ""}`.trim()}>
                {field.to ?? "Changed"}
            </span>
        );
    }

    if (!delta) {
        return (
            <div className={wrapperClass}>
                <span className="text-xs text-muted-foreground line-through">
                    {field.from}
                </span>
                <span className="text-xs font-semibold text-emerald-600">
                    {field.to}
                </span>
            </div>
        );
    }

    const fromNum = parseNumericVal(String(field.from ?? ""));
    const toNum = parseNumericVal(String(field.to ?? ""));
    const hasDelta = fromNum !== null && toNum !== null && fromNum !== 0;
    const pct = hasDelta ? ((toNum - fromNum) / fromNum) * 100 : 0;
    const isPositive = pct >= 0;
    const deltaClass = getTextClass(isPositive);

    return (
        <div className={wrapperClass}>
            <span className={`text-xs font-semibold ${deltaClass}`}>
                {field.to}
            </span>

            {hasDelta ? (
                <span
                    className={`inline-flex items-center gap-1 text-xs font-medium cursor-help ${deltaClass}`}
                    title={`Was: ${field.from}`}
                >
                    {isPositive ? (
                        <MoveUp className="h-2.5 w-2.5 text-[10px]" />
                    ) : (
                        <MoveDown className="h-2.5 w-2.5 text-[10px]" />
                    )}
                    {isPositive ? "+" : ""}
                    {pct.toFixed(1)}%
                </span>
            ) : null}
        </div>
    );
};



const SMI_INDEX = STATUS_FLOW.indexOf("Stock Movement Initiated");
type StatusPillProps = Readonly<{ status: string; }>;
export const StatusPill = ({ status }: StatusPillProps) => {
    const idx = STATUS_FLOW.indexOf(status as (typeof STATUS_FLOW)[number]);
    let cls = "bg-amber-50 text-amber-700 border-amber-200";
    if (idx < 0) {
        cls = "bg-slate-100 text-slate-600 border-slate-200";
    } else if (idx >= SMI_INDEX) {
        cls = "bg-emerald-50 text-emerald-700 border-emerald-200";
    }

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