/* ───────────────── HELPERS ───────────────── */

import { IntegrationRun, IntegrationRunApi } from "@shared/types/integration-monitoring";
import { defaultStatus, RunStatus } from "@/constants/integration-monitoring";

export function formatTs(iso: string) {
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

export function mapApiRunToUi(run: IntegrationRunApi, index: number): IntegrationRun {

  let status: RunStatus;
  if (run.failed === 0) {
    status = defaultStatus?.success as RunStatus;
  } else if (run.successful > 0) {
    status = defaultStatus?.partial as RunStatus;
  } else {
    status = defaultStatus?.failed as RunStatus;
  }

  return {
    runId: `RUN-${run.run_date}-${index + 1}`,
    runDate: run.run_date,
    integrationName: run.integration_name,
    source: run.source_system,
    recordsReceived: run.received,
    recordsSuccessful: run.successful,
    recordsFailed: run.failed,
    lifecycle_status: run.lifecycle_status,
    start_time: run.start_time,
    end_time: run.end_time,
    status,
    lastRunTimestamp: run.last_run_timestamp,
    failedRecords: run.failed_records.map((r) => ({
      recordId: r.matnr,
      dataObject: r.source_file,
      errorMessage: r.failure_reason || r.error_message || '',
      failureTimestamp: run.last_run_timestamp,
    })),
  };
}
