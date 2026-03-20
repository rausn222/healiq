import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export interface ChannelMaster {
  id: string;
  code: string;
  name: string | null;
  type: string;
  parentCode: string | null;
  isActive: boolean;
  createdAt: string | null;
}

export interface ClusterMaster {
  id: string;
  name: string;
  region: string;
  depotCount: number | null;
  stateIds: string[];
  pinX: number | null;
  pinY: number | null;
  isActive: boolean;
  createdAt: string | null;
}

export interface DepotMaster {
  id: string;
  code: string;
  name: string | null;
  clusterId: string | null;
  isActive: boolean;
  createdAt: string | null;
}

export interface NetworkChangeTypeMaster {
  id: string;
  code: string;
  name: string;
  category: string | null;
  isActive: boolean;
  createdAt: string | null;
}

export type GeographyDepotMap = Record<string, string[]>;

export interface ChannelDef {
  code: string;
  type: "Core" | "Traditional" | "Modern Trade";
  parent?: string;
}

export function useReferenceData() {
  const { toast } = useToast();

  // -----------------------
  // CHANNELS
  // -----------------------
  const { data: channelsQuery, isLoading: channelsQueryLoading } = useQuery<any>({
    queryKey: ["http://localhost:8002/api/v1/master-data/channels"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8002/api/v1/master-data/channels");
      const json = await res.json();
      return (json.data).map((c: any) => ({
        parentCode: c.parent_id,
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
    queryKey: ["http://localhost:8002/api/v1/master-data/clusters"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8002/api/v1/master-data/clusters");
      const json = await res.json();
      return (json.data).map((c: any) => ({
        depotCount: c.depot_count,
        stateIds: c.state_ids,
        pinX: c.pin_x,
        pinY: c.pin_y,
        isActive: c.is_active,
        createdAt: c.created_at,
      }));
    },
    staleTime: Infinity,
  });

  // -----------------------
  // DEPOTS
  // -----------------------

  const { data: depotsQuery, isLoading: depotsQueryLoading } = useQuery<any>({
    queryKey: ["http://localhost:8002/api/v1/master-data/depots"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8002/api/v1/master-data/depots");
      const json = await res.json();
      return (json.data).map((d: any) => ({
        clusterId: d.cluster_id,
        isActive: d.is_active,
        createdAt: d.created_at,
      }));
    },
    staleTime: Infinity,
  });

  // -----------------------
  // NETWORK TYPES
  // -----------------------

  const { data: networkChangeTypesQuery, isLoading: networkChangeTypesQueryLoading } = useQuery<any>({
    queryKey: ["http://localhost:8002/api/v1/master-data/network-types"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8002/api/v1/master-data/network-types");
      const json = await res.json();
      return (json.data).map((d: any) => ({
        ...d,
        isActive: d.is_active,
        createdAt: d.created_at,
      }));
    },
    staleTime: Infinity,
  });

  // -----------------------
  // REGIONS (optional usage)
  // -----------------------

  const { data: regionsQuery, isLoading: regionsQueryLoading } = useQuery<any>({
    queryKey: ["http://localhost:8002/api/v1/master-data/regions"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8002/api/v1/master-data/regions");
      const json = await res.json();
      return (json.data).map((d: any) => ({
        ...d,
      }));
    },
    staleTime: Infinity,
  });

  // -----------------------
  // DATA
  // -----------------------
  const channels = channelsQuery?.data ?? [];
  const clusters = clustersQuery?.data ?? [];
  const depots = depotsQuery?.data ?? [];
  const networkChangeTypes = networkChangeTypesQuery?.data ?? [];

  // -----------------------
  // DERIVED: geographyDepotMap
  // -----------------------
  const geographyDepotMap: GeographyDepotMap = depots.reduce((acc:any, depot:any) => {
    if (!depot.clusterId) return acc;

    if (!acc[depot.clusterId]) {
      acc[depot.clusterId] = [];
    }

    acc[depot.clusterId].push(depot.id);
    return acc;
  }, {} as GeographyDepotMap);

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
    regionsQueryLoading;

  return {
    channels,
    clusters,
    depots,
    networkChangeTypes,
    geographyDepotMap,
    topChannels,
    mtSubChannels,
    leafChannels,
    isLoading,
  };
}

