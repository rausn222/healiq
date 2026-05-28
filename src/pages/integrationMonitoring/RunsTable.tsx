import { IntegrationRun } from "@shared/types/integration-monitoring";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Activity, Clock, ExternalLink, LoaderCircle } from "lucide-react";
import { formatTs } from "@/helpers/integration-monitoring/integration-monitoring-helper";
import { filterStatus, pagination, runTable } from "@/constants/integration-monitoring";
import RunStatusBadge from "./RunStatusBadge";
import { Button } from "@/components/ui/button";

function Kpi({ label, value, cls, }: Readonly<{ label: string; value: number; cls?: string; }>) {
    return (
        <div className="rounded-lg border px-4 py-3 text-center">
            <p className={cn("text-2xl font-bold", cls)}>{value}</p>
            <p className="text-[11px] text-muted-foreground">{label}</p>
        </div>
    );
}

export default function RunsTable({
    data,
    onViewDetails,
    statsValue,
    dateFilter,
    setDateFilter,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    totalPages,
    isLoading,
}: Readonly<{
    data: IntegrationRun[];
    onViewDetails: (r: IntegrationRun) => void;
    statsValue: any;
    dateFilter: string;
    setDateFilter: (v: string) => void;
    statusFilter: string;
    setStatusFilter: (v: string) => void;
    page: number;
    setPage: (v: number) => void;
    totalPages: number;
    isLoading: boolean;
}>) {

    const dates = [...new Set(data?.map((d) => d.runDate))];
    const totals = {
        runs: statsValue?.total_run,
        success: statsValue?.total_success,
        partial: statsValue?.total_partial,
        failed: statsValue?.total_failed,
    };

    return (
        <div className="space-y-4">
            {/* KPIs */}
            <div className="grid grid-cols-4 gap-3">
                <Kpi label="Total Runs" value={totals.runs} />
                <Kpi label="Success" value={totals.success} cls="text-emerald-700" />
                <Kpi label="Partial" value={totals.partial} cls="text-amber-600" />
                <Kpi label="Failed" value={totals.failed} cls="text-red-600" />
            </div>

            {/* Filters */}
            <div className="flex gap-3">
                <select
                    className="border rounded h-8 px-2 text-sm"
                    value={dateFilter}
                    onChange={(e) => {
                        setDateFilter(e.target.value);
                        setPage(1);
                    }}
                >
                    <option value="all">All Dates</option>
                    {dates.map((d) => (
                        <option key={d}>{d}</option>
                    ))}
                </select>

                <select
                    className="border rounded h-8 px-2 text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">{filterStatus?.all}</option>
                    <option value="SUCCESS">{filterStatus?.SUCCESS}</option>
                    <option value="PARTIAL">{filterStatus?.PARTIAL}</option>
                    <option value="FAILED">{filterStatus?.FAILED}</option>
                </select>
            </div>

            {isLoading ? (<div className="flex items-center justify-center py-16">
                <LoaderCircle className="h-8 w-8 animate-spin text-blue-500" />
            </div>) :
                <>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{runTable?.headers?.runDate}</TableHead>
                                <TableHead>{runTable?.headers?.integration}</TableHead>
                                <TableHead>{runTable?.headers?.source}</TableHead>
                                <TableHead className="text-center">{runTable?.headers?.received}</TableHead>
                                <TableHead className="text-center">{runTable?.headers?.successful}</TableHead>
                                <TableHead className="text-center">{runTable?.headers?.failed}</TableHead>
                                <TableHead>{runTable?.headers?.status}</TableHead>
                                <TableHead>{runTable?.headers?.lastRun}</TableHead>
                                <TableHead />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data?.map((run) => (
                                <TableRow key={run.runId}>
                                    <TableCell>{run.runDate}</TableCell>
                                    <TableCell>
                                        <Activity className="inline h-3 w-3 mr-1" />
                                        {run.integrationName}
                                    </TableCell>
                                    <TableCell>{run.source}</TableCell>
                                    <TableCell className="text-center">
                                        {run.recordsReceived}
                                    </TableCell>
                                    <TableCell className="text-center text-emerald-700">
                                        {run.recordsSuccessful}
                                    </TableCell>
                                    <TableCell className="text-center text-red-600">
                                        {run.recordsFailed}
                                    </TableCell>
                                    <TableCell>
                                        <RunStatusBadge status={run.status} />
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground">
                                        <Clock className="inline h-3 w-3 mr-1" />
                                        {formatTs(run.lastRunTimestamp)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onViewDetails(run)}
                                        >
                                            {runTable?.viewButtonLabel} <ExternalLink className="h-3 w-3 ml-1" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="flex justify-between items-center pt-3">
                        <p className="text-xs text-muted-foreground">
                            Page {page} of {totalPages || 1}
                        </p>

                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                {pagination?.prevButtonLabel}
                            </Button>

                            <Button
                                size="sm"
                                variant="outline"
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                {pagination?.nextButtonLabel}
                            </Button>
                        </div>
                    </div>
                </>}
        </div>
    );
}