import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import {IRow} from "@/../shared/types/service-requests";
import { Eye, ListChecks } from "lucide-react";
import {TitleCell} from "@/components/table-tooltip";
import {typeBadgeClasses, statusBadgeClasses} from "@/constants/service-requests";
import {StatusIcon, MSTNIconBadge} from "@/components/table-badges";

const ServiceRequestsTableBody = ({ rows }: { rows: IRow[] }) => {

    return rows?.length === 0 ? (
        <TableRow>
            <TableCell colSpan={8} className="text-center text-muted-foreground py-5">No basepacks found — try adjusting your filters</TableCell>
        </TableRow>
    ): rows.map((r) => {
        const pct = r.progressTotal > 0 ? Math.round((r.progressDone / r.progressTotal) * 100) : 0;
        return (
            <TableRow
                key={r.id}
                data-testid={`sr-row-${r.id}`}
                className="group border-b last:border-b-0 hover:bg-muted/30 transition-colors"
            >
                <TableCell className="w-10 px-2 sm:px-4 py-3 align-middle">
                    <div className="w-7 h-7 rounded-md bg-[#1f36c7]/10 flex items-center justify-center">
                        <ListChecks className="h-3.5 w-3.5 text-[#1f36c7]" />
                    </div>
                </TableCell>
                <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                    <TitleCell title={r.id} />
                    <span
                        className={["inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border leading-tight mt-0.5",typeBadgeClasses[r.type],].join(" ")}
                    >
                        {r.type}
                    </span>
                </TableCell>
                <TableCell className="px-2 sm:px-4 py-3 align-middle whitespace-nowrap">
                    <span
                        className={["inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize", statusBadgeClasses[r.status],].join(" ")}
                    >
                        <StatusIcon status={r.status} />
                        {r.status}
                    </span>
                </TableCell>
                <TableCell className="px-2 sm:px-4 py-3 align-middle min-w-0">
                    <div className="min-w-0">
                        {/* break-words prevents overflow on very small screens */}
                        <p className="text-sm font-medium leading-tight break-words">
                            {r.title}
                        </p>
                        <p className="text-xs text-muted-foreground break-words">
                            {r.metaLeft ? (
                                <span className="font-mono">{r.metaLeft}</span>
                            ) : null}
                            {r.metaLeft ? " · " : ""}
                            {r.brand ?? ""}
                            {r.brand ? " · " : ""}
                            {r.category ?? ""}
                        </p>
                    </div>
                </TableCell>
                <TableCell className="hidden xl:table-cell px-2 sm:px-4 py-3 align-middle min-w-0">
                    <p className="text-xs text-foreground truncate">{r.raisedBy}</p>
                    <p className="text-[10px] text-muted-foreground">{r.raisedAt}</p>
                </TableCell>
                <TableCell className="hidden lg:table-cell px-2 sm:px-4 py-3 align-middle">
                    {r.mstnLabel ? (
                        <MSTNIconBadge label={r.mstnLabel} tone={r.mstnTone} />
                    ) : null}
                </TableCell>
                <TableCell className="hidden md:table-cell px-2 sm:px-4 py-3 align-middle">
                    <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden min-w-0">
                            <div
                                className="h-full bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] rounded-full transition-all"
                                style={{ width: `${pct}%` }}
                            />
                        </div>
                        <span className="text-xs text-muted-foreground tabular-nums whitespace-nowrap">
                            {r.progressDone}/{r.progressTotal}
                        </span>
                    </div>
                </TableCell>
                <TableCell className="w-20 px-2 sm:px-4 py-3 align-middle">
                    <Button
                        variant="outline"
                        className="h-7 px-3 text-xs gap-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-xs whitespace-nowrap"
                        data-testid={`button-view-sr-${r.id}`}
                    >
                        <Eye className="h-3 w-3" />
                        View
                    </Button>
                </TableCell>
            </TableRow>
        )
    })
}




const ServiceRequestsTable = ({ gridData }: { gridData: IRow[] }) => {
    return (
        <Card>
            <CardContent className="p-0">
                <TooltipProvider delayDuration={120}>
                    <Table className="w-full table-auto">
                        <TableHeader className="bg-muted/40 border-b">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-10 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Request ID
                                </TableHead>
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Status
                                </TableHead>
                                <TableHead className="px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Basepack
                                </TableHead>
                                <TableHead className="hidden xl:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Raised by
                                </TableHead>
                                <TableHead className="hidden lg:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    MSTN
                                </TableHead>
                                <TableHead className="hidden md:table-cell px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                                    Progress
                                </TableHead>
                                <TableHead className="w-20 px-2 sm:px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <ServiceRequestsTableBody rows={gridData} />
                        </TableBody>
                    </Table>
                </TooltipProvider>
            </CardContent>
        </Card>
    )
}

export default ServiceRequestsTable;