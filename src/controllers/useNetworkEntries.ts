import { useQuery, useMutation, keepPreviousData } from "@tanstack/react-query";
import { queryClient, apiRequest, API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { NetworkEntry, InsertNetworkEntry } from "@shared/schema";
import { useLocation } from "wouter";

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

interface statusInterface {
  status: string;
  count: number;
};

export interface StatsResponse {
  success: boolean;
  data: {
    total_entries: number,
    by_status: statusInterface[];
  };
  error: any;
}

export function useNetworkEntries() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [cbuId, setCbuId] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bgFilter, setBgFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  const [monthFilter, setMonthFilter] = useState<string>("all");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const buildQueryParams = () => {
    const params = new URLSearchParams();

    params.append("page", String(page + 1));
    params.append("page_size", String(pageSize));

    if (statusFilter !== "all") {
      params.append("status", statusFilter);
    }

    if (bgFilter !== "all") {
      params.append("business_group", bgFilter);
    }

    if (assigneeFilter !== "all") {
      params.append("assigned_person", assigneeFilter);
    }

    if (monthFilter !== "all") {
      params.append("month", monthFilter);
    }

    if (yearFilter !== "all") {
      params.append("year", yearFilter);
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
      statusFilter,
      bgFilter,
      assigneeFilter,
      monthFilter,
      yearFilter,
      searchQuery,
    ],
    queryFn: async () => {
      const queryParams = buildQueryParams();

      const res = await fetch(
        `${API_BASE}/api/v1/cbu-listings?${queryParams}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("id_token")}`,
          },
        }
      );

      if (res.status === 401) {
        localStorage.removeItem("id_token");
        navigate("/", { replace: true });
        throw new Error("Unauthorized");
      }

      const json = await res.json();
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
          typeOfNetworkName: item.network_type_name,
          networkStatus: item.status,
        })),
      };
    },
    placeholderData: keepPreviousData
  });

  const entries = data?.data ?? [];

  const { data: statsData, isLoading: statsLoading, error } =
    useQuery<StatsResponse>({
      queryKey: ["api", "v1", "dashboard", "stats"],
    });

  const { data: summaryData, isLoading: summaryLoading } =
    useQuery<any>({
      queryKey: ["api", "v1", "dashboard", "summary"],
    });

  const { data: userData, isLoading: userDataLoading } =
    useQuery<any>({
      queryKey: ["api", "v1", "auth", "me"],
    });

  const { data: bgData, isLoading: bgDataLoading } =
    useQuery<any>({
      queryKey: ["api", "v1", "master-data", "business-groups", "all"],
    });

  const { data: userStatsData, isLoading: userStatsLoading } = useQuery<any>({
    queryKey: ["api", "v1", "dashboard", "stats", "user", userData?.data?.email],
    queryFn: async () => {
      const email = userData?.data?.email;
      if (!email) return null;

      const res = await fetch(
        `${API_BASE}/api/v1/dashboard/stats/user/${encodeURIComponent(email)}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("id_token")}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to fetch user stats");
      }

      return res.json();
    },
    enabled: !!userData?.data?.email,
  });

  const { data: cbuIdData, isLoading: isCbuIdDataLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/cbu-listings/${cbuId}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return {
        ...json,
      }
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

  const loadingData = searchQuery === "" ? statsLoading || summaryLoading || isLoading : false;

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
    showFilters,
    setShowFilters,
    updateEntry: (id: string, data: InsertNetworkEntry) => updateMutation.mutate({ id, data }),
    isUpdating: updateMutation.isPending,
    getEntryById: (id: string) => entries.find(e => e.id === id) || null,
    cbuId,
    setCbuId,
    cbuIdData,
    isCbuIdDataLoading,
    dashboardMeta: data?.meta,
    userData,
    bgData,
    userStatsData,
    userStatsLoading,
  };
}
