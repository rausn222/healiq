/* ───────────────── DETAIL VIEW ───────────────── */

import { IntegrationRun } from "@shared/types/integration-monitoring";
import { ChevronLeft } from "lucide-react";
import { formatTs } from "@/helpers/integration-monitoring/integration-monitoring-helper";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import RunStatusBadge from "./RunStatusBadge";
import Meta from "./Meta";
import Count from "./Count";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { pageTitle, viewDetails } from "@/constants/integration-monitoring";

export default function RunDetailView({
  run,
  onBack,
}: Readonly<{
  run: IntegrationRun;
  onBack: () => void;
}>) {
  const successRate = Math.round(
    (run.recordsSuccessful / run.recordsReceived) * 100
  );

  let progressColorClass = "bg-red-500";
  if (successRate === 100) {
    progressColorClass = "bg-emerald-500";
  } else if (successRate >= 80) {
    progressColorClass = "bg-amber-500";
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ChevronLeft className="h-4 w-4 mr-1" />{pageTitle}
      </Button>

      <div className="rounded-lg border bg-card p-5 space-y-4">
        <div className="flex justify-between items-start gap-6">
          <div>
            <h2 className="text-lg font-semibold leading-snug">
              {run.integrationName}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{run.runId}</p>
          </div>

          <div className="flex-shrink-0">
            <RunStatusBadge status={run.status} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 text-sm">
          <Meta label="Source System" value={run.source} />
          <Meta label="Run Date" value={run.runDate} />
          <Meta label="Start Time" value={run.start_time} />
          <Meta label="End Time" value={run.end_time} />
          <Meta label="Lifecycle Stage" value={run.lifecycle_status} />
          <Meta
            label="Last Run Timestamp"
            value={formatTs(run.lastRunTimestamp)}
          />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t">
          <Count label="Total" value={run.recordsReceived} />
          <Count label="Successful" value={run.recordsSuccessful} success />
          <Count label="Failed" value={run.recordsFailed} error />
        </div>

        <div>
          <div className="flex justify-between text-xs mb-1">
            <span>{viewDetails?.successRateTitle}</span>
            <span>{successRate}%</span>
          </div>
          <div className="h-2 bg-muted rounded">
            <div
              className={cn("h-2 rounded", progressColorClass)}
              style={{ width: `${successRate}%` }}
            />
          </div>
        </div>
      </div>

      {run.failedRecords.length > 0 && (
        <div className="rounded-lg border overflow-hidden">
          <div className="px-4 py-3 bg-red-50 text-sm font-semibold text-red-700">
            {viewDetails?.failedRecordsTitle} ({run.failedRecords.length})
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{viewDetails?.failedRecordsTableHeaders?.matnr}</TableHead>
                <TableHead>{viewDetails?.failedRecordsTableHeaders?.sourcefile}</TableHead>
                <TableHead>{viewDetails?.failedRecordsTableHeaders?.errorMessage}</TableHead>
                <TableHead>{viewDetails?.failedRecordsTableHeaders?.timestamp}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {run.failedRecords.map((r, index) => (
                <TableRow key={`${r.recordId}-${index}`}>
                  <TableCell className="font-mono text-xs">
                    {r.recordId}
                  </TableCell>
                  <TableCell className="text-xs">
                    {r.dataObject}
                  </TableCell>
                  <TableCell className="text-xs text-red-600">
                    {r.errorMessage}
                  </TableCell>
                  <TableCell className="text-xs">
                    {formatTs(r.failureTimestamp)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}