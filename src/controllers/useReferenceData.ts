import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { createMasterQuery } from "@/lib/constants";

// Custom error class for API errors
export class APIError extends Error {
  constructor(message: string, public statusCode: number = 500) {
    super(message);
    this.name = "APIError";
  }
}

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

// Adds a depot
export async function addDepot(data: { depot_code: string; depot_name: string; cluster_id?: string | null; attachment: string }) {
  const res = await fetch(`${API_BASE}/api/v1/master-data/depots`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try {
      const errorResponse = await res.json();
      const errorMessage = errorResponse?.error?.message || "Failed to add depot";
      throw new APIError(errorMessage, res.status);
    } catch (e) {
      if (e instanceof APIError) {
        throw e;
      }
      throw new APIError("Failed to add depot", res.status);
    }
  }
  return res.json();
}

// Adds a channel
export async function addChannel(data: { channel_code: string; channel_name: string; parent_id?: string | null; attachment: string }) {
  const res = await fetch(`${API_BASE}/api/v1/master-data/channels`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try {
      const errorResponse = await res.json();
      const errorMessage = errorResponse?.error?.message || "Failed to add channel";
      throw new APIError(errorMessage, res.status);
    } catch (e) {
      if (e instanceof APIError) {
        throw e;
      }
      throw new APIError("Failed to add channel", res.status);
    }
  }
  return res.json();
}

// Adds a change type
export async function addChangeType(data: { network_type_code: string; network_type_name: string; category?: string; attachment: string }) {
  const res = await fetch(`${API_BASE}/api/v1/master-data/network-types`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try {
      const errorResponse = await res.json();
      const errorMessage = errorResponse?.error?.message || "Failed to add change type";
      throw new APIError(errorMessage, res.status);
    } catch (e) {
      if (e instanceof APIError) {
        throw e;
      }
      throw new APIError("Failed to add change type", res.status);
    }
  }
  return res.json();
}

// Adds a cluster
export async function addCluster(data: { cluster_code: string; cluster_name: string; state_codes: string[]; depot_codes: string[]; attachment: string }) {
  const res = await fetch(`${API_BASE}/api/v1/master-data/clusters`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try {
      const errorResponse = await res.json();
      const errorMessage = errorResponse?.error?.message || "Failed to add cluster";
      throw new APIError(errorMessage, res.status);
    } catch (e) {
      if (e instanceof APIError) {
        throw e;
      }
      throw new APIError("Failed to add cluster", res.status);
    }
  }
  return res.json();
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

// MUTATION HOOKS

export function useAddChannelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addChannel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/channels`] });
    },
  });
}

export function useAddDepotMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addDepot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/depots`] });
    },
  });
}

export function useMapDepotMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: mapDepot,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/depots`] });
    },
  });
}

export function useAddClusterMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addCluster,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/clusters`] });
    },
  });
}

export function useAddChangeTypeMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addChangeType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`${API_BASE}/api/v1/master-data/network-types`] });
    },
  });
}

// Reusable handler hook for add entity operations
export interface AddEntityHandlerConfig {
  entityName: string;
  onOpenChange: (open: boolean) => void;
  resetState: () => void;
  navigate: (path: string) => void;
}

export function useAddEntityHandler(config: AddEntityHandlerConfig) {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: "Success",
      description: `${config.entityName} has been added successfully.`,
      variant: "default",
      className: "bg-emerald-400 text-white border-emerald-500"
    });
    config.onOpenChange(false);
    config.resetState();
  };

  const handleError = (error: Error) => {
    if (error instanceof APIError && error.statusCode === 401) {
      toast({
        title: `Add ${config.entityName.toLowerCase()} failed`,
        description: "Unauthorized. Please login again.",
        variant: "destructive",
      });
      config.navigate("/");
      config.onOpenChange(false);
      return;
    }
    toast({
      title: "Error",
      description: error.message || `Failed to add ${config.entityName.toLowerCase()}. Please try again.`,
      variant: "destructive",
    });
  };

  return { handleSuccess, handleError };
}

// Maps depots to clusters
export async function mapDepot(data: { depot_id: string; cluster_ids: string[]; attachment: string }) {
  const res = await fetch(`${API_BASE}/api/v1/master-data/depots/map-clusters`, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("id_token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try {
      const errorResponse = await res.json();
      const errorMessage = errorResponse?.error?.message || "Failed to map depot to clusters";
      throw new APIError(errorMessage, res.status);
    } catch (e) {
      if (e instanceof APIError) {
        throw e;
      }
      throw new APIError("Failed to map depot to clusters", res.status);
    }
  }
  return res.json();
}

// Kept for backwards compatibility if needed
export function createAddDepotMutationFn() {
  return addDepot;
}

export function createAddChannelMutationFn() {
  return addChannel;
}

export function createAddChangeTypeMutationFn() {
  return addChangeType;
}

export function createAddClusterMutationFn() {
  return addCluster;
}

