import { useState } from "react";
import { Monitor,} from "lucide-react";
import { useIntegrationMonitoring } from "@/controllers/useIntegrationMonitoring";
import { IntegrationRun } from "@shared/types/integration-monitoring";
import { mapApiRunToUi } from "@/helpers/integration-monitoring/integration-monitoring-helper";
import { defaultPageSize } from "@/lib/constants";
import { pageTitle } from "@/constants/integration-monitoring";
import RunDetailView from "./RunDetailView";
import RunsTable from "./RunsTable";

export function IntegrationMonitoringContent() {
  const [selectedRun, setSelectedRun] = useState<IntegrationRun | null>(null);
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = defaultPageSize;

  const { allEntries, isLoading } = useIntegrationMonitoring({
    date: dateFilter,
    status: statusFilter,
    page,
    pageSize,
  });

  const runs = allEntries?.data?.map(mapApiRunToUi);
  const statsValue = allEntries?.meta;

  return (
    <div className="rounded-lg border bg-card p-5 space-y-5">
      <div className="flex items-center gap-3">
        <Monitor className="h-4 w-4 text-blue-600" />
        <h2 className="text-base font-semibold">{pageTitle}</h2>
      </div>

      {selectedRun ? (
        <RunDetailView run={selectedRun} onBack={() => setSelectedRun(null)} />
      ) : (
        <RunsTable
          data={runs}
          onViewDetails={setSelectedRun}
          statsValue={statsValue}
          dateFilter={dateFilter}
          setDateFilter={setDateFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          page={page}
          setPage={setPage}
          totalPages={allEntries?.meta?.total_pages}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}