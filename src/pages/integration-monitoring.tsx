import { useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ChevronLeft,
  ExternalLink,
  Clock,
  Database,
  Activity,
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

function mapApiRunToUi(run: IntegrationRunApi, index: number): IntegrationRun {

  let status: RunStatus;
  if (run.failed === 0) {
    status = "SUCCESS";
  } else if (run.successful > 0) {
    status = "PARTIAL";
  } else {
    status = "FAILED";
  }

  return {
    runId: `RUN-${run.run_date}-${index + 1}`,
    runDate: run.run_date,
    integrationName: run.integration_name,
    source: run.source_system,
    recordsReceived: run.received,
    recordsSuccessful: run.successful,
    recordsFailed: run.failed,
    status,
    lastRunTimestamp: run.last_run_timestamp,
    failedRecords: run.failed_records.map((r) => ({
      recordId: r.matnr,
      dataObject: r.source_file,
      errorMessage: r.failure_reason,
      failureTimestamp: run.last_run_timestamp,
    })),
  };
}

/* ───────────────── STATUS BADGE (FIXED) ───────────────── */

function RunStatusBadge({ status }: Readonly<{ status: RunStatus }>) {
  const cfg = {
    SUCCESS: {
      label: "Success",
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
      Icon: CheckCircle2,
    },
    PARTIAL: {
      label: "Partial",
      cls: "bg-amber-50 text-amber-700 border-amber-200",
      Icon: AlertTriangle,
    },
    FAILED: {
      label: "Failed",
      cls: "bg-red-50 text-red-700 border-red-200",
      Icon: XCircle,
    },
  }[status];

  const { Icon, label, cls } = cfg;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        "px-3 py-1",
        "rounded-full",
        "text-xs font-medium leading-none",
        "border whitespace-nowrap",
        cls
      )}
      style={{ alignSelf: "flex-start" }}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {label}
    </span>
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

  let progressColorClass = "bg-red-500";
  if (successRate === 100) {
    progressColorClass = "bg-emerald-500";
  } else if (successRate >= 80) {
    progressColorClass = "bg-amber-500";
  }

  return (
    <div className="space-y-5">
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ChevronLeft className="h-4 w-4 mr-1" />
        Integration Monitoring
      </Button>

      <div className="rounded-lg border bg-card p-5 space-y-4">
        {/* ✅ HEADER FIXED */}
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
            <span>Success Rate</span>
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
            Failed Records ({run.failedRecords.length})
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>MATNR</TableHead>
                <TableHead>Source File</TableHead>
                <TableHead>Error Message</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {run.failedRecords.map((r) => (
                <TableRow key={r.recordId}>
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

/* ───────────────── SMALL COMPONENTS ───────────────── */

function Meta({ label, value }: Readonly<{ label: string; value: string }>) {
  return (
    <div>
      <p className="text-[11px] uppercase text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function Count({
  label,
  value,
  success,
  error,
}: Readonly<{
  label: string;
  value: number;
  success?: boolean;
  error?: boolean;
}>) {
  return (
    <div
      className={cn(
        "rounded-lg border px-4 py-3 text-center",
        success && "bg-emerald-50",
        error && value > 0 && "bg-red-50"
      )}
    >
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

/* ───────────────── MAIN LIST VIEW ───────────────── */

function RunsTable({
  data,
  onViewDetails,
}: Readonly<{
  data: IntegrationRun[];
  onViewDetails: (r: IntegrationRun) => void;
}>) {
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const dates = [...new Set(data?.map((d) => d.runDate))];

  const filtered = data?.filter(
    (r) =>
      (dateFilter === "all" || r.runDate === dateFilter) &&
      (statusFilter === "all" || r.status === statusFilter)
  );

  const totals = {
    runs: filtered?.length,
    success: filtered?.filter((r) => r.status === "SUCCESS").length,
    partial: filtered?.filter((r) => r.status === "PARTIAL").length,
    failed: filtered?.filter((r) => r.status === "FAILED").length,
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
          onChange={(e) => setDateFilter(e.target.value)}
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
          <option value="all">All Status</option>
          <option value="SUCCESS">Success</option>
          <option value="PARTIAL">Partial</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      {/* Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Run Date</TableHead>
            <TableHead>Integration</TableHead>
            <TableHead>Source</TableHead>
            <TableHead className="text-center">Received</TableHead>
            <TableHead className="text-center">Successful</TableHead>
            <TableHead className="text-center">Failed</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Run</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {filtered?.map((run) => (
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
                  View <ExternalLink className="h-3 w-3 ml-1" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Kpi({
  label,
  value,
  cls,
}: Readonly<{
  label: string;
  value: number;
  cls?: string;
}>) {
  return (
    <div className="rounded-lg border px-4 py-3 text-center">
      <p className={cn("text-2xl font-bold", cls)}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

/* ───────────────── MAIN EXPORT ───────────────── */

export function IntegrationMonitoringContent() {
  const { allEntries } = useIntegrationMonitoring();
  const [selectedRun, setSelectedRun] = useState<IntegrationRun | null>(null);

  const runs = allEntries?.map(mapApiRunToUi);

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