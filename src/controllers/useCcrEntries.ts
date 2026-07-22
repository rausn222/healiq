import { useMemo, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  CcrGroup,
  CcrLineItem,
  CcrStats,
  ICcrListingsResponse,
  ICcrDetailResponse,
  ICcrDepotMappingResponse,
  ICcrExportRequest,
  ICcrSaveMappingRequest,
  ICcrSaveMappingResponse,
  TriggerState,
  TriggerColor,
} from "@shared/types/ccr";
import { CCR_ALL } from "@/constants/ccr";
import { API_BASE_CCR } from "@/lib/queryClient";
import { apiFetch } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

/* ── Trigger mapping helpers ───────────────────────────────────────── */

function mapTriggerState(trigger: string | null): TriggerState {
  if (!trigger) return "none";
  const t = trigger.toLowerCase();
  if (t === "first") return "first";
  if (t === "second") return "second";
  if (t === "third") return "third";
  if (t === "fourth") return "fourth";
  return "none";
}

function mapTriggerColor(state: TriggerState): TriggerColor {
  if (state === "first" || state === "second") return "amber";
  if (state === "third") return "red";
  if (state === "fourth") return "blinking-red";
  return "none";
}

function mapGroup(trigger: string | null, postingStatus: string | null): CcrGroup {
  if (trigger) return "action-required";
  if (postingStatus?.toLowerCase() === "completed") return "completed";
  return "upcoming";
}

/* ── useCcrEntries ─────────────────────────────────────────────────── */

const PAGE_SIZE = 10;

export const useCcrEntries = () => {
  const [activeGroup, setActiveGroup] = useState<CcrGroup>("action-required");
  const [changeTypeFilter, setChangeTypeFilter] = useState(CCR_ALL);
  const [triggerFilter, setTriggerFilter] = useState(CCR_ALL);
  const [customerTypeFilter, setCustomerTypeFilter] = useState(CCR_ALL);
  const [slaFilter, setSlaFilter] = useState(CCR_ALL);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<ICcrListingsResponse>({
    queryKey: ["api", "v1", "ccr-listings", page, PAGE_SIZE],
    queryFn: async () => {
      const res = await apiFetch(
        `${API_BASE_CCR}/api/v1/ccr-listings?page=${page}&size=${PAGE_SIZE}`
      );
      const json = await res?.json();
      return json;
    },
  });

  const allItems: CcrLineItem[] = useMemo(() => {
    return (data?.data ?? []).map((item) => {
      const triggerState = mapTriggerState(item.trigger);
      const triggerColor = mapTriggerColor(triggerState);
      const group = mapGroup(item.trigger, item.posting_status);
      return {
        id: item.cbu_code,
        cbu_id: item.cbu_id,
        cbu: item.cbu_code,
        predecessorCbu: "",
        basepack: "",
        basepakDescription: item.material_description,
        customerChain: "",
        customerCode: "",
        changeType: (item.network_type ?? "Artwork Change") as any,
        customerCoverage: "National" as const,
        customerBehavior: "Non-Listing" as const,
        triggerState,
        triggerColor,
        group,
        executionType: "Auto" as const,
        newCicRequired: false,
        contentUpdateRequired: false,
        rundownRequired: false,
        successorDoh: null,
        predecessorDoh: null,
        assignedCse: null,
        slaBreached: false,
        slaAgingDays: 0,
        createdAt: item.network_change_date ?? new Date().toISOString(),
        lastActionDate: null,
      };
    });
  }, [data]);

  const meta = data?.meta;

  const stats: CcrStats = useMemo(() => ({
    total: meta?.total ?? allItems.length,
    actionRequired: allItems.filter((i) => i.group === "action-required").length,
    upcoming: allItems.filter((i) => i.group === "upcoming").length,
    completed: allItems.filter((i) => i.group === "completed").length,
    slaBreached: allItems.filter((i) => i.slaBreached).length,
  }), [allItems, meta]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (item.group !== activeGroup) return false;
      if (changeTypeFilter !== CCR_ALL && item.changeType !== changeTypeFilter) return false;
      if (triggerFilter !== CCR_ALL && item.triggerState !== triggerFilter) return false;
      if (customerTypeFilter !== CCR_ALL && item.customerCoverage !== customerTypeFilter) return false;
      if (slaFilter === "Breached" && !item.slaBreached) return false;
      if (slaFilter === "On Track" && item.slaBreached) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.cbu.toLowerCase().includes(q) ||
          item.predecessorCbu.toLowerCase().includes(q) ||
          item.basepakDescription.toLowerCase().includes(q) ||
          item.customerChain.toLowerCase().includes(q) ||
          item.basepack.includes(q)
        );
      }
      return true;
    });
  }, [allItems, activeGroup, changeTypeFilter, triggerFilter, customerTypeFilter, slaFilter, searchQuery]);

  return {
    allItems,
    filteredItems,
    stats,
    isLoading,
    activeGroup,
    setActiveGroup,
    changeTypeFilter,
    setChangeTypeFilter,
    triggerFilter,
    setTriggerFilter,
    customerTypeFilter,
    setCustomerTypeFilter,
    slaFilter,
    setSlaFilter,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    totalPages: meta?.pages ?? 1,
  };
};

/* ── useCcrListings (lightweight, for master maintenance table) ────── */

export const useCcrListings = (page = 1, size = 50) => {
  return useQuery<ICcrListingsResponse>({
    queryKey: ["api", "v1", "ccr-listings", "list", page, size],
    queryFn: async () => {
      const res = await apiFetch(
        `${API_BASE_CCR}/api/v1/ccr-listings?page=${page}&size=${size}`
      );
      return res?.json();
    },
  });
};

/* ── useCcrDetail ──────────────────────────────────────────────────── */

export const useCcrDetail = (cbuCode: string | undefined) => {
  return useQuery<ICcrDetailResponse>({
    queryKey: ["api", "v1", "ccr-listings", cbuCode, "detail"],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE_CCR}/api/v1/ccr-listings/${cbuCode}`);
      const json = await res?.json();
      return json;
    },
    enabled: !!cbuCode && cbuCode.length > 0,
  });
};

/* ── useCcrDepotMapping ────────────────────────────────────────────── */

interface DepotMappingParams {
  customerChainCode: string;
  cbuCode: string;
  cbuId?: number | string;
}

export const useCcrDepotMapping = (params: DepotMappingParams | null) => {
  return useQuery<ICcrDepotMappingResponse>({
    queryKey: [
      "api", "v1", "ccr-listings", "depot-mapping",
      params?.cbuCode, params?.customerChainCode,
    ],
    queryFn: async () => {
      const { customerChainCode, cbuCode, cbuId } = params!;
      const qs = new URLSearchParams({
        customer_chain_code: customerChainCode,
        cbu_code: cbuCode,
      });
      if (cbuId != null) qs.set("cbu_id", String(cbuId));
      const res = await apiFetch(
        `${API_BASE_CCR}/api/v1/ccr-listings/depot-mapping?${qs}`
      );
      const json = await res?.json();
      return json;
    },
    enabled:
      !!params?.customerChainCode &&
      !!params?.cbuCode,
  });
};

/* ── useExportDepotMapping ─────────────────────────────────────────── */

export const useExportDepotMapping = () => {
  const { toast } = useToast();

  return useMutation<void, Error, ICcrExportRequest>({
    mutationFn: async (body) => {
      const res = await apiFetch(
        `${API_BASE_CCR}/api/v1/ccr-listings/depot-mapping/export`,
        { method: "POST", body: JSON.stringify(body) }
      );
      if (!res?.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = body.filename ?? "depot-mapping.xlsx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },
    onError: () => {
      toast({ title: "Export failed", variant: "destructive" });
    },
  });
};

/* ── useSaveCcrMapping ─────────────────────────────────────────────── */

export const useSaveCcrMapping = () => {
  const { toast } = useToast();

  return useMutation<ICcrSaveMappingResponse, Error, ICcrSaveMappingRequest>({
    mutationFn: async (body) => {
      const res = await apiFetch(
        `${API_BASE_CCR}/api/v1/ccr-listings/mapping`,
        { method: "POST", body: JSON.stringify(body) }
      );
      const json = await res?.json();
      if (!json?.success) throw new Error("Failed to save mapping");
      return json;
    },
    onSuccess: (data) => {
      toast({
        title: "Mapping saved",
        description: data.data.message,
        className: "bg-emerald-400 text-white border-emerald-500",
      });
    },
    onError: () => {
      toast({ title: "Failed to save mapping", variant: "destructive" });
    },
  });
};
