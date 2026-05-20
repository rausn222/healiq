import { useQuery } from "@tanstack/react-query";
import { API_BASE } from "@/lib/queryClient";
import { createMasterQuery } from "@/lib/constants";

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

  // CHANNELS

  const { data: channelsQuery, isLoading: channelsQueryLoading } = useQuery<any>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/channels`, (data: any) =>
      data.map((c: any) => ({
        parentCode: c.parent_code,
        isActive: c.is_active,
        createdAt: c.created_at,
        code: c.channel_code,
        id: c.channel_id,
        name: c.channel_name,
        type: c.channel_type,
      }))
    )
  );

  // CLUSTERS

  const { data: clustersQuery, isLoading: clustersQueryLoading } = useQuery<any>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/clusters`, (data: any) => data)
  );

  // DEPOTS

  const { data: depotsQuery, isLoading: depotsQueryLoading } = useQuery<any>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/depots`, (data: any) => data)
  );

  // CLUSTERS (with list=all)

  const { data: clustersListAllQuery, isLoading: clustersListAllQueryLoading } = useQuery<any>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/clusters?list=all`, (data: any) => data || [])
  );

  // NETWORK TYPES

  const { data: networkChangeTypesQuery, isLoading: networkChangeTypesQueryLoading } = useQuery<any>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/network-types`, (data: any) => data)
  );

  // AUDIT LOGS

  const { data: auditLogsQuery, isLoading: auditLogsQueryLoading } = useQuery<AuditLog[]>(
    createMasterQuery(`${API_BASE}/api/v1/master-data/audit-logs?limit=100&offset=0`, (data: any) => data || [])
  );

  // DATA

  const channels = channelsQuery ?? [];
  const clusters = clustersQuery ?? [];
  const clustersListAll = clustersListAllQuery ?? [];
  const depots = depotsQuery ?? [];
  const networkChangeTypes = networkChangeTypesQuery ?? [];
  const auditLogs = auditLogsQuery ?? [];

  // DERIVED: geographyDepotMap

  const geographyDepotMap: GeographyDepotMap = depots.reduce((acc: any, depot: any) => {
    if (!depot.cluster_id) return acc;

    if (!acc[depot.cluster_id]) {
      acc[depot.cluster_id] = [];
    }

    acc[depot.cluster_id].push(depot.depot_id);
    return acc;
  }, {});

  // DERIVED CHANNEL STRUCTURES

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

  // LOADING STATE

  const isLoading =
    channelsQueryLoading ||
    clustersQueryLoading ||
    clustersListAllQueryLoading ||
    depotsQueryLoading ||
    networkChangeTypesQueryLoading ||
    auditLogsQueryLoading;

  return {
    channels,
    clusters,
    clustersListAll,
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

// HELPER FUNCTIONS FOR API MUTATIONS


// Creates a mutation function for adding a depot with 401 error handling

export function createAddDepotMutationFn() {
  return async (data: { depot_code: string; depot_name: string; cluster_id?: string | null; attachment: string }) => {
    const res = await fetch(`${API_BASE}/api/v1/master-data/depots`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("401");
      }
      throw new Error("Failed to add depot");
    }
    return res.json();
  };
}


// Creates a mutation function for adding a channel with 401 error handling

export function createAddChannelMutationFn() {
  return async (data: { channel_code: string; channel_name: string; parent_id?: string | null; attachment: string }) => {
    const res = await fetch(`${API_BASE}/api/v1/master-data/channels`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("401");
      }
      throw new Error("Failed to add channel");
    }
    return res.json();
  };
}

// Creates a mutation function for adding a change type with 401 error handling

export function createAddChangeTypeMutationFn() {
  return async (data: { network_type_code: string; network_type_name: string; category?: string; attachment: string }) => {
    const res = await fetch(`${API_BASE}/api/v1/master-data/network-types`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("401");
      }
      throw new Error("Failed to add change type");
    }
    return res.json();
  };
}

// Creates a mutation function for adding a cluster with 401 error handling

export function createAddClusterMutationFn() {
  return async (data: { cluster_code: string; cluster_name: string; state_codes: string[]; depot_codes: string[]; attachment: string }) => {
    const res = await fetch(`${API_BASE}/api/v1/master-data/clusters`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("401");
      }
      throw new Error("Failed to add cluster");
    }
    return res.json();
  };
}

// Creates query config for fetching states data

export function createStatesQuery() {
  return createMasterQuery(`${API_BASE}/api/v1/master-data/states`, (data: any) =>
    data?.map((state: any) => ({
      value: state.region_code,
      label: state.region_name,
    })) || []
  );
}

