import { useQuery } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";

export interface ChannelMaster {
  id: string;
  code: string;
  name: string | null;
  type: string;
  parentCode: string | null;
  isActive: boolean;
  createdAt: string | null;
}

export interface CluserRegion {
  is_active: boolean;
  region_code: string;
  region_id: number;
  region_name: string;
}

export interface ClusterStates {
  cluster_state_id: number;
  is_active: boolean;
  state_code: string;
  state_name: string;
}

export interface ClusterMaster {
  cluster_id: string;
  cluster_name: string;
  region: CluserRegion;
  depot_count: number | null;
  states: ClusterStates[];
  is_active: boolean;
  createdAt: string | null;
  region_id: number | null;
  depots: DepotMaster[];
}

export interface DepotMaster {
  depot_id: string;
  depot_code: string;
  depot_name: string | null;
  cluster_id: string | null;
  is_active: boolean;
  createdAt: string | null;
  state_code: string | null;
}

export interface NetworkChangeTypeMaster {
  network_type_id: string;
  network_type_code: string;
  network_type_name: string;
  category: string | null;
  is_active: boolean;
  createdAt: string | null;
}

export interface AuditLog {
  id: number;
  entity: string;
  entity_id: number;
  name: string;
  action: string;
  old_status: string;
  new_status: string;
  changed_by: string;
  attachment_link: string | null;
  created_at: string;
}

export type GeographyDepotMap = Record<string, string[]>;

export type ChannelDefType = "Core" | "Traditional" | "Modern Trade";

export interface ChannelDef {
  code: string;
  type: ChannelDefType;
  parent?: string;
}

export function useReferenceData() {

  // -----------------------
  // CHANNELS
  // -----------------------
  const { data: channelsQuery, isLoading: channelsQueryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/master-data/channels`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/channels`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return (json.data).map((c: any) => ({
        parentCode: c.parent_code,
        isActive: c.is_active,
        createdAt: c.created_at,
        code: c.channel_code,
        id: c.channel_id,
        name: c.channel_name,
        type: c.channel_type,
      }));
    },
    staleTime: Infinity,
  });

  // -----------------------
  // CLUSTERS
  // -----------------------

  const { data: clustersQuery, isLoading: clustersQueryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/master-data/clusters`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/clusters`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return json.data;
    },
    staleTime: Infinity,
  });

  // -----------------------
  // DEPOTS
  // -----------------------

  const { data: depotsQuery, isLoading: depotsQueryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/master-data/depots`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/depots`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return json.data;
    },
    staleTime: Infinity,
  });

  // -----------------------
  // NETWORK TYPES
  // -----------------------

  const { data: networkChangeTypesQuery, isLoading: networkChangeTypesQueryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/master-data/network-types`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/network-types`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return json.data;
    },
    staleTime: Infinity,
  });

  // -----------------------
  // AUDIT LOGS
  // -----------------------

  const { data: auditLogsQuery, isLoading: auditLogsQueryLoading } = useQuery<AuditLog[]>({
    queryKey: [`${API_BASE}/api/v1/master-data/audit-logs`],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/v1/master-data/audit-logs?limit=100&offset=0`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        },
      });
      const json = await res.json();
      return json.data || [];
    },
    staleTime: Infinity,
  });

  // -----------------------
  // DATA
  // -----------------------
  const channels = channelsQuery ?? [];
  const clusters = clustersQuery ?? [];
  const depots = depotsQuery ?? [];
  const networkChangeTypes = networkChangeTypesQuery ?? [];
  const auditLogs = auditLogsQuery ?? [];

  // -----------------------
  // DERIVED: geographyDepotMap
  // -----------------------
  const geographyDepotMap: GeographyDepotMap = depots.reduce((acc: any, depot: any) => {
    if (!depot.cluster_id) return acc;

    if (!acc[depot.cluster_id]) {
      acc[depot.cluster_id] = [];
    }

    acc[depot.cluster_id].push(depot.depot_id);
    return acc;
  }, {});

  // -----------------------
  // DERIVED CHANNEL STRUCTURES
  // -----------------------
  const topChannels: ChannelDef[] = channels
    .filter((c: any) => c.isActive && !c.parentCode && c.code !== "MT")
    .map((c: any) => ({
      code: c.code,
      type: c.type as "Core" | "Traditional" | "Modern Trade",
    }));

  const mtSubChannels: ChannelDef[] = channels
    .filter((c: any) => c.isActive && c.parentCode === "MT")
    .map((c: any) => ({
      code: c.code,
      type: c.type as "Core" | "Traditional" | "Modern Trade",
      parent: c.parentCode || undefined,
    }));

  const leafChannels: ChannelDef[] = [...topChannels, ...mtSubChannels];

  // -----------------------
  // LOADING STATE
  // -----------------------
  const isLoading =
    channelsQueryLoading ||
    clustersQueryLoading ||
    depotsQueryLoading ||
    networkChangeTypesQueryLoading ||
    auditLogsQueryLoading;

  return {
    channels,
    clusters,
    depots,
    networkChangeTypes,
    auditLogs,
    geographyDepotMap,
    topChannels,
    mtSubChannels,
    leafChannels,
    isLoading,
  };
}

