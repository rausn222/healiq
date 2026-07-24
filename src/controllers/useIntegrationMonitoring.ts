import { useQuery } from "@tanstack/react-query";

interface MonitoringParams {
  date?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export const useIntegrationMonitoring = (params: MonitoringParams) => {
  const queryParams = new URLSearchParams();

  if (params.date && params.date !== "all") {
    queryParams.append("run_date", params.date);
  }

  if (params.status && params.status !== "all") {
    queryParams.append("run_status", params.status);
  }

  if (params.page) {
    queryParams.append("page", String(params.page));
  }

  if (params.pageSize) {
    queryParams.append("limit", String(params.pageSize));
  }

  const queryString = queryParams.toString();

  const { data: allEntries = [], isLoading } = useQuery<any>({
    queryKey: [`api/v1/monitoring?${queryString}`],
  });

  return {
    allEntries,
    isLoading,
  };
};
