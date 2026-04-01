import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import type { NetworkEntry, InsertNetworkEntry } from "@shared/schema";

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
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [cbuId, setCbuId] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [bgFilter, setBgFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const { data, isLoading } = useQuery<CbuListingResponse>({
    queryKey: ["/api/v1/cbu-listings", page, pageSize],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/cbu-listings?page=${page + 1}&page_size=${pageSize}`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return {
        ...json,
        data: json.data.map((item: any) => ({
          ...item,
          cbuCode: item.cbu_code,
          assignedPerson: item.assigned_person,
          bg: item.business_group,
          cbuCreatedDate: item.cbu_created_date,
          id: item.cbu_id,
          materialDescription: item.material_description,
          typeOfNetwork: item.network_type_code,
          networkStatus: item.status,
        }))
      }
    },
  });

  const entries = data?.data ?? [];

  const { data: statsData, isLoading: statsLoading } = useQuery<StatsResponse>({
    queryKey: [`${API_BASE}/api/v1/dashboard/stats`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/dashboard/stats`);
      return await res.json();
    }
  });

  const { data: summaryData, isLoading: summaryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/dashboard/summary`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/dashboard/summary`);
      return await res.json();
    }
  });


  const { data: cbuIdData, isLoading: isCbuIdDataLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/cbu-listings/${cbuId}`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/cbu-listings/${cbuId}`);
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

  const filteredEntries = entries.filter(entry => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery ||
      (entry.cbuCode?.toLowerCase().includes(q)) ||
      (entry.materialDescription?.toLowerCase().includes(q)) ||
      (entry.brand?.toLowerCase().includes(q));
    const matchesStatus = statusFilter === "all" || entry.networkStatus === statusFilter;
    const matchesBg = bgFilter === "all" || entry.bg === bgFilter;
    return matchesSearch && matchesStatus && matchesBg;
  });

  const stats = {
    total: statsData?.data.total_entries ?? 0,
    active: statsData?.data.by_status.find(e => e.status === "Active")?.count ?? 0,
    draft: statsData?.data.by_status.find(e => e.status === "Draft")?.count ?? 0,
    productionStarted: statsData?.data.by_status.find(e => e.status === "Production Started")?.count ?? 0,
  };

  const loadingData = statsLoading || summaryLoading || isLoading;

  const summary = {
    summaryData: summaryData?.data
  }

  return {
    page,
    setPage,
    entries,
    filteredEntries,
    loadingData,
    stats,
    summary,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    bgFilter,
    setBgFilter,
    showFilters,
    setShowFilters,
    updateEntry: (id: string, data: InsertNetworkEntry) => updateMutation.mutate({ id, data }),
    isUpdating: updateMutation.isPending,
    getEntryById: (id: string) => entries.find(e => e.id === id) || null,
    cbuId,
    setCbuId,
    cbuIdData,
    isCbuIdDataLoading,
  };
}
