import { useQuery, useMutation, keepPreviousData } from "@tanstack/react-query";
import { queryClient, apiRequest, API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { NetworkEntry, InsertNetworkEntry } from "@shared/schema";
import { apiFetch } from "@/services/api";

// Normalize status values from API to match schema
export const normalizeStatus = (status: string): string => {
  if (status === "Network transition complete") {
    return "Network Transition Complete";
  }
  return status;
};

export interface CbuListingResponse {
  success: boolean;
  data: NetworkEntry[];
  meta: {
    total: number;
    page: number;
    size: number;
    pages: number;
  };
  error: any;
};

interface StatusCount {
  status: string;
  count: number;
};

export interface StatsResponse {
  success: boolean;
  data: {
    total_entries: number,
    by_status: StatusCount[];
  };
  error: any;
}

export function useNetworkEntries() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [cbuId, setCbuId] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [bgFilter, setBgFilter] = useState<string[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState<string[]>([]);
  const [monthFilter, setMonthFilter] = useState<string[]>([]);
  const [yearFilter, setYearFilter] = useState<string[]>([]);
  const [networkTypeFilter, setNetworkTypeFilter] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const buildQueryParams = () => {
    const params = new URLSearchParams();

    params.append("page", String(page + 1));
    params.append("page_size", String(pageSize));

    if (statusFilter.length > 0) {
      params.append("status", statusFilter.join(", "));
    }

    if (bgFilter.length > 0) {
      params.append("business_group", bgFilter.join(", "));
    }

    if (assigneeFilter.length > 0) {
      params.append("assigned_person", assigneeFilter.join("& "));
    }

    if (monthFilter.length > 0) {
      params.append("month", monthFilter.join(", "));
    }

    if (yearFilter.length > 0) {
      params.append("year", yearFilter.join(", "));
    }

    if (networkTypeFilter.length > 0) {
      params.append("network_type", networkTypeFilter.join(", "));
    }

    if (searchQuery !== "") {
      params.append("search", searchQuery);
    }

    return params.toString();
  };

  const { data, isLoading } = useQuery<CbuListingResponse>({
    queryKey: [
      "cbu-listings",
      page,
      pageSize,
      JSON.stringify(statusFilter),
      JSON.stringify(bgFilter),
      JSON.stringify(assigneeFilter),
      JSON.stringify(monthFilter),
      JSON.stringify(yearFilter),
      JSON.stringify(networkTypeFilter),
      searchQuery,
    ],
    queryFn: async () => {
      const queryParams = buildQueryParams();

      const res = await apiFetch(`${API_BASE}/api/v1/cbu-listings?${queryParams}`);

      const json = await res?.json();
      return {
        ...json,
        data: json.data.map((item: any) => ({
          ...item,
          id: item.cbu_id,
          cbuCode: item.cbu_code,
          assignedPerson: item.assigned_person,
          bg: item.business_group,
          cbuCreatedDate: item.cbu_created_date,
          materialDescription: item.material_description,
          typeOfNetwork: item.network_type_code,
          networkStatus: normalizeStatus(item.status),
        })),
      };
    },
    placeholderData: keepPreviousData
  });

  const entries = data?.data ?? [];

  const { data: userData, isLoading: isAuthLoading } =
    useQuery<any>({
      queryKey: ["api", "v1", "auth", "me"],
    });

  const { data: statsData, isLoading: statsLoading } =
    useQuery<StatsResponse>({
      queryKey: ["api", "v1", "dashboard", "stats"],
    });

  const { data: summaryData, isLoading: summaryLoading } =
    useQuery<any>({
      queryKey: ["api", "v1", "dashboard", "summary"],
    });

  const { data: bgData } =
    useQuery<any>({
      queryKey: ["api", "v1", "master-data", "business-groups", "all"],
    });

  const { data: networkTypeData } = useQuery<any>({
    queryKey: ["api", "v1", "master-data", "network-types"],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/master-data/network-types`);
      const json = await res?.json();
      return { ...json };
    },
  });

  const { data: userStatsData, isLoading: userStatsLoading } = useQuery<any>({
    queryKey: ["api", "v1", "dashboard", "stats", "user", userData?.data?.email],
    queryFn: async () => {
      const email = userData?.data?.email;
      if (!email) return null;

      const res = await apiFetch(`${API_BASE}/api/v1/dashboard/stats/user/${encodeURIComponent(email)}`);

      if (!res?.ok) {
        throw new Error("Failed to fetch user stats");
      }

      return res.json();
    },
    enabled: !!userData?.data?.email,
  });

  const { data: cbuIdData, isLoading: isCbuIdDataLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/cbu-listings/${cbuId}`);
      const json = await res?.json();
      return {
        ...json,
      }
    },
    enabled: !!cbuId,
  });

  const { data: lifecycleData, isLoading: isLifecycleDataLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/cbu-listings/lifecycle/${cbuId}`],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/cbu-listings/lifecycle/${cbuId}`);
      const json = await res?.json();
      return { ...json };
    },
    enabled: !!cbuId,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: InsertNetworkEntry }) =>
      apiRequest("PATCH", `/api/v1/cbu-listings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/cbu-listings"] });
      toast({ title: "Entry updated successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const stats = {
    total: statsData?.data.total_entries ?? 0,
    active: statsData?.data.by_status.find(e => e.status === "Active")?.count ?? 0,
    draft: statsData?.data.by_status.find(e => e.status === "Draft")?.count ?? 0,
    productionStarted: statsData?.data.by_status.find(e => e.status === "Production Started")?.count ?? 0,
  };

  const hasAuthData = Boolean(
    userData?.data && (typeof userData.data !== "object" || Object.keys(userData.data).length > 0)
  );

  const loadingData = searchQuery === ""
    ? statsLoading || summaryLoading || isLoading || isAuthLoading || !hasAuthData
    : false;

  const summary = {
    summaryData: summaryData?.data
  }

  return {
    page,
    setPage,
    entries,
    loadingData,
    stats,
    summary,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    bgFilter,
    setBgFilter,
    assigneeFilter,
    setAssigneeFilter,
    monthFilter,
    setMonthFilter,
    yearFilter,
    setYearFilter,
    networkTypeFilter,
    setNetworkTypeFilter,
    showFilters,
    setShowFilters,
    updateEntry: (id: string, data: InsertNetworkEntry) => updateMutation.mutate({ id, data }),
    isUpdating: updateMutation.isPending,
    getEntryById: (id: string) => entries.find(e => e.id === id) ?? null,
    cbuId,
    setCbuId,
    cbuIdData,
    isCbuIdDataLoading,
    lifecycleData,
    isLifecycleDataLoading,
    dashboardMeta: data?.meta,
    userData,
    bgData,
    networkTypeData,
    userStatsData,
    userStatsLoading,
  };
}
