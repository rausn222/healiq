import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ExternalLink,
  Clock,
  Database,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useIntegrationMonitoring } from "@/controllers/useIntegrationMonitoring";

/* ───────────────── TYPES ───────────────── */

type RunStatus = "SUCCESS" | "PARTIAL" | "FAILED";

/** Backend API shape */
interface IntegrationRunApi {
  run_date: string;
  integration_name: string;
  source_system: string;
  received: number;
  successful: number;
  failed: number;
  run_status: RunStatus;
  last_run_timestamp: string;
  failed_records: FailedRecordApi[];
  success_records: SuccessRecordApi[];
}

interface FailedRecordApi {
  matnr: string;
  status: "failed";
  failure_reason: string;
  source_file: string;
}

interface SuccessRecordApi {
  matnr: string;
  status: "loaded";
  failure_reason: null;
  source_file: string;
}

/** UI-friendly model */
interface IntegrationRun {
  runId: string;
  integrationName: string;
  source: string;
  runDate: string;
  lastRunTimestamp: string;
  recordsReceived: number;
  recordsSuccessful: number;
  recordsFailed: number;
  status: RunStatus;
  failedRecords: FailedRecord[];
}

interface FailedRecord {
  recordId: string;
  dataObject: string;
  errorMessage: string;
  failureTimestamp: string;
}

/* ───────────────── HELPERS ───────────────── */

function formatTs(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/* ───────────────── ADAPTER ───────────────── */

function mapApiRunToUi(
  run: IntegrationRunApi,
  index: number
): IntegrationRun {
  return {
    runId: `RUN-${run.run_date}-${index + 1}`,
    runDate: run.run_date,
    integrationName: run.integration_name,
    source: run.source_system,
    recordsReceived: run.received,
    recordsSuccessful: run.successful,
    recordsFailed: run.failed,
    status: run.run_status,
    lastRunTimestamp: run.last_run_timestamp,
    failedRecords: run.failed_records.map((rec) => ({
      recordId: rec.matnr,
      dataObject: rec.source_file,
      errorMessage: rec.failure_reason,
      failureTimestamp: run.last_run_timestamp,
    })),
  };
}

/* ───────────────── UI COMPONENTS ───────────────── */

function RunStatusBadge({ status }: Readonly<{ status: RunStatus }>) {
  const cfg = {
    SUCCESS: {
      icon: CheckCircle2,
      label: "Success",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    PARTIAL: {
      icon: AlertTriangle,
      label: "Partial",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    FAILED: {
      icon: XCircle,
      label: "Failed",
      className: "bg-red-50 text-red-700 border-red-200",
    },
  }[status];

  const Icon = cfg.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border",
        cfg.className
      )}
    >
      <Icon className="h-3 w-3" />
      {cfg.label}
    </span>
  );
}

function ErrorBadge({ code }: Readonly<{ code: string }>) {
  return (
    <code className="px-1.5 py-0.5 rounded bg-red-50 text-red-700 text-xs font-mono border border-red-200">
      {code}
    </code>
  );
}

/* ───────────────── DETAIL VIEW ───────────────── */

function RunDetailView({
  run,
  onBack,
}: Readonly<{
  run: IntegrationRun;
  onBack: () => void;
}>) {
  const successRate = Math.round(
    (run.recordsSuccessful / run.recordsReceived) * 100
  );

  return (
    <div className="space-y-5">
      <Button
        variant="ghost"
        size="sm"
        onClick={onBack}
        className="gap-1 text-muted-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Integration Monitoring
      </Button>

      <div className="rounded-lg border bg-card p-5 space-y-4">
        <div className="flex justify-between">
          <div>
            <h2 className="text-lg font-semibold">{run.integrationName}</h2>
            <p className="text-xs text-muted-foreground">{run.runId}</p>
          </div>
          <RunStatusBadge status={run.status} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>Total: {run.recordsReceived}</div>
          <div>Success: {run.recordsSuccessful}</div>
          <div>Failed: {run.recordsFailed}</div>
        </div>

        <div className="h-2 bg-muted rounded">
          <div
            className={cn(
              "h-2 rounded",
              successRate === 100
                ? "bg-emerald-500"
                : successRate >= 80
                ? "bg-amber-500"
                : "bg-red-500"
            )}
            style={{ width: `${successRate}%` }}
          />
        </div>
      </div>

      {run.failedRecords.length > 0 && (
        <div className="rounded-lg border overflow-hidden">
          <div className="px-4 py-2 bg-red-50 font-medium text-red-700">
            Failed Records
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Record</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Error</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {run.failedRecords.map((rec) => (
                <TableRow key={rec.recordId}>
                  <TableCell className="font-mono text-xs">
                    {rec.recordId}
                  </TableCell>
                  <TableCell className="text-xs">
                    {rec.dataObject}
                  </TableCell>
                  <TableCell className="text-xs text-red-600">
                    {rec.errorMessage}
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

/* ───────────────── TABLE VIEW ───────────────── */

function RunsTable({
  data,
  onViewDetails,
}: Readonly<{
  data: IntegrationRun[];
  onViewDetails: (r: IntegrationRun) => void;
}>) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Integration</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Timestamp</TableHead>
          <TableHead />
        </TableRow>
      </TableHeader>
      <TableBody>
        {data?.map((run) => (
          <TableRow key={run.runId}>
            <TableCell>{run.runDate}</TableCell>
            <TableCell>{run.integrationName}</TableCell>
            <TableCell>{run.source}</TableCell>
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
                View <ExternalLink className="h-3 w-3 ml-1" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ───────────────── MAIN EXPORT ───────────────── */

export function IntegrationMonitoringContent() {
  const { allEntries } = useIntegrationMonitoring();
  const [selectedRun, setSelectedRun] = useState<IntegrationRun | null>(null);

  const runs: IntegrationRun[] = allEntries?.map(mapApiRunToUi);

  return (
    <div className="rounded-lg border bg-card p-5 space-y-5">
      <div className="flex items-center gap-3">
        <Database className="h-4 w-4 text-blue-600" />
        <h2 className="text-base font-semibold">Integration Monitoring</h2>
      </div>

      {selectedRun ? (
        <RunDetailView run={selectedRun} onBack={() => setSelectedRun(null)} />
      ) : (
        <RunsTable data={runs} onViewDetails={setSelectedRun} />
      )}
    </div>
  );
}