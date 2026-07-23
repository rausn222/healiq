import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest, API_BASE } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import { useState, useEffect } from "react";
import { TOP_CHANNELS as STATIC_TOP_CHANNELS, MT_SUB_CHANNELS as STATIC_MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { addDays, computeYear } from "@/lib/date-utils";
import type { NetworkEntry, InsertNetworkEntry } from "@shared/schema";
import type { GeographyDepotMap, ChannelDef } from "@/controllers/useReferenceData";
import { toCamelCaseObject } from "@/lib/utils";
import { apiFetch } from "@/services/api";
import { IFinanceInput } from "@/../shared/types/finance-inputs";

// Normalize status values from API to match schema
const normalizeStatus = (status: string): string => {
  if (status === "Network transition complete") {
    return "Network Transition Complete";
  }
  return status;
};

interface UseNetworkEntryFormOptions {
  geographyDepotMap?: GeographyDepotMap;
  topChannels?: ChannelDef[];
  mtSubChannels?: ChannelDef[];
  clusters?: any[];
  channelsData?: any;
  userDataFinal?: any[];
  customerChainData?: any[];
}

type TransitionResponse = {
  success: boolean;
  message?: string;
};

const normalizeCustomerChainSubchannel = (subchannel: string) => {
  const normalized = String(subchannel || "").trim().toUpperCase();
  if (normalized === "MT RETAIL" || normalized === "RETAIL") {
    return "MT Retail";
  }
  return subchannel;
};

const normalizeClusterName = (clusterName?: string) => String(clusterName || "").trim().toUpperCase();

const getClusterEntry = (cluster: string, remoteData: any[]) => {
  return remoteData.find((entry: any) => normalizeClusterName(entry.cluster) === normalizeClusterName(cluster));
};

const normalizeLookupValue = (value?: unknown): string => {
  if (typeof value === "string") {
    return value.trim().toLowerCase();
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value).trim().toLowerCase();
  }

  return "";
};

const buildRemoteChainMap = (clusterEntry: any) => {
  const remoteChainMap = new Map<string, any>();
  const subchannels = Array.isArray(clusterEntry?.subchannels) ? clusterEntry.subchannels : [];

  subchannels.forEach((subchannelEntry: any) => {
    const remoteChains = Array.isArray(subchannelEntry?.customer_chains) ? subchannelEntry.customer_chains : [];

    remoteChains.forEach((chain: any) => {
      const keys = [chain.id, chain.customer_chain_code, chain.customer_chain_description].filter((value: any) => value != null && String(value).trim() !== "");
      keys.forEach((key: any) => {
        const normalizedKey = normalizeLookupValue(key);
        if (normalizedKey) {
          remoteChainMap.set(normalizedKey, chain);
        }
      });
    });
  });

  return remoteChainMap;
};

const buildCustomerChainPayload = (chain: string, remoteChainMap: Map<string, any>) => {
  const value = String(chain).trim();
  const remoteChain = remoteChainMap.get(normalizeLookupValue(value));
  const parsedValue = (/^\d+$/.test(value) ? Number(value) : null)
  const numericId = remoteChain?.id === null ? parsedValue : Number(remoteChain.id);

  return {
    id: numericId,
    customer_chain_code: remoteChain?.customer_chain_code ?? value,
    customer_chain_description: remoteChain?.customer_chain_description ?? value,
  };
};

const buildSubchannelMappings = (
  cluster: string,
  subchannel: string,
  selectedChains: unknown,
  remoteData: any[]
) => {
  const chains = Array.isArray(selectedChains) ? selectedChains.filter(Boolean) : [];
  if (chains.length === 0) return [];

  const normalizedSubchannel = normalizeCustomerChainSubchannel(subchannel);
  const clusterEntry = getClusterEntry(cluster, remoteData);
  const remoteChainMap = buildRemoteChainMap(clusterEntry);

  return [{
    cluster,
    subchannel: normalizedSubchannel,
    customer_chains: chains.map((chain) => buildCustomerChainPayload(String(chain), remoteChainMap)),
  }];
};

export const buildClusterCustomerChainMappings = (
  customerMappingSelections?: Record<string, Record<string, string[]>>,
  customerChainData?: any[]
) => {
  if (!customerMappingSelections) return [];

  const remoteData = Array.isArray(customerChainData) ? customerChainData : [];

  return Object.entries(customerMappingSelections)
    .flatMap(([cluster, channelMap]) =>
      Object.entries(channelMap || {}).flatMap(([subchannel, selectedChains]) =>
        buildSubchannelMappings(cluster, subchannel, selectedChains, remoteData)
      )
    )
    .filter(mapping => Array.isArray(mapping.customer_chains) && mapping.customer_chains.length > 0);
};

export function useNetworkEntryForm(options: UseNetworkEntryFormOptions = {}) {
  const {
    geographyDepotMap = {},
    topChannels = STATIC_TOP_CHANNELS,
    mtSubChannels = STATIC_MT_SUB_CHANNELS,
    clusters = [],
    channelsData = [],
    userDataFinal = [],
    customerChainData = [],
  } = options;

  // Derive leafChannels from the provided channel arrays
  const leafChannels = [...topChannels, ...mtSubChannels];

  const { toast } = useToast();
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [isGeoInitialized, setIsGeoInitialized] = useState(false);
  const [isDepotInitialized, setIsDepotInitialized] = useState(false);
  const [isChannelInitialized, setIsChannelInitialized] = useState(false);
  const buildInitialChannelMapping = (
    distributionData: any,
    clusters: any[],
    channelsData: any[]
  ): Record<string, string[]> => {
    if (!distributionData?.data) return {};

    const channelIdToCode = new Map(
      channelsData.map((c: any) => [c.id, c.code])
    );

    const mapping: Record<string, Set<string>> = {};

    distributionData.data.forEach((dist: any) => {
      const cluster = clusters.find(
        c => c.cluster_id === dist.cluster_id
      );
      if (!cluster) return;

      const geo = cluster.cluster_name;
      if (!mapping[geo]) mapping[geo] = new Set();

      dist.channels?.forEach((ch: any) => {
        const code = channelIdToCode.get(ch.channel_id);
        if (code) mapping[geo].add(code);
      });
    });

    // convert Set → string[]
    return Object.fromEntries(
      Object.entries(mapping).map(([geo, set]) => [geo, Array.from(set)])
    );
  };
  const getInitialSelectedGeo = (
    distributionData: any,
    clusters: any[]
  ): string[] => {
    if (!distributionData?.data) return [];

    const clusterIdSet = new Set(
      distributionData.data.map((d: any) => d.cluster_id)
    );

    return clusters
      .filter(c => clusterIdSet.has(c.cluster_id))
      .map(c => c.cluster_name);
  };

  const findDepotById = (depots: any[], depotId: number) => {
    return depots.find(cd => cd.depot_id === depotId);
  };

  const getInitialSelectedDepotKeys = (
    distributionData: any,
    clusters: any[]
  ): string[] => {
    if (!distributionData?.data) return [];

    const result: string[] = [];

    distributionData.data.forEach((dist: any) => {
      const cluster = clusters.find(
        c => c.cluster_id === dist.cluster_id
      );
      if (!cluster) return;

      const clusterName = cluster.cluster_name;

      dist.depots?.forEach((d: any) => {
        const depot = findDepotById(cluster.depots, d.depot_id);
        if (!depot) return;

        result.push(createDepotKey(clusterName, depot.depot_code));
      });
    });

    return Array.from(new Set(result));
  };

  const { data: pricingData, isLoading: isPricingDataLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/price-data/cbu/${id}`, "edit"],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/price-data/cbu/${id}`);
      return await res?.json();
    }
  })

  const { data: pricingSummary, isLoading: isPricingSummaryLoading } = useQuery<any>({
    queryKey: [`${API_BASE}/api/v1/price-data/pricing-status/${id}`],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/price-data/pricing-status/${id}`);
      return await res?.json();
    }
  })

  const { data: entry, isLoading: isCbuIdDataLoading, refetch: refetchEntry } = useQuery<NetworkEntry>({
    queryKey: [`${API_BASE}/api/v1/cbu-listings/${id}`, "edit"],
    queryFn: async () => {
      const res = await apiFetch(`${API_BASE}/api/v1/cbu-listings/${id}`);
      const cbuIdData = await res?.json();
      const ftrApproval = cbuIdData.data.ftr_approval || {};
      const apiFtrLinks = Array.isArray(ftrApproval.ftr_links)
        ? ftrApproval.ftr_links.map((link: any) => ({
          ftrLink: link.ftr_link,
          description: link.description,
        }))
        : [];
      const apiFtrImages = Array.isArray(ftrApproval.ftr_images) ? ftrApproval.ftr_images : [];

      return {
        ...cbuIdData.data,
        ...toCamelCaseObject(cbuIdData.data),
        bg: cbuIdData.data.business_group,
        bgDescription: cbuIdData.data.business_group_description,
        typeOfNetwork: cbuIdData.data.network_type_code,
        typeOfNetworkName: cbuIdData.data.network_type_name,
        copyCbu: cbuIdData.data.copy_from_resource_code,
        successorCode: cbuIdData.data.cbu_code,
        pcAtChannelState: cbuIdData.data.pc_At_Channel,
        ftrImagesLink: cbuIdData.data.ftr_Image,
        ftrLinks: apiFtrLinks,
        ftrImages: apiFtrImages,
        ftrImageCount: apiFtrImages.length,
        netWeight: cbuIdData.data.net_weight_g,
        grossWeight: cbuIdData.data.gross_weight_g,
        length: cbuIdData.data.length_mm,
        width: cbuIdData.data.width_mm,
        height: cbuIdData.data.height_mm,
        networkStatus: normalizeStatus(cbuIdData.data.status),
      };
    },
  });

  const [form, setForm] = useState<InsertNetworkEntry | null>(null);
  const [activeTab, setActiveTab] = useState("basic");
  const [prevTabBasic, setPrevTabBasic] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    if (entry && !form) {
      setForm({
        ...entry,
        networkChangeDate: entry.networkChangeDate ?? null,
        geography: entry.geography || [],
        depot: mapDepotsToGeoKeys(entry.geography || [], entry.depot || []),
        channel: entry.channel || [],
        channelMapping: entry.channelMapping || {},
      });
    }
  }, [entry]);

  const updateMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("PATCH", `/api/v1/cbu-listings/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/v1/cbu-listings"] });
      toast({ title: "Entry updated successfully" });
      navigate("/dashboard");
    },
    onError: (err: Error) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateField = (field: keyof InsertNetworkEntry, value: any) => {
    setForm(prev => {
      if (!prev) return prev;
      return { ...prev, [field]: value };
    });
  };

  const deriveChannelFromMapping = (mapping: Record<string, string[]>): string[] => {
    const all = new Set<string>();
    Object.values(mapping).forEach(channels => channels.forEach(c => all.add(c)));
    const mtSubCodes = mtSubChannels.map(c => c.code);
    if (mtSubCodes.some(c => all.has(c))) all.add("MT");
    return Array.from(all);
  };

  const DEPOT_KEY_SEPARATOR = "::";

  const createDepotKey = (geo: string, depotCode: string) =>
    `${geo}${DEPOT_KEY_SEPARATOR}${depotCode}`;

  const getDepotCodeFromKey = (value: string) => {
    const parts = value.split(DEPOT_KEY_SEPARATOR);
    return parts.length > 1 ? parts.slice(1).join(DEPOT_KEY_SEPARATOR) : value;
  };

  const isDepotKey = (value: string) => value.includes(DEPOT_KEY_SEPARATOR);

  const extractDepotCodes = (cluster: any) => {
    return cluster.depots?.map((d: any) => d.depot_code) || [];
  };

  const getAllClusterDepotCodes = (clusterList: any[]) => {
    return clusterList.flatMap(extractDepotCodes);
  };

  const getMtSubCodes = () => mtSubChannels.map(c => c.code);

  const geoHasAllCodes = (geo: string, codes: string[], mapping: Record<string, string[]>) => {
    return codes.every(c => (mapping[geo] || []).includes(c));
  };

  const allGeosHaveCodes = (geos: string[], codes: string[], mapping: Record<string, string[]>) => {
    return geos.every(geo => geoHasAllCodes(geo, codes, mapping));
  };

  const isChannelMtSub = (channelCode: string, mtSubCodes: string[]) => {
    return mtSubCodes.includes(channelCode);
  };

  const areAllCodesPresent = (codes: string[], geoChannels: string[]) => {
    return codes.every(c => geoChannels.includes(c));
  };

  const removeAllMTChannels = (mapping: Record<string, string[]>, geo: string, cur: string[], mtSubCodes: string[]) => {
    mapping[geo] = cur.filter(c => c !== "MT" && !mtSubCodes.includes(c));
  };

  const addAllMTChannels = (mapping: Record<string, string[]>, geo: string, cur: string[], mtSubCodes: string[]) => {
    mapping[geo] = Array.from(new Set([...cur, "MT", ...mtSubCodes]));
  };

  const removeChannelFromGeo = (mapping: Record<string, string[]>, geo: string, cur: string[], channelCode: string, mtSubCodes: string[]) => {
    let next = cur.filter(c => c !== channelCode);
    if (isChannelMtSub(channelCode, mtSubCodes)) {
      next = next.filter(c => c !== "MT");
    }
    mapping[geo] = next;
  };

  const addChannelToGeo = (mapping: Record<string, string[]>, geo: string, cur: string[], channelCode: string, mtSubCodes: string[]) => {
    const next = [...cur, channelCode];
    if (isChannelMtSub(channelCode, mtSubCodes) && areAllCodesPresent(mtSubCodes, next)) {
      next.push("MT");
    }
    mapping[geo] = next;
  };

  const toggleMTChannelAcrossGeos = (geos: string[], mapping: Record<string, string[]>, mtSubCodes: string[]) => {
    const allHave = allGeosHaveCodes(geos, mtSubCodes, mapping);
    geos.forEach(geo => {
      const cur = [...(mapping[geo] || [])];
      if (allHave) {
        removeAllMTChannels(mapping, geo, cur, mtSubCodes);
      } else {
        addAllMTChannels(mapping, geo, cur, mtSubCodes);
      }
    });
  };

  const toggleChannelAcrossGeos = (geos: string[], mapping: Record<string, string[]>, channelCode: string, mtSubCodes: string[]) => {
    const allHave = geos.every(geo => (mapping[geo] || []).includes(channelCode));
    geos.forEach(geo => {
      const cur = [...(mapping[geo] || [])];
      if (allHave) {
        removeChannelFromGeo(mapping, geo, cur, channelCode, mtSubCodes);
      } else if (!cur.includes(channelCode)) {
        addChannelToGeo(mapping, geo, cur, channelCode, mtSubCodes);
      }
    });
  };

  const handleMTChannelToggle = (mapping: Record<string, string[]>, geo: string, geoChannels: string[], mtSubCodes: string[]) => {
    const hasMT = mtSubCodes.every(c => geoChannels.includes(c));
    if (hasMT) {
      mapping[geo] = geoChannels.filter(c => c !== "MT" && !mtSubCodes.includes(c));
    } else {
      const merged = new Set([...geoChannels, "MT", ...mtSubCodes]);
      mapping[geo] = Array.from(merged);
    }
  };

  const handleNormalChannelToggle = (mapping: Record<string, string[]>, geo: string, geoChannels: string[], channelCode: string, mtSubCodes: string[]) => {
    if (geoChannels.includes(channelCode)) {
      mapping[geo] = geoChannels.filter(c => c !== channelCode);
      if (isChannelMtSub(channelCode, mtSubCodes)) {
        mapping[geo] = mapping[geo].filter(c => c !== "MT");
      }
    } else {
      mapping[geo] = [...geoChannels, channelCode];
      if (isChannelMtSub(channelCode, mtSubCodes) && mtSubCodes.every(c => c === channelCode || mapping[geo].includes(c))) {
        mapping[geo] = [...mapping[geo], "MT"];
      }
    }
  };

  const mapDepotsToGeoKeys = (geos: string[] = [], depots: string[] = []) => {
    return depots.flatMap(depot => {
      const matchingGeos = geos.filter(geo => (geographyDepotMap[geo] || []).includes(depot));
      if (matchingGeos.length === 1) {
        return [createDepotKey(matchingGeos[0], depot)];
      }
      if (matchingGeos.length > 1) {
        return matchingGeos.map(geo => createDepotKey(geo, depot));
      }
      return [depot];
    });
  };

  // Helper to get available depots based on selected geographies using the provided map
  const getAvailableDepotsFromMap = (selectedGeographies: string[]): string[] => {
    if (selectedGeographies.length === 0) return [];
    const depotSet = new Set<string>();
    selectedGeographies.forEach(geo => {
      const depots = geographyDepotMap[geo] || [];
      depots.forEach(d => depotSet.add(d));
    });
    return Array.from(depotSet).sort((a, b) => a.localeCompare(b));
  };

  const cleanupDepotsOnGeoRemoval = (currentDepots: string[], value: string, updated: string[]) => {
    const remainingGeos = updated;
    const remainingAvailableDepots = getAvailableDepotsFromMap(remainingGeos);
    const removedGeoDepots = geographyDepotMap[value] || [];
    return currentDepots.filter(d =>
      !removedGeoDepots.includes(d) || remainingAvailableDepots.includes(d)
    );
  };

  const autoSelectDepotOnGeoAdd = (currentDepots: string[], value: string) => {
    const geoDepots = geographyDepotMap[value] || [];
    if (geoDepots.length === 1 && !currentDepots.includes(geoDepots[0])) {
      return [...currentDepots, geoDepots[0]];
    }
    return currentDepots;
  };

  const handleGeographyChange = (value: string, arr: string[], updated: string[], prev: any) => {
    const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
    const isAdding = !arr.includes(value);

    if (isAdding) {
      if (!mapping[value]) mapping[value] = [];
    } else {
      delete mapping[value];
    }

    let cleanedDepots = (prev.depot as string[]) || [];

    if (isAdding) {
      cleanedDepots = autoSelectDepotOnGeoAdd(cleanedDepots, value);
    } else {
      cleanedDepots = cleanupDepotsOnGeoRemoval(cleanedDepots, value, updated);
    }

    return { ...prev, geography: updated, depot: cleanedDepots, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
  };

  const handleDepotChange = (value: string, updated: string[], prev: any) => {
    return { ...prev, depot: updated };
  };

  const toggleArrayItem = (field: "geography" | "depot", value: string) => {
    setForm(prev => {
      if (!prev) return prev;
      const arr = (prev[field] as string[]) || [];
      const updated = arr.includes(value) ? arr.filter(v => v !== value) : [...arr, value];

      if (field === "geography") {
        return handleGeographyChange(value, arr, updated, prev);
      }

      if (field === "depot") {
        return handleDepotChange(value, updated, prev);
      }
      return { ...prev, [field]: updated };
    });
  };

  const toggleGeoChannel = (geo: string, channelCode: string) => {
    setForm(prev => {
      if (!prev) return prev;
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      const geoChannels = [...(mapping[geo] || [])];
      const mtSubCodes = getMtSubCodes();

      if (channelCode === "MT") {
        handleMTChannelToggle(mapping, geo, geoChannels, mtSubCodes);
      } else {
        handleNormalChannelToggle(mapping, geo, geoChannels, channelCode, mtSubCodes);
      }

      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  const toggleAllGeoChannels = (geo: string) => {
    setForm(prev => {
      if (!prev) return prev;
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      const leafCodes = leafChannels.map(c => c.code);
      const allCodes = ["MT", ...leafCodes];
      const geoChannels = mapping[geo] || [];
      const isAllSelected = leafCodes.every(c => geoChannels.includes(c));
      mapping[geo] = isAllSelected ? [] : [...allCodes];
      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  // Toggle a single channel (or "MT" = all MT sub-channels) across ALL selected geos at once.
  // If every geo already has it → remove; otherwise → add to all.
  const toggleColumnChannel = (channelCode: string) => {
    setForm(prev => {
      if (!prev) return prev;
      const geos = (prev.geography as string[]) || [];
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      const mtSubCodes = getMtSubCodes();

      if (channelCode === "MT") {
        toggleMTChannelAcrossGeos(geos, mapping, mtSubCodes);
      } else {
        toggleChannelAcrossGeos(geos, mapping, channelCode, mtSubCodes);
      }
      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  // Toggle ALL channels across ALL selected geos.
  const toggleAllColumnsAllGeos = () => {
    setForm(prev => {
      if (!prev) return prev;
      const geos = (prev.geography as string[]) || [];
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      const leafCodes = leafChannels.map(c => c.code);
      const allCodes = ["MT", ...leafCodes];
      const allSelected = allGeosHaveCodes(geos, leafCodes, mapping);
      geos.forEach(geo => { mapping[geo] = allSelected ? [] : [...allCodes]; });
      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  const applyChannelsToAllGeos = (sourceGeo: string) => {
    setForm(prev => {
      if (!prev) return prev;
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      const sourceChannels = [...(mapping[sourceGeo] || [])];
      const selectedGeos = (prev.geography as string[]) || [];
      selectedGeos.forEach(geo => { mapping[geo] = [...sourceChannels]; });
      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  const setChannelMapping = (mapping: Record<string, string[]>) => {
    setForm((prev) => {
      if (!prev) return prev;
      return { ...prev, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) }
    })
  }


  const toggleAllClusters = () => {
    setForm(prev => {
      if (!prev) return prev;
      const allNames = clusters.map(c => c.cluster_name);
      const isAllSelected = allNames.every(n => (prev.geography as string[])?.includes(n));
      if (isAllSelected) {
        return { ...prev, geography: [], depot: [], channelMapping: {}, channel: [] };
      }
      const mapping = { ...(prev.channelMapping as Record<string, string[]>) };
      allNames.forEach(n => { if (!mapping[n]) mapping[n] = []; });
      return { ...prev, geography: allNames, channelMapping: mapping, channel: deriveChannelFromMapping(mapping) };
    });
  };

  const toggleAllDepots = () => {
    setForm(prev => {
      if (!prev) return prev;
      const allDepots = getAllClusterDepotCodes(clusters);
      const currentDepots = (prev.depot as string[]) || [];
      const isAllSelected = allDepots.length > 0 && allDepots.every(d => currentDepots.includes(d));
      return { ...prev, depot: isAllSelected ? [] : [...allDepots] };
    });
  };

  const validateRequiredDates = (errors: string[]) => {
    if (!form?.networkChangeDate) errors.push("Network Change Date is required");
    if (!form?.startDate) errors.push("Start Date is required");
    if (!form?.endDate) errors.push("End Date is required");
  };

  const validateDateSequence = (errors: string[]) => {
    if (form?.networkChangeDate && form?.cbuCreatedDate) {
      const minChangeDate = addDays(form.cbuCreatedDate, 1);
      if (form.networkChangeDate < minChangeDate) {
        errors.push("Network Change Date must be after CBU Created Date");
      }
    }
    if (form?.networkChangeDate && form?.startDate && form.startDate > form.networkChangeDate) {
      errors.push("Start Date must be on or Before Network Change Date");
    }
    if (form?.startDate && form?.endDate && form.endDate < form.startDate) {
      errors.push("End Date must be on or after Start Date");
    }
  };

  const validateSelections = (errors: string[]) => {
    const geo = (form?.geography as string[]) || [];
    const dep = (form?.depot as string[]) || [];
    const ch = (form?.channel as string[]) || [];
    if (geo.length === 0) errors.push("At least one cluster must be selected");
    if (dep.length === 0) errors.push("At least one depot must be selected");
    if (ch.filter(c => c !== "MT").length === 0) errors.push("At least one channel must be selected");
  };

  const validateForActivation = (): string[] => {
    if (!form || !entry) return [];
    const errors: string[] = [];
    const isDraft = entry.networkStatus === "Draft";
    if (!isDraft) return [];

    validateRequiredDates(errors);
    validateDateSequence(errors);
    validateSelections(errors);

    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !entry) return;

    const isRelaunchCBU = String(form?.typeOfNetwork ?? "").startsWith("REL-");
    if (entry.networkStatus === "Draft" && isRelaunchCBU && !form.predecessorCode) {
      toast({
        title: "Validation Failed",
        description: "You can't activate this CBU with no predecessor code",
        variant: "destructive",
      });
      setActiveTab("product");
      return;
    }

    const errors = validateForActivation();
    if (errors.length > 0) {
      toast({
        title: "Validation Failed",
        description: errors.join(". "),
        variant: "destructive",
      });
      return;
    }
    setShowConfirmDialog(true);
  };

  const transitionMutation = useMutation<
    TransitionResponse,
    Error,
    { form: any; entryId: string }
  >({
    mutationFn: async (data) => {
      const res = await apiRequest<TransitionResponse>(
        "PATCH",
        `/api/v1/cbu-listings/${data.entryId}`,
        data.form
      );
      if (!res.success) {
        throw new Error(res.message ?? "Failed to update entry");
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cbu-listings"],
      });
      queryClient.invalidateQueries({
        queryKey: ["api", "v1", "dashboard", "summary"],
      });
      queryClient.invalidateQueries({
        queryKey: ["api", "v1", "dashboard", "stats"],
      });
      queryClient.invalidateQueries({
        queryKey: ["api", "v1", "distribution", "cbu", id],
      });
      queryClient.invalidateQueries({
        queryKey: [`${API_BASE}/api/v1/cbu-listings/${id}`, "edit"],
      });
      queryClient.invalidateQueries({
        queryKey: [`${API_BASE}/api/v1/cbu-listings/lifecycle/${id}`],
      });
      queryClient.invalidateQueries({
        queryKey: [`${API_BASE}/api/v1/price-data/pricing-status/${id}`],
      });
      queryClient.invalidateQueries({
        queryKey: ["auditLogs", id]
      });
      toast({
        title: entry?.networkStatus === "Draft"
          ? `${entry?.cbuCode} Entry activated successfully`
          : `${entry?.cbuCode} Entry updated successfully`,
        className: "bg-emerald-400 text-white border-emerald-500"
      });
      navigate("/dashboard");
    },
    onError: (err) => {
      const errorData = JSON.parse(err.message);
      const errorCode = errorData?.error?.code;
      const errorMessage = errorData?.error?.message;

      toast({
        title: "Activation Failed",
        description: errorCode + ": " + errorMessage,
        variant: "destructive",
      });

      // Redirect to home if token is expired/unauthorized
      if (errorCode === "UNAUTHORIZED") {
        setTimeout(() => {
          navigate("/");
        }, 500);
      }
    },
  });

  const buildDistribution = (
    geography: string[],
    depots: string[],
    channelMapping: Record<string, string[]>,
    clusterMap: {
      cluster_id: number;
      cluster_name: string;
      depots: any;
    }[],
  ) => {
    const selectedDepotKeys = depots;
    const selectedGeoSet = new Set(geography);
    const selectedDepotKeysByGeo = new Map<string, Set<string>>();

    selectedDepotKeys.forEach(key => {
      if (isDepotKey(key)) {
        const [geo, ...rest] = key.split(DEPOT_KEY_SEPARATOR);
        const depotCode = rest.join(DEPOT_KEY_SEPARATOR);
        const set = selectedDepotKeysByGeo.get(geo) || new Set<string>();
        set.add(depotCode);
        selectedDepotKeysByGeo.set(geo, set);
      }
    });

    return clusterMap
      .map(cluster => {
        if (!selectedGeoSet.has(cluster.cluster_name)) return null;

        const channels = channelMapping[cluster.cluster_name];
        const channelIds = channelsData
          .filter((ch: any) => channels.includes(ch.code))
          .map((ch: any) => ({
            channel_id: ch.id,
          }));
        if (!Array.isArray(channels) || channels.length === 0) return null;

        const selectedDepots = new Set(selectedDepotKeys.map(getDepotCodeFromKey));

        const matchedDepotIds = cluster.depots
          .filter((d: any) => selectedDepots.has(d.depot_code))
          .map((d: any) => ({ depot_id: d.depot_id }));

        if (matchedDepotIds.length === 0) return null;

        return {
          cluster_id: cluster.cluster_id,
          depots: matchedDepotIds,
          channels: channelIds,
        };
      })
      .filter(Boolean);
  };


  const mapDepotToSourcingInfo = (
    depot: any,
    depotToSourcingMap: Map<string, string>,
    cluster: any,
    clusterMap: any[]
  ) => {
    // Build the key for lookup using the cluster name and depot code
    const depotKey = `${cluster.cluster_name}::${depot.depot_code}`;
    const sourcingDepotCode = depotToSourcingMap.get(depotKey) || depot.depot_code;

    // Search for sourcing depot across all clusters
    let sourcingDepotObj: any = null;
    for (const clstr of clusterMap) {
      sourcingDepotObj = clstr.depots.find((sd: any) => sd.depot_code === sourcingDepotCode);
      if (sourcingDepotObj) break;
    }

    const sourcingDepotId = sourcingDepotObj?.depot_id || depot.depot_id;
    const isCentralized = depot.depot_id !== sourcingDepotId;

    return {
      depot_id: depot.depot_id,
      sourcing_depot_id: sourcingDepotId,
      is_centralized: isCentralized,
    };
  };

  const buildSourcingMatrix = (
    geography: string[],
    depots: string[],
    clusterMap: {
      cluster_id: number;
      cluster_name: string;
      depots: any;
    }[],
    sourcingMode?: string,
    centralizedGeo?: string[],
    centralizedDepots?: string[],
    depotSourceMap?: Record<string, string>,
  ) => {
    // Determine which geography and depots to use based on sourcing mode
    const geoToUse = sourcingMode === "centralized" && centralizedGeo?.length ? centralizedGeo : geography;
    const depotsToUse = sourcingMode === "centralized" && centralizedDepots?.length ? centralizedDepots : depots;

    const selectedDepotKeys = depotsToUse;
    const selectedGeoSet = new Set(geoToUse);

    // Build a map of geography -> Set of depot codes for efficient lookup
    const depotsByGeo = new Map<string, Set<string>>();
    selectedDepotKeys.forEach(key => {
      if (isDepotKey(key)) {
        const [geo, ...rest] = key.split(DEPOT_KEY_SEPARATOR);
        const depotCode = rest.join(DEPOT_KEY_SEPARATOR);
        const set = depotsByGeo.get(geo) || new Set<string>();
        set.add(depotCode);
        depotsByGeo.set(geo, set);
      }
    });

    // Create a map of geo::depot_code to sourcing_depot_code for quick lookup
    const depotToSourcingMap = new Map<string, string>();
    if (depotSourceMap) {
      Object.entries(depotSourceMap).forEach(([key, sourcingDepotCode]) => {
        // Key format is already "geo::depotCode", store as-is for precise lookup
        depotToSourcingMap.set(key, sourcingDepotCode);
      });
    }

    return clusterMap
      .map(cluster => {
        if (!selectedGeoSet.has(cluster.cluster_name)) return null;

        // Get only depots selected for this specific geography
        const selectedDepotsForGeo = depotsByGeo.get(cluster.cluster_name) || new Set<string>();

        const matchedDepots = cluster.depots
          .filter((d: any) => selectedDepotsForGeo.has(d.depot_code))
          .map((d: any) => mapDepotToSourcingInfo(d, depotToSourcingMap, cluster, clusterMap));

        if (matchedDepots.length === 0) return null;

        return {
          cluster_id: cluster.cluster_id,
          depots: matchedDepots,
        };
      })
      .filter(Boolean);
  };

  const buildPatchPayload = (
    form: any,
    entry: any,
    apiClusters: any,
    options?: {
      sourcingMode?: string;
      centralizedGeo?: string[];
      centralizedDepots?: string[];
      financeInputs?: IFinanceInput;
      depotSourceMap?: Record<string, string>;
      customerMappingSelections?: Record<string, Record<string, string[]>>;
      customerChainData?: any[];
    }
  ) => {
    // Look up the latest email based on current assigned person
    const assignedPersonEmail = form.assignedPerson
      ? (userDataFinal.find((u: any) => u.full_name === form.assignedPerson)?.email || form.assignedPersonEmail)
      : form.assignedPersonEmail;

    return {
      basepack_description: form.basepackDescription,
      business_group: form.bg,
      profit_centre: form.profitCentre,
      sales_category: form.salesCategory,
      small_c: form.smallC,
      brand: form.brand,
      format: form.format,
      material_description: form.materialDescription,
      network_type: form.typeOfNetwork,
      copy_from_resource_code: form.copyCbu,
      case_config: Number(form.caseConfig),
      ean: form.ean,
      itf: form.itf,
      net_weight_g: Number(form.netWeight),
      gross_weight_g: Number(form.grossWeight),
      length_mm: Number(form.length),
      width_mm: Number(form.width),
      height_mm: Number(form.height),
      predecessor_code: form.predecessorCode,
      header_code: form.headerCode,
      csd_index_no: form.csdIndexNo,
      assigned_person: form.assignedPerson,
      assigned_person_email: assignedPersonEmail,
      network_change_date: form.networkChangeDate,
      start_date: form.startDate,
      end_date: form.endDate,
      production_start: form.productionStart,
      status: entry.networkStatus,
      shelf_life: form.shelfLife,
      action: "save_changes",
      distribution: buildDistribution(
        form.geography,
        form.depot,
        form.channelMapping,
        apiClusters
      ),
      sourcing_matrix: buildSourcingMatrix(
        form.geography,
        form.depot,
        apiClusters,
        options?.sourcingMode,
        options?.centralizedGeo,
        options?.centralizedDepots,
        options?.depotSourceMap
      ),
      finance_team_inputs: { ...options?.financeInputs },
      cluster_customer_chain_mappings: buildClusterCustomerChainMappings(options?.customerMappingSelections, options?.customerChainData)
    };
  };

  const buildAssignee = (assignedPerson: string, assignedPersonEmail: string, cbu_id: string) => ([{
    new_assinged_person_name: assignedPerson,
    new_assinged_person_email: assignedPersonEmail,
    cbu_id: Number(cbu_id),
  }]);

  const assigneeMutation = useMutation<
    TransitionResponse,
    Error,
    { assignee: any }
  >({
    mutationFn: async (data) => {
      const res = await apiRequest<TransitionResponse>(
        "POST",
        `/api/v1/cbu-listings/assign`,
        data.assignee
      );
      if (!res.success) {
        throw new Error("Failed to assign person");
      }
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["cbu-listings"],
      });
      queryClient.invalidateQueries({
        queryKey: [`${API_BASE}/api/v1/cbu-listings/${id}`, "edit"],
      });
      queryClient.invalidateQueries({
        queryKey: ["api", "v1", "dashboard", "summary"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/v1/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/v1/notifications/unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["api", "v1", "dashboard", "stats", "user"] });
      queryClient.invalidateQueries({ queryKey: ["auditLogs", id] });
      toast({ title: "Person assigned successfully.", className: "bg-emerald-400 text-white border-emerald-500" });
    },
    onError: (err) => {
      toast({
        title: "Assignment Failed",
        description: "Person assignment failed. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAssigneeSubmit = (assignedPerson: string, assignedPersonEmail: string) => {
    if (!form || !id) return;
    assigneeMutation.mutate({ assignee: buildAssignee(assignedPerson, assignedPersonEmail, id) });
  };

  const handleConfirmSubmit = (
    apiClusters: any,
    sourcingMode?: string,
    centralizedGeo?: string[],
    centralizedDepots?: string[],
    financeInputs?: IFinanceInput,
    depotSourceMap?: Record<string, string>,
    customerMappingSelections?: Record<string, Record<string, string[]>>
  ) => {
    if (!form || !id) return;
    setShowConfirmDialog(false);
    transitionMutation.mutate({
      form: buildPatchPayload(form, entry, apiClusters, {
        sourcingMode,
        centralizedGeo,
        centralizedDepots,
        financeInputs,
        depotSourceMap,
        customerMappingSelections,
        customerChainData,
      }),
      entryId: id
    });
  };

  const { data: distributionData, isLoading: distributionDataLoading } =
    useQuery({
      queryKey: ["api", "v1", "distribution", "cbu", id],
      enabled: !!id,
    });

  const selectedGeo = (form?.geography || []);
  const selectedDepotKeys = (form?.depot || []);
  const selectedDepots = selectedDepotKeys.map(getDepotCodeFromKey);
  const selectedChannels = (form?.channel || []);
  const channelMapping = ((form?.channelMapping as Record<string, string[]>) || {});
  const allClustersSelected = clusters.length > 0 && selectedGeo.length === clusters.length && clusters.every(c => selectedGeo.includes(c.cluster_name));
  const allDepots = clusters.flatMap((c: any) => c.depots?.map((d: any) => d.depot_code) || []);
  const allDepotsSelected = allDepots.length > 0 && selectedDepots.length === allDepots.length && allDepots.every(d => selectedDepots.includes(d));
  const selectedLeafCount = leafChannels.filter(c => selectedChannels.includes(c.code)).length;

  const getRequiredDateValidationErrors = (): string[] => {
    const errors: string[] = [];
    validateRequiredDates(errors);
    return errors;
  };

  const getGeoSelectionValidationErrors = (): string[] => {
    const errors: string[] = [];
    if (selectedGeo.length === 0) {
      errors.push("At least one geography must be selected");
    }
    return errors;
  };

  const getDepotSelectionValidationErrors = (): string[] => {
    const errors: string[] = [];
    const invalidDepotGeo = selectedGeo.some((geo) => {
      const cluster = clusters.find(
        (c: any) => (c.cluster_name ?? c.name) === geo
      );

      const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];

      return !clusterDepots.some((dep: any) => {
        const geoDepotKey = `${geo}::${dep}`;
        return (
          selectedDepotKeys.includes(geoDepotKey) ||
          selectedDepots.includes(dep)
        );
      });
    });


    if (invalidDepotGeo) {
      errors.push("One or more selected geographies have no selected depot");
    }

    return errors;
  };

  const getChannelSelectionValidationErrors = (): string[] => {
    const errors: string[] = [];
    const invalidChannelGeo = selectedGeo.some(geo => {
      const geoChannels = channelMapping[geo] || [];
      return geoChannels.length === 0;
    });

    if (invalidChannelGeo) {
      errors.push("One or more selected geographies have no selected channel");
    }

    return errors;
  };

  const getFormValidationErrors = (): string[] => [
    ...getRequiredDateValidationErrors(),
    ...getGeoSelectionValidationErrors(),
    ...getDepotSelectionValidationErrors(),
    ...getChannelSelectionValidationErrors(),
  ];

  const computedYear = form ? computeYear(form.cbuCreatedDate) : null;
  const isDraft = entry?.networkStatus === "Draft";
  useEffect(() => {
    if (!form || !distributionData) return;

    setForm(prev => {
      if (!prev) return prev;

      let next = { ...prev };
      let changed = false;

      if (!isGeoInitialized && (!prev.geography || prev.geography.length === 0)) {
        const initialGeo = getInitialSelectedGeo(distributionData, clusters);

        if (initialGeo.length > 0) {
          const mapping: Record<string, string[]> = {};
          initialGeo.forEach(g => (mapping[g] = []));

          next.geography = initialGeo;
          next.channelMapping = mapping;
          next.channel = deriveChannelFromMapping(mapping);
          changed = true;

          setIsGeoInitialized(true);
        }
      }

      if (!isDepotInitialized && (!prev.depot || prev.depot.length === 0)) {
        const initialDepotKeys = getInitialSelectedDepotKeys(
          distributionData,
          clusters
        );

        if (initialDepotKeys.length > 0) {
          next.depot = initialDepotKeys;
          changed = true;

          setIsDepotInitialized(true);
        }
      }

      if (
        !isChannelInitialized &&
        (!prev.channelMapping ||
          Object.keys(prev.channelMapping).length === 0)
      ) {
        const initialMapping = buildInitialChannelMapping(
          distributionData,
          clusters,
          channelsData
        );

        if (Object.keys(initialMapping).length > 0) {
          next.channelMapping = initialMapping;
          next.channel = deriveChannelFromMapping(initialMapping);
          changed = true;

          setIsChannelInitialized(true);
        }
      }

      return changed ? next : prev;
    });
  }, [
    form,
    distributionData,
    clusters,
    channelsData,
    isGeoInitialized,
    isDepotInitialized,
    isChannelInitialized,
  ]);


  return {
    entry,
    form,
    isLoading: isCbuIdDataLoading || isPricingDataLoading || distributionDataLoading || isPricingSummaryLoading,
    activeTab,
    setActiveTab,
    showConfirmDialog,
    setShowConfirmDialog,
    updateField,
    toggleArrayItem,
    toggleGeoChannel,
    toggleAllGeoChannels,
    toggleColumnChannel,
    toggleAllColumnsAllGeos,
    applyChannelsToAllGeos,
    setChannelMapping,
    toggleAllClusters,
    toggleAllDepots,
    handleSubmit,
    handleConfirmSubmit,
    handleAssigneeSubmit,
    isPending: updateMutation.isPending || transitionMutation.isPending || assigneeMutation.isPending,
    navigate,
    validateRequiredDates,
    getRequiredDateValidationErrors,
    getGeoSelectionValidationErrors,
    getDepotSelectionValidationErrors,
    getChannelSelectionValidationErrors,
    getFormValidationErrors,
    distributionData,
    selectedGeo,
    selectedDepotKeys,
    selectedDepots,
    selectedChannels,
    channelMapping,
    allClustersSelected,
    allDepotsSelected,
    selectedLeafCount,
    computedYear,
    isDraft,
    pricingData,
    pricingSummary,
    prevTabBasic,
    setPrevTabBasic,
    refetchEntry,
  };
}
