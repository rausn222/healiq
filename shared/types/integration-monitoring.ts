/* ───────────────── TYPES ───────────────── */

import { RunStatus } from "@/constants/integration-monitoring";

export interface IntegrationRunApi {
  run_date: string;
  integration_name: string;
  source_system: string;
  received: number;
  successful: number;
  failed: number;
  run_status: RunStatus;
  lifecycle_status: string;
  end_time: string;
  start_time: string;
  last_run_timestamp: string;
  failed_records: FailedRecordApi[];
  success_records: SuccessRecordApi[];
}

export interface FailedRecordApi {
  matnr: string;
  status: "failed";
  failure_reason: string;
  error_message?:string;
  source_file: string;
}

export interface SuccessRecordApi {
  matnr: string;
  status: "loaded";
  failure_reason: null;
  source_file: string;
}

export interface IntegrationRun {
  runId: string;
  integrationName: string;
  source: string;
  runDate: string;
  lastRunTimestamp: string;
  recordsReceived: number;
  recordsSuccessful: number;
  recordsFailed: number;
  status: RunStatus;
  lifecycle_status: string;
  end_time: string;
  start_time: string;
  failedRecords: FailedRecord[];
}

export interface FailedRecord {
  recordId: string;
  dataObject: string;
  errorMessage: string;
  failureTimestamp: string;
}

export type FilterStatus = {
  all: string;
  SUCCESS: string;
  PARTIAL: string;
  FAILED: string;
};
