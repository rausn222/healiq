import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { businessGroupLabel, businessGroupStatus, messages, pendingByassigneeLabel, pendingByStatusLabel, pendingTableHeaders, pipelineStatus, SUMMARY_CARDS, totalLabel } from "@/constants/dashboard";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { BgApiInput, DEFAULT_META, STATUS_META, StatusMeta } from "@/utils/types";
import { pipelineKeyMap, STATUS_FLOW } from "@shared/schema";

export default function Summary() {
    const { entries, summary } = useNetworkEntries();
    const total = summary?.summaryData?.status_pipeline.total_entries;

    /* status metadata */

    const byStatus = STATUS_FLOW.map((label) => ({
        status: label,
        meta: STATUS_META[label] ?? DEFAULT_META,
        count: summary?.summaryData?.status_pipeline?.[
            pipelineKeyMap[label]
        ] ?? 0,
    }));
    const cards = SUMMARY_CARDS.map((item) => ({
        ...item,
        value: summary.summaryData?.status_pipeline?.[item.key] ?? 0,
    }));

    /* pending by assignee — all statuses except "Network transition complete" */

    const pendingAssigneeData = summary.summaryData?.pending_by_assignee ?? [];
    const pendingEntries = entries.filter(e => e.networkStatus !== messages?.networkTransitionComplete);
    const maxPending = pendingAssigneeData[0]?.pending ?? 1;
    /* ageing helpers */
    const todayMs = Date.now();
    const ageInDays = (d: string | null | undefined) =>
        d ? Math.floor((todayMs - new Date(d + "T00:00:00").getTime()) / 86_400_000) : 0;

    const pendingByStatus = STATUS_FLOW.filter(s => s !== messages?.networkTransitionComplete).map(s => {
        const rows = pendingEntries.filter(e => e.networkStatus === s);
        const ages = rows.map(e => ageInDays(e.cbuCreatedDate));
        const avgAge = ages.length ? Math.round(ages.reduce((a, b) => a + b, 0) / ages.length) : 0;
        const pipelineValue = summary.summaryData?.status_pipeline?.[pipelineKeyMap[s]] ?? 0;
        return {
            status: s,
            meta: STATUS_META[s] ?? DEFAULT_META,
            count: pipelineValue,
            avgAge,
            gt7: ages.filter(a => a > 7 && a <= 30).length,
            gt30: ages.filter(a => a > 30 && a <= 90).length,
            gt90: ages.filter(a => a > 90).length,
        };
    });

    const getTotalPendingCount = (
        pendingByStatus: { count: number }[]
    ): number => {
        return pendingByStatus.reduce(
            (total, item) => total + item.count,
            0
        )
    };

    const totalPendingCount = getTotalPendingCount(pendingByStatus);

    const mapStatusCounts = (
        row: BgApiInput,
        statusFlow: string[],
        statusMeta: Record<string, StatusMeta>
    ) => {
        return statusFlow.map(status => ({
            status,
            count: row[pipelineKeyMap[status]] ?? 0,
            meta: statusMeta[status],
        }));
    }

    function mapBgApiArrayToUi(
        input: BgApiInput[],
        STATUS_FLOW: string[],
        STATUS_META: Record<string, StatusMeta>
    ) {
        return input.map(row => ({
            bg: row.business_group,
            total: row.total,
            statusCounts: mapStatusCounts(row, STATUS_FLOW, STATUS_META),
        }));
    }
    const byBG = mapBgApiArrayToUi(
        summary.summaryData?.by_business_group ?? [],
        STATUS_FLOW,
        STATUS_META
    );

    return (
        <div className="space-y-5">

            {/* ── Metric strip ── */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {cards.map((card) => (
                    <div key={card.label} className={`bg-gradient-to-br ${card.accent} rounded-xl p-4 text-white shadow-sm`} data-testid={card.testId}>
                        <p className="text-xs font-medium opacity-75 mb-1">{card.label}</p>
                        <p className="text-3xl font-bold tabular-nums">{card.value}</p>
                        {total > 0 && <p className="text-[10px] opacity-60 mt-1">{Math.round((card.value / total) * 100)}% of total</p>}
                    </div>
                ))}
            </div>

            {/* ── Pipeline bar ── */}
            <Card>
                <CardContent className="p-5">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">{pipelineStatus}</p>
                    {/* segmented bar */}
                    <div className="flex h-3 rounded-full overflow-hidden gap-px mb-4">
                        {byStatus.map(({ status, count, meta }) =>
                            count > 0 ? (
                                <div
                                    key={status}
                                    title={`${status}: ${count}`}
                                    className={`${meta.bar} transition-all`}
                                    style={{ width: `${(count / total) * 100}%` }}
                                />
                            ) : null
                        )}
                    </div>
                    {/* legend */}
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                        {byStatus.map(({ status, count, meta }) => (
                            <div key={status} className="flex items-center gap-1.5" data-testid={`summary-status-${status}`}>
                                <span className={`h-2 w-2 rounded-full shrink-0 ${meta.dot}`} />
                                <span className="text-xs text-muted-foreground">{status}</span>
                                <span className={`text-xs font-semibold tabular-nums ${meta.text}`}>{count}</span>
                                <span className="text-[10px] text-muted-foreground/50">
                                    {total > 0 ? `(${Math.round((count / total) * 100)}%)` : ""}
                                </span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* ── Pending by Status + Assignee (side by side) ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">

                {/* Pending by Status (ageing table) */}
                <Card>
                    <CardContent className="p-0 min-h-[400px]">
                        <div className="flex items-center justify-between px-5 pt-4 pb-3">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{pendingByStatusLabel}</p>
                            <Badge variant="secondary" className="text-[10px]">{totalPendingCount} pending</Badge>
                        </div>
                        {pendingByStatus.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic px-5 pb-4">{messages?.noPendingMessage}</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-xs">
                                    <thead>
                                        <tr className="border-y border-border/60 bg-muted/40">
                                            <th className="text-left font-semibold text-muted-foreground px-5 py-2 w-40">{pendingTableHeaders?.status}</th>
                                            <th className="text-right font-semibold text-muted-foreground px-3 py-2">{pendingTableHeaders?.items}</th>
                                            <th className="text-right font-semibold text-muted-foreground px-3 py-2">{pendingTableHeaders?.avgAge}</th>
                                            <th className="text-right font-semibold text-muted-foreground px-3 py-2 text-amber-600">{pendingTableHeaders?.lessThan30}</th>
                                            <th className="text-right font-semibold text-muted-foreground px-3 py-2 text-orange-600">{pendingTableHeaders?.between1to3}</th>
                                            <th className="text-right font-semibold text-muted-foreground px-5 py-2 text-red-600">{pendingTableHeaders?.greaterThan3}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {summary.summaryData?.pending_by_status.map((r: any, i: any) => (
                                            <tr key={r.status}
                                                data-testid={`summary-pending-status-${r.status}`}
                                                className={`border-b border-border/40 last:border-0 ${i % 2 === 1 ? "bg-muted/20" : ""}`}>
                                                <td className="px-5 py-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`h-2 w-2 rounded-full shrink-0 bg-slate-400`} />
                                                        <span className={`font-medium text-slate-700 `} title={r.status}>{r.status}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-bold tabular-nums">{r.count}</td>
                                                <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">
                                                    {r.avg_age}d
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums">
                                                    {r.lt_30_days > 0
                                                        ? <span className="font-semibold text-amber-600">{r.lt_30_days}</span>
                                                        : <span className="text-muted-foreground/40">—</span>}
                                                </td>
                                                <td className="px-3 py-2.5 text-right tabular-nums">
                                                    {r.days_30_to_90 > 0
                                                        ? <span className="font-semibold text-orange-600">{r.days_30_to_90}</span>
                                                        : <span className="text-muted-foreground/40">—</span>}
                                                </td>
                                                <td className="px-5 py-2.5 text-right tabular-nums">
                                                    {r.gt_90_days > 0
                                                        ? <span className="font-bold text-red-600">{r.gt_90_days}</span>
                                                        : <span className="text-muted-foreground/40">—</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Pending by Assignee */}
                <Card>
                    <CardContent className="p-4 min-h-[400px]">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{pendingByassigneeLabel}</p>
                            <Badge variant="secondary" className="text-[10px]">{pendingAssigneeData.length} people</Badge>
                        </div>
                        {pendingAssigneeData.length === 0 ? (
                            <p className="text-xs text-muted-foreground italic">{messages?.noPendingMessage}</p>
                        ) : (
                            <div className="max-h-80 overflow-y-auto space-y-2">
                                {pendingAssigneeData.map((row: any, i: any) => (
                                    <div key={`${row.assigned_person_name}-${i}`} data-testid={`summary-assignee-${i}`} className="flex items-center gap-2">
                                        <div className="h-6 w-6 rounded-full bg-[#1f36c7]/10 border border-[#1f36c7]/20 flex items-center justify-center shrink-0">
                                            <span className="text-[9px] font-bold text-[#1f36c7]">
                                                {row.assigned_person_name === "Unassigned" ? "?" : row.assigned_person_name.split(" ").map((p: string) => p[0]).join("").slice(0, 2).toUpperCase()}
                                            </span>
                                        </div>
                                        <span className="text-xs flex-1 truncate">{row.assigned_person_name}</span>
                                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                                            <div className="h-full rounded-full bg-[#1f36c7]/60 transition-all"
                                                style={{ width: `${(row.count / maxPending) * 100}%` }} />
                                        </div>
                                        <span className="text-xs font-bold tabular-nums text-[#1f36c7] w-5 text-right">{row.count}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

            </div>{/* end side-by-side grid */}

            {/* ── BG summary ── */}
            <Card>
                <CardHeader className="pb-0 px-5 pt-4">
                    <p className="text-sm font-semibold">{businessGroupStatus}</p>
                </CardHeader>
                <CardContent className="p-0 mt-3">
                    <div className="w-full overflow-x-auto">
                        <div className="min-w-[900px]">
                            {/* sticky header */}
                            <div className="grid grid-cols-[180px_56px_repeat(7,minmax(0,1fr))] gap-0 px-5 py-2 bg-muted/50 border-y border-border/60 text-[10px] font-semibold text-muted-foreground uppercase tracking-wide sticky top-0 z-10">
                                <span>{businessGroupLabel}</span>
                                <span className="text-center">{totalLabel}</span>
                                {byStatus.map(({ status, meta }) => (
                                    <span key={status} className={`text-center ${meta.text}`} title={status}>{meta.label}</span>
                                ))}
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {summary.summaryData?.by_business_group.length === 0 ? (
                                    <p className="text-sm text-muted-foreground italic px-5 py-4">{messages?.noDataMessage}</p>
                                ) : byBG.map((row, i) => (
                                    <div key={row.bg} data-testid={`summary-bg-${i}`}
                                        className="grid grid-cols-[180px_56px_repeat(7,minmax(0,1fr))] gap-0 px-5 border-b border-border/40 last:border-0 hover:bg-muted/20 transition-colors">
                                        {/* BG name + mini bar */}
                                        <div className="py-3 pr-3">
                                            <p className="text-xs font-semibold text-[#1f36c7] truncate" title={row.bg}>{row.bg}</p>
                                            <div className="mt-1 h-1 rounded-full bg-border/40 overflow-hidden">
                                                <div className="h-full rounded-full bg-[#1f36c7]/50"
                                                    style={{ width: total > 0 ? `${(row.total / total) * 100}%` : "0%" }} />
                                            </div>
                                        </div>
                                        {/* total */}
                                        <div className="flex items-center justify-center">
                                            <span className="text-sm font-bold tabular-nums">{row.total}</span>
                                        </div>
                                        {/* per-status */}
                                        {row.statusCounts.map(({ status, count, meta }) => (
                                            <div key={status} className="flex items-center justify-center py-3">
                                                {count > 0 ? (
                                                    <span className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${meta.text}`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                                        {count}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground/30 text-xs">—</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}