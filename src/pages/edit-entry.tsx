import { UnileverHeader } from "@/components/unilever-header";
import { StatusFlow } from "@/components/status-flow";
import { TOP_CHANNELS as STATIC_TOP_CHANNELS, MT_SUB_CHANNELS as STATIC_MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { PeoplePicker } from "@/components/people-picker";
import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { useReferenceData, type ChannelDef } from "@/controllers/useReferenceData";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useAuditLogs } from "@/controllers/useAuditLogs";
import { addDays, formatDateDisplay } from "@/lib/date-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ArrowLeft, Loader2, Save, Lock, Check, Globe, Building2, Radio, AlertTriangle, IndianRupee, LoaderCircle, Edit2, X, Info, MapPin } from "lucide-react";
import GeographyDepot from "@/components/ui/geography_depot";
import PricingData from "@/components/ui/pricing_tab";
import { useEffect, useState, useMemo, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import SourcingMatrix from "@/components/ui/sourcing_matrix";
import { ColPillProps, FormField, getAvailableDepots, getStatusVariant, ReadOnlyField, sortChannels } from "@/helpers/edit-entry/edit-entry-helper";
import { ConfirmDialog } from "@/components/edit-entry/confirmDialog";
import { SaveAsDraftButton } from "@/components/edit-entry/saveAsDraftButton";
import { useParams } from "wouter";
import { TAB_CONFIG } from "@/lib/constants";

function getClusterById(clusterId: number, clusters: any[]) {
  return clusters.find(c => c.cluster_id === clusterId);
}

function collectGeosAndDepots(
  sourcingMatrix: any[],
  selectedGeo: string[],
  clusters: any[]
) {
  const DEPOT_KEY_SEPARATOR = "::";
  const geos = new Set<string>();
  const depots = new Set<string>();

  sourcingMatrix.forEach(item => {
    const cluster = getClusterById(item.cluster_id, clusters);
    if (!cluster || !selectedGeo.includes(cluster.cluster_name)) return;

    geos.add(cluster.cluster_name);

    item.depots?.forEach((depot: any) => {
      const depotObj = cluster.depots?.find(
        (d: { depot_id: any; }) => d.depot_id === depot.depot_id
      );
      if (depotObj) {
        const prefixedKey = `${cluster.cluster_name}${DEPOT_KEY_SEPARATOR}${depotObj.depot_code}`;
        depots.add(prefixedKey);
      }
    });
  });

  return { geos, depots };
}

function getAllAvailableDepots(selectedGeo: string[], clusters: any[]) {
  const DEPOT_KEY_SEPARATOR = "::";
  const allDepots = new Set<string>();

  selectedGeo.forEach(geoName => {
    const cluster = clusters.find(c => c.cluster_name === geoName);
    cluster?.depots?.forEach((d: any) => {
      const prefixedKey = `${geoName}${DEPOT_KEY_SEPARATOR}${d.depot_code}`;
      allDepots.add(prefixedKey);
    });
  });

  return allDepots;
}

function areAllDepotsSelected(
  selected: Set<string>,
  available: Set<string>
) {
  if (selected.size !== available.size) return false;
  return Array.from(selected).every(d => available.has(d));
}

export function getAuditActionDescription(type: string): string {
  const descriptions: Record<string, string> = {
    sourcing_matrix_depot_added: "added Depot to Sourcing Matrix",
    sourcing_matrix_depot_removed: "removed Depot from Sourcing Matrix",
    distribution_channel_added: "added Distribution Channel",
    distribution_channel_removed: "removed Distribution Channel",
    distribution_depot_added: "added Distribution Depot",
    distribution_depot_removed: "removed Distribution Depot",
    sourcing_matrix: "updated the Sourcing Matrix",
    distribution: "updated the Distribution",
    end_date: "changed the End Date",
    start_date: "changed the Start Date",
    network_change_date: "changed the Network Change Date",
    status: "changed the Status",
    draft_saved: "Saved Draft",
    assigned_person_email: "changed the Assigned Person",
    assigned_person: "changed the Assigned Person",
  };
  return descriptions[type] || type;
}

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor(diff / (1000 * 60));

  if (days > 7) {
    const options = {
      day: "numeric" as const,
      month: "short" as const,
    } as any;
    if (date.getFullYear() !== now.getFullYear()) {
      options.year = "numeric";
    }
    return date.toLocaleDateString("en-GB", options);
  }
  if (days > 0) return days === 1 ? "yesterday" : `${days} days ago`;
  if (hours > 0) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  if (minutes > 0) return minutes === 1 ? "a minute ago" : `${minutes} minutes ago`;
  return "just now";
}

function renderPresentableValue(value: any): React.ReactNode {
  if (value === null || value === undefined) {
    return "—";
  }

  // Try to parse as JSON if it looks like JSON
  if (typeof value === "string" && (value.startsWith("[") || value.startsWith("{"))) {
    try {
      const parsed = JSON.parse(value);

      // Handle distribution data
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].cluster && parsed[0].channels) {
        return (
          <div className="space-y-2">
            {parsed.map((item: any, idx: number) => (
              <div key={item.cluster} className="border-l-2 border-gray-300 dark:border-gray-600 pl-3">
                <p className="font-semibold text-xs mb-1">{item.cluster}</p>
                <p className="text-xs mb-1">
                  <span className="font-semibold">Depots:</span> {Array.isArray(item.depots) ? item.depots.join(", ") : item.depots}
                </p>
                <p className="text-xs">
                  <span className="font-semibold">Channels:</span> {Array.isArray(item.channels) ? item.channels.join(", ") : item.channels}
                </p>
              </div>
            ))}
          </div>
        );
      }

      // Handle sourcing matrix data
      if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].cluster && parsed[0].depots && !parsed[0].channels) {
        return (
          <div className="space-y-2">
            {parsed.map((item: any, idx: number) => (
              <div key={item.cluster} className="border-l-2 border-gray-300 dark:border-gray-600 pl-3">
                <p className="font-semibold text-xs mb-1">{item.cluster}</p>
                <p className="text-xs">
                  <span className="font-semibold">Depots:</span> {Array.isArray(item.depots) ? item.depots.join(", ") : item.depots}
                </p>
              </div>
            ))}
          </div>
        );
      }

      // For other arrays and objects, show formatted JSON
      return (
        <pre className="overflow-x-auto bg-gray-100 dark:bg-gray-800 p-2 rounded text-xs whitespace-pre-wrap break-words">
          {JSON.stringify(parsed, null, 2)}
        </pre>
      );
    } catch {
      return value;
    }
  }

  return String(value);
}

function renderChangeDetails(change: any) {
  if (change.type.includes("added")) {
    return (
      <div className="bg-green-50 dark:bg-green-950/20 p-3 rounded text-sm border border-green-200 dark:border-green-900/30">
        <p className="text-xs text-green-700 dark:text-green-400 mb-2">Added:</p>
        <div className="text-green-700 dark:text-green-400 text-xs">
          {renderPresentableValue(change.new_value)}
        </div>
      </div>
    );
  }
  if (change.type.includes("removed")) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded text-sm border border-red-200 dark:border-red-900/30">
        <p className="text-xs text-red-700 dark:text-red-400 mb-2">Removed:</p>
        <div className="text-red-700 dark:text-red-400 text-xs">
          {renderPresentableValue(change.old_value)}
        </div>
      </div>
    );
  }
  else {
    return (
      <div className="bg-gray-50 dark:bg-gray-900/30 p-3 rounded text-sm space-y-3">
        <div className="flex gap-4">
          <div className="flex-1">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-semibold">From:</p>
            <div className="text-gray-600 dark:text-gray-400 text-xs">
              {renderPresentableValue(change.old_value)}
            </div>
          </div>
          <div className="text-gray-400 text-lg flex-shrink-0 mt-4">→</div>
          <div className="flex-1">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-semibold">To:</p>
            <div className="text-gray-600 dark:text-gray-400 text-xs">
              {renderPresentableValue(change.new_value)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const getEditRestrictionMessage = (isViewer: boolean) =>
  isViewer ? "Viewers cannot edit entries"
    : "You don't have permission to edit this entry";

const getTooltip = (canEditEntry: boolean) =>
  canEditEntry ? false : undefined;

const readOnlyClass = (isReadOnly: boolean) =>
  isReadOnly ? "opacity-50 cursor-not-allowed"
    : "cursor-pointer";

const conditionString = (condition: boolean, string1: string, string2: string) =>
  condition ? string1 : string2;

const networkChangeHint = (form: any) => form.cbuCreatedDate ? `Auto-calculated: CBU date + 15 days. Min: ${formatDateDisplay(addDays(form.cbuCreatedDate, 1))}` : undefined;

const startDateHint = (form: any) => form.networkChangeDate ? `Must be on or before change date: ${formatDateDisplay(form.networkChangeDate)}` : undefined;

const endDateHint = (form: any) => form.startDate ? `Must be on or after start date: ${formatDateDisplay(form.startDate)}` : undefined

function chooseResponse(length: any, data1: any, data2: any) {
  if (length > 0) {
    return data1;
  }
  return data2;
}

export default function EditEntry() {

  const params = useParams<{ id: string }>();
  const cbuId = params.id;

  const {
    clusters: apiClusters,
    geographyDepotMap: apiGeographyDepotMap,
    topChannels: apiTopChannels,
    mtSubChannels: apiMtSubChannels,
    leafChannels: apiLeafChannels,
    depots: apiDepots,
    channels,
  } = useReferenceData();

  const { userDataFinal } = useUserManagementEntries();
  const { userData } = useNetworkEntries();

  const { toast } = useToast();

  const CLUSTERS = apiClusters;
  const totalDepots = apiDepots.length;
  const GEOGRAPHY_DEPOT_MAP = apiGeographyDepotMap;

  // Use API channel data if available, fallback to static
  const TOP_CHANNELS: ChannelDef[] = chooseResponse(apiTopChannels.length > 0, apiTopChannels, STATIC_TOP_CHANNELS);
  const MT_SUB_CHANNELS: ChannelDef[] = chooseResponse(apiMtSubChannels.length > 0, apiMtSubChannels, STATIC_MT_SUB_CHANNELS);
  const LEAF_CHANNELS: ChannelDef[] = chooseResponse(apiLeafChannels.length > 0, apiLeafChannels, [...TOP_CHANNELS, ...MT_SUB_CHANNELS]);

  const {
    entry, form, isLoading, activeTab, setActiveTab,
    showConfirmDialog, setShowConfirmDialog,
    updateField, toggleArrayItem,
    toggleGeoChannel, toggleAllGeoChannels, toggleColumnChannel, toggleAllColumnsAllGeos,
    toggleAllClusters,
    handleSubmit, handleConfirmSubmit, handleAssigneeSubmit, isPending, navigate,
    selectedGeo, selectedDepotKeys, selectedDepots, channelMapping,
    allClustersSelected,
    selectedLeafCount,
    computedYear, pricingData,
  } = useNetworkEntryForm({
    geographyDepotMap: GEOGRAPHY_DEPOT_MAP,
    topChannels: TOP_CHANNELS,
    mtSubChannels: MT_SUB_CHANNELS,
    clusters: CLUSTERS,
    channelsData: channels,
  });

  const { auditLogs, isLoading: auditLoading } = useAuditLogs(cbuId || undefined);

  const [sourcingMode, setSourcingMode] = useState<"decentralized" | "centralized">("decentralized");
  const [centralizedGeo, setCentralizedGeo] = useState<string[]>([]);
  const [centralizedDepots, setCentralizedDepots] = useState<string[]>([]);
  const [showSourcingAllDialog, setShowSourcingAllDialog] = useState(false);
  const [lastSelectedGroup, setLastSelectedGroup] = useState<string[]>([]);
  const [distributionTab, setDistributionTab] = useState<"geo-depot" | "geo-channel" | "summary">("geo-depot");
  const [initialAssignedPerson, setInitialAssignedPerson] = useState<string | null>(null);
  const [isSourcingMatrixInitialized, setIsSourcingMatrixInitialized] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(true);
  const [originalFormData, setOriginalFormData] = useState<any>(null);

  // Check if distribution and sourcing tabs should be disabled based on network status
  const isDistributionSourcingDisabled = entry?.networkStatus === "Stock Movement Initiated";

  const isAssignedPersonChanged = initialAssignedPerson !== form?.assignedPerson && form?.assignedPerson;

  const isViewer = (): boolean => {
    return userData?.data?.roles?.some(
      (role: any) => role.role_name === "Viewer"
    ) ?? false;
  };

  const isSuperUser = (): boolean => {
    return userData?.data?.roles?.some(
      (role: any) => role.role_name === "Super User"
    ) ?? false;
  };

  const isUserAssignedToCBU = (): boolean => {
    if (!entry?.assignedPerson) return false;
    return entry.assignedPerson === userData?.data?.full_name;
  };

  const isBGLeadForEntry = (): boolean => {
    const entryBg = entry?.bg;
    if (!entryBg) return false;
    return userData?.data?.business_groups?.some(
      (group: any) => group.bg_lead === true && group.bg === entryBg
    ) ?? false;
  };

  const canEditEntry = (): boolean => {
    // Viewers cannot edit
    if (isViewer()) return false;
    // Enable if user is assigned to CBU, BG lead, or super user
    return isUserAssignedToCBU() || isBGLeadForEntry() || isSuperUser();
  };

  useEffect(() => {
    if (entry?.assignedPerson && initialAssignedPerson === null) {
      setInitialAssignedPerson(entry.assignedPerson);
    }
  }, [entry?.assignedPerson, initialAssignedPerson]);

  // Store original form data for reverting changes
  useEffect(() => {
    if (form && !originalFormData) {
      setOriginalFormData(structuredClone(form));
    }
  }, [form, originalFormData]);

  // Handle restore on cancel
  const handleCancel = () => {
    if (originalFormData && form) {
      // Restore all form fields to original values
      (Object.keys(originalFormData) as Array<keyof typeof originalFormData>).forEach(key => {
        updateField(key, originalFormData[key]);
      });
    }
    setIsReadOnly(true);
  };

  // Handle entering edit mode
  const handleEnterEditMode = () => {
    setIsReadOnly(false);
  };

  // Initialize sourcing matrix from entry data

  useEffect(() => {
    if (isSourcingMatrixInitialized || !entry || selectedGeo.length === 0) {
      return;
    }

    try {
      const sourcingMatrix = (entry as any)?.sourcingMatrix;

      if (!Array.isArray(sourcingMatrix) || sourcingMatrix.length === 0) {
        setSourcingMode("decentralized");
        setIsSourcingMatrixInitialized(true);
        return;
      }

      const { geos, depots } = collectGeosAndDepots(
        sourcingMatrix,
        selectedGeo,
        CLUSTERS
      );

      if (geos.size === 0 || depots.size === 0) {
        setSourcingMode("decentralized");
        setIsSourcingMatrixInitialized(true);
        return;
      }

      // Compare only against depots selected in the Distribution tab
      if (areAllDepotsSelected(depots, new Set(filteredSelectedDepots))) {
        setSourcingMode("decentralized");
      } else {
        setSourcingMode("centralized");
        setCentralizedGeo([...geos]);
        setCentralizedDepots([...depots]);
      }

      setIsSourcingMatrixInitialized(true);
    } catch (error) {
      console.error("Failed to initialize sourcing matrix:", error);
      setIsSourcingMatrixInitialized(true);
    }
  }, [isSourcingMatrixInitialized, entry, selectedGeo, CLUSTERS]);

  const handleAssignPerson = () => {
    if (!form?.assignedPerson) {
      toast({
        title: "No person assigned",
        description: "Please select a person first",
        variant: "destructive",
      });
      return;
    }

    const selectedUser = userDataFinal.find((u: any) => u.full_name === form.assignedPerson);
    const assignedPersonName = form.assignedPerson;
    const assignedPersonEmail = selectedUser?.email || "N/A";

    handleAssigneeSubmit(assignedPersonName, assignedPersonEmail);
  };

  const handleConfirmActivate = () => {
    // Pass sourcing configuration to handleConfirmSubmit
    handleConfirmSubmit(apiClusters, sourcingMode, centralizedGeo, filteredCentralizedDepots);
  };

  const availableDepotsForSelectedGeo = getAvailableDepots(selectedGeo, CLUSTERS);
  const filteredSelectedDepots = selectedDepotKeys.filter(depotKey => availableDepotsForSelectedGeo.includes(depotKey));

  // Show only the depots selected in the Distribution tab
  const depotsForSourcingMatrix = filteredSelectedDepots;

  // Filter centralized depots to only those from selected geographies
  const DEPOT_KEY_SEPARATOR = "::";
  const filteredCentralizedDepots = centralizedDepots.filter(depotKey => {
    // Extract geography from the prefixed key
    const parts = depotKey.split(DEPOT_KEY_SEPARATOR);
    if (parts.length < 2) return false; // Not a prefixed key, filter out
    const geo = parts[0];
    return selectedGeo.includes(geo);
  });

  // Calculate all depots across all clusters
  const allDepotsAcrossAllClusters = CLUSTERS.flatMap((cluster: any) =>
    (cluster.depots || []).map((d: any) => `${cluster.cluster_name}::${d.depot_code}`)
  );

  // Check if ALL depots (with proper keys) are selected across all clusters
  const areAllDepotsAcrossAllClustersSelected =
    allDepotsAcrossAllClusters.length > 0 &&
    allDepotsAcrossAllClusters.every((depotKey: string) =>
      selectedDepotKeys.includes(depotKey)
    );

  // "All Depots" is checked ONLY if all clusters AND all depots are selected
  const isAllAvailableDepotsSelected = allClustersSelected && areAllDepotsAcrossAllClustersSelected;

  // Custom handler to toggle all depots across all clusters
  const handleToggleAllDepots = () => {
    if (isAllAvailableDepotsSelected) {
      // Deselect all depots and all clusters
      allDepotsAcrossAllClusters.forEach((depotKey: string) => {
        if (selectedDepotKeys.includes(depotKey)) {
          toggleArrayItem("depot", depotKey);
        }
      });
      // Also deselect all clusters
      CLUSTERS.forEach((cluster: any) => {
        if (selectedGeo.includes(cluster.cluster_name)) {
          toggleArrayItem("geography", cluster.cluster_name);
        }
      });
    } else {
      // Select all clusters first
      CLUSTERS.forEach((cluster: any) => {
        if (!selectedGeo.includes(cluster.cluster_name)) {
          toggleArrayItem("geography", cluster.cluster_name);
        }
      });
      // Then select all depots
      allDepotsAcrossAllClusters.forEach((depotKey: string) => {
        if (!selectedDepotKeys.includes(depotKey)) {
          toggleArrayItem("depot", depotKey);
        }
      });
    }
  };

  const handleDistributionTabChange = (nextTab: string) => {
    if (nextTab !== "geo-depot" && nextTab !== "geo-channel" && nextTab !== "summary") {
      return;
    }

    // Allow tab switching in both read-only and edit modes
    // Just skip validation in read-only mode
    if (isReadOnly) {
      setDistributionTab(nextTab);
      return;
    }

    if (nextTab === "geo-channel") {
      const invalidGeo = selectedGeo.find(geo => {
        const cluster = CLUSTERS.find((c: any) => (c.cluster_name ?? c.name) === geo);
        const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];
        const hasDepotSelected = clusterDepots.some((dep: any) => {
          const geoDepotKey = `${geo}::${dep}`;
          return selectedDepotKeys.includes(geoDepotKey) || selectedDepots.includes(dep);
        });
        return !hasDepotSelected;
      });
      if (invalidGeo) {
        toast({
          title: "Missing depots for selected geography",
          description: "One or more selected geographies have no selected depots. Please choose depots first on the Geo → Depot tab.",
          variant: "destructive",
        });
        return;
      }
    }

    if (nextTab === "summary") {
      const invalidGeo = selectedGeo.find(geo => {
        const geoChannels = channelMapping[geo] || [];
        return geoChannels.length === 0;
      });
      if (invalidGeo) {
        toast({
          title: "Missing channels for selected geography",
          description: "One or more selected geographies have no selected channel. Please choose channel first on the Geo → Channel tab.",
          variant: "destructive",
        });
        return;
      }
    }

    setDistributionTab(nextTab);
  };

  useEffect(() => {
    // Show dialog whenever all selectable depots are selected in centralized mode
    if (sourcingMode !== "centralized" || selectedGeo.length === 0 || depotsForSourcingMatrix.length === 0) return;
    // Check if ALL depots that can be selected in the sourcing matrix are selected
    const allSelectableDepotsSelected = depotsForSourcingMatrix.every(d => filteredCentralizedDepots.includes(d));
    if (allSelectableDepotsSelected) setShowSourcingAllDialog(true);
  }, [centralizedGeo, filteredCentralizedDepots, sourcingMode, selectedGeo, depotsForSourcingMatrix]);

  const toggleCentralizedGeo = (geoName: string) => {
    setCentralizedGeo(prev => {
      const next = prev.includes(geoName) ? prev.filter(g => g !== geoName) : [...prev, geoName];
      // remove depots belonging to this geo if geo was deselected
      if (prev.includes(geoName)) {
        removeCentralizedDepotsForGeo(geoName);
      }
      return next;
    });
  };

  const removeCentralizedDepotsForGeo = (geoName: string) => {
    const DEPOT_KEY_SEPARATOR = "::";
    setCentralizedDepots(d => d.filter(dep => !dep.startsWith(geoName + DEPOT_KEY_SEPARATOR)));
  };

  const toggleCentralizedDepot = (depotKey: string) => {
    // Only allow toggling depots that were selected in the Distribution tab
    if (!filteredSelectedDepots.includes(depotKey)) {
      return; // Ignore attempts to toggle depots not in the distribution selection
    }

    setCentralizedDepots(prev => {
      const isAdding = !prev.includes(depotKey);
      if (isAdding) {
        // Track this single depot as a group of 1
        setLastSelectedGroup([depotKey]);
      }
      return isAdding ? [...prev, depotKey] : prev.filter(d => d !== depotKey);
    });
  };

  // Toggle all depots for a geography at once (via "All" checkbox)
  // Only toggles depots that were selected in the Distribution tab
  const toggleAllDepotsInGeo = (depotKeys: string[]) => {
    // Filter to only include depots that are in the selected depots from distribution tab
    const validDepotsToToggle = depotKeys.filter(depotKey =>
      filteredSelectedDepots.includes(depotKey)
    );

    if (validDepotsToToggle.length === 0) return; // No valid depots to toggle

    setCentralizedDepots(prev => {
      const allSelected = validDepotsToToggle.every(d => prev.includes(d));
      // Track the entire group that was toggled
      setLastSelectedGroup(validDepotsToToggle);
      if (allSelected) {
        // Deselecting all - remove them
        return prev.filter(d => !validDepotsToToggle.includes(d));
      } else {
        // Selecting all - add the ones not already there
        const newDepots = [...prev];
        validDepotsToToggle.forEach(d => {
          if (!newDepots.includes(d)) newDepots.push(d);
        });
        return newDepots;
      }
    });
  };

  const handleSourcingModeChange = (mode: "decentralized" | "centralized") => {
    setSourcingMode(mode);
    setLastSelectedGroup([]);
    if (mode === "centralized") {
      setCentralizedGeo([]);
      setCentralizedDepots([]);
    }
  };

  const toNullableString = (value?: number | null) =>
    value == null ? null : String(value);

  const handleSubmitWithValidation = (e: React.FormEvent | React.MouseEvent) => {
    e.preventDefault();

    // Validate depots for all selected geographies
    const invalidDepotGeo = selectedGeo.find(geo => {
      const cluster = CLUSTERS.find((c: any) => (c.cluster_name ?? c.name) === geo);
      const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];
      const hasDepotSelected = clusterDepots.some((dep: any) => {
        const geoDepotKey = `${geo}::${dep}`;
        return selectedDepotKeys.includes(geoDepotKey) || selectedDepots.includes(dep);
      });
      return !hasDepotSelected;
    });

    if (invalidDepotGeo) {
      toast({
        title: "Missing depots for selected geography",
        description: "One or more selected geographies have no selected depots. Please choose depots first on the Geo → Depot tab.",
        variant: "destructive",
      });
      return;
    }

    // Validate channels for all selected geographies
    const invalidChannelGeo = selectedGeo.find(geo => {
      const geoChannels = channelMapping[geo] || [];
      return geoChannels.length === 0;
    });

    if (invalidChannelGeo) {
      toast({
        title: "Missing channels for selected geography",
        description: "One or more selected geographies have no selected channel. Please choose channel first on the Geo → Channel tab.",
        variant: "destructive",
      });
      return;
    }
    // All validations passed, proceed with original handleSubmit
    handleSubmit(e);
  };

  // Memoized helper for channel state calculation
  const allMtSubCodes = useMemo(() => MT_SUB_CHANNELS.map(c => c.code), []);

  const colState = useCallback((code: string): boolean | "indeterminate" => {
    const codes = code === "MT" ? allMtSubCodes : [code];
    const all = selectedGeo.every(g => codes.every(c => (channelMapping[g] || []).includes(c)));
    const some = selectedGeo.some(g => codes.some(c => (channelMapping[g] || []).includes(c)));
    const checkSelectedGeo = some ? "indeterminate" : false
    return all ? true : checkSelectedGeo;
  }, [selectedGeo, channelMapping, allMtSubCodes]);

  const allColState = useMemo((): boolean | "indeterminate" => {
    const leafCodes = LEAF_CHANNELS.map(c => c.code);
    const all = selectedGeo.every(g => leafCodes.every(c => (channelMapping[g] || []).includes(c)));
    const some = selectedGeo.some(g => leafCodes.some(c => (channelMapping[g] || []).includes(c)));
    const checkSelectedGeo = some ? "indeterminate" : false
    return all ? true : checkSelectedGeo;
  }, [selectedGeo, channelMapping, LEAF_CHANNELS]);

  // Pill component for column header toggles
  const ColPill = useCallback(({ label, state }: ColPillProps) => {
    let stateClasses: string;
    if (state === true) {
      stateClasses = "bg-[#00b0d7] border-[#00b0d7] text-white";
    } else if (state === "indeterminate") {
      stateClasses = "bg-[#00b0d7]/10 border-[#00b0d7]/30 text-[#00b0d7]";
    } else {
      stateClasses = "bg-white border-border text-muted-foreground hover:border-[#00b0d7]/40";
    }
    return (
      <div className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-all ${stateClasses}`}>
        {label}
      </div>
    );
  }, []);

  const closeCentralizeSelectionDialogue = () => {
    setShowSourcingAllDialog(false);
    // Deselect the last selected group of depots
    if (lastSelectedGroup.length > 0) {
      setCentralizedDepots(prev => prev.filter(d => !lastSelectedGroup.includes(d)));
      setLastSelectedGroup([]);
    }
    setActiveTab("sourcing");
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <UnileverHeader />
        <main className="max-w-[1200px] mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-screen">
            <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
          </div>
        </main>
      </div>
    );
  }

  if (!entry || !form) {
    return (
      <div className="min-h-screen bg-background">
        <UnileverHeader />
        <main className="max-w-[1200px] mx-auto px-6 py-8">
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Entry not found</p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/dashboard")}>
              Back to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <UnileverHeader />

      <main className="max-w-[1200px] mx-auto px-6 py-6">
        <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl font-bold" data-testid="text-edit-title">
                  {entry.materialDescription || entry.cbuCode || "Edit Entry"}
                </h1>
                <Badge variant={getStatusVariant(entry.networkStatus)} data-testid="badge-edit-status">
                  {entry.networkStatus || "Draft"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                CBU Code: <span className="font-mono">{entry.cbuCode}</span>
                {entry.assignedPerson && (
                  <span className="ml-3">Assigned to: <span className="font-medium text-foreground">{entry.assignedPerson}</span></span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {(() => {
              const isRestrictedStatus = entry?.networkStatus === "Stock Movement Initiated" || entry?.networkStatus === "Network transition complete";
              const showEditButton = isReadOnly && !isRestrictedStatus;
              const showEditActions = !isReadOnly && !isRestrictedStatus;

              if (showEditButton) {
                return (
                  <TooltipProvider>
                    <Tooltip open={getTooltip(canEditEntry())}>
                      <TooltipTrigger asChild>
                        <Button
                          onClick={handleEnterEditMode}
                          data-testid="button-edit"
                          className="gap-2"
                          disabled={!canEditEntry()}
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </Button>
                      </TooltipTrigger>
                      {!canEditEntry() && (
                        <TooltipContent side="bottom">
                          {getEditRestrictionMessage(isViewer())}
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </TooltipProvider>
                );
              }

              if (showEditActions) {
                return (
                  <>
                    <Button variant="outline" onClick={handleCancel} data-testid="button-cancel" className="gap-2">
                      <X className="h-4 w-4" />
                      Cancel
                    </Button>
                    <SaveAsDraftButton
                      cbuId={cbuId}
                      form={form}
                      entry={entry}
                      selectedDepots={selectedDepots}
                      selectedGeo={selectedGeo}
                      channelMapping={channelMapping}
                      apiClusters={CLUSTERS}
                      channelsData={channels}
                      onSuccess={() => navigate("/dashboard")}
                      sourcingMode={sourcingMode}
                      centralizedGeo={centralizedGeo}
                      centralizedDepots={centralizedDepots}
                    />
                    <Button onClick={handleSubmitWithValidation} disabled={isPending} data-testid="button-save" className="gap-2">
                      {isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4" />}
                      {conditionString(entry.networkStatus === "Draft", "Submit & Activate", "Save Changes")}
                    </Button>
                  </>
                );
              }

              return null;
            })()}
          </div>
        </div>

        <StatusFlow currentStatus={entry.networkStatus} />

        <div className="flex items-center gap-2 mb-5 px-1">
          <Lock className="h-3.5 w-3.5 text-muted-foreground" />
          <p className="text-xs text-muted-foreground">
            {isReadOnly ? (
              <>Click the <strong>Edit</strong> button to modify this entry. Fields sourced directly from data are read-only.</>
            ) : (
              <>Fields sourced directly from data are read-only. Only manually entered fields can be edited.</>
            )}
          </p>
        </div>

        <form onSubmit={handleSubmitWithValidation}>
          <Tabs value={activeTab} onValueChange={(value) => {
            setActiveTab(value);
          }} className="w-full">
            <TabsList
              className="w-full flex flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar mb-4 sm:mb-6 bg-muted/50 p-1 rounded-md"
              data-testid="tabs-edit"
            >
              {TAB_CONFIG.map(({ value, label, icon: Icon }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  data-testid={`tab-${value}`}
                  className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
                >
                  <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{label[0]}</span>
                  {label[1] && (
                    <span className="hidden sm:inline"> {label[1]}</span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="basic" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Identification</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ReadOnlyField label="CBU Code / Material ID" value={form.cbuCode} testId="input-cbu-code" />
                    <ReadOnlyField label="Material Description" value={form.materialDescription} testId="input-material-description" />
                    <ReadOnlyField label="Annexure Number" value={form.annexureNumber} testId="input-annexure-number" />
                    <ReadOnlyField label="Type of Network / Annexure" value={form.typeOfNetwork} testId="input-type-of-network" />
                    <ReadOnlyField label="Copy from Existing CBU" value={form.copyCbu} testId="input-copy-cbu" />
                    <button
                      type="button"
                      className="flex items-center gap-2 mb-5 px-1 cursor-pointer text-xs text-blue-700 underline bg-transparent p-0"
                      onClick={() => setActiveTab("price")}
                    >
                      See Pricing Matrix
                    </button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Dates & Timeline</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ReadOnlyField label="CBU Created Date" value={formatDateDisplay(form.cbuCreatedDate)} testId="input-cbu-created-date" />
                    <ReadOnlyField label="Year (auto-calculated)" value={toNullableString(computedYear)} testId="input-year" />
                    <ReadOnlyField label="Network Status (calculated)" value={form.networkStatus} testId="input-network-status" />
                    <FormField label="Assigned Person">
                      <PeoplePicker
                        value={form.assignedPerson}
                        onChange={(val) => {
                          updateField("assignedPerson", val);
                        }}
                        testId="input-assigned-person"
                        disabled={isReadOnly || entry.networkStatus !== "Draft"}
                        businessGroup={form.bg}
                      />
                      {isAssignedPersonChanged && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleAssignPerson}
                          className="mt-2 w-full"
                          data-testid="button-assign-person"
                          disabled={isReadOnly}
                        >
                          Assign Person
                        </Button>
                      )}
                    </FormField>
                    <FormField label="Network Change Date" hint={networkChangeHint(form)}>
                      <Input
                        type="date"
                        value={form.networkChangeDate || ""}
                        min={form.cbuCreatedDate ? addDays(form.cbuCreatedDate, 1) : undefined}
                        onChange={e => updateField("networkChangeDate", e.target.value)}
                        data-testid="input-network-change-date"
                        disabled={isReadOnly || entry.networkStatus === "Stock Movement Initiated"}
                      />
                    </FormField>
                    <FormField label="Start Date" hint={startDateHint(form)}>
                      <Input
                        type="date"
                        value={form.startDate || ""}
                        max={form.networkChangeDate || undefined}
                        onChange={e => updateField("startDate", e.target.value)}
                        data-testid="input-start-date"
                        disabled={isReadOnly || entry.networkStatus === "Stock Movement Initiated"}
                      />
                    </FormField>
                    <FormField label="End Date" hint={endDateHint(form)}>
                      <Input
                        type="date"
                        value={form.endDate || ""}
                        min={form.startDate || undefined}
                        onChange={e => updateField("endDate", e.target.value)}
                        data-testid="input-end-date"
                        disabled={isReadOnly || entry.networkStatus === "Stock Movement Initiated"}
                      />
                    </FormField>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="product" className="mt-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Product Classification</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ReadOnlyField label="Basepack" value={form.basepack} testId="input-basepack" />
                    <ReadOnlyField label="Basepack Description" value={form.basepackDescription} testId="input-basepack-description" />
                    <ReadOnlyField label="BG" value={form.bgDescription || form.bg} testId="input-bg" />
                    <ReadOnlyField label="Profit Centre" value={form.profitCentre} testId="input-profit-centre" />
                    <ReadOnlyField label="Sales Category" value={form.salesCategoryDescription || form.salesCategory} testId="input-sales-category" />
                    <ReadOnlyField label="Small C" value={form.smallC} testId="input-small-c" />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-4">
                    <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Brand & References</h3>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ReadOnlyField label="Brand" value={form.brandName || form.brand} testId="input-brand" />
                    <ReadOnlyField label="Format" value={form.format} testId="input-format" />
                    {(() => {
                      const isRelaunchCBU = form?.typeOfNetwork?.startsWith("REL-") || entry?.network_type_code?.startsWith("REL-");
                      const hasPredecessors = Array.isArray(entry?.list_predecessors) && entry.list_predecessors.length > 0;

                      const handlePredecessorChange = (value: string) => {
                        updateField("predecessorCode", value);
                        updateField("copyCbu", value);
                      };

                      if (isRelaunchCBU && !isReadOnly) {
                        return (
                          <FormField label="Predecessor Code">
                            <Select value={form.predecessorCode || ""} onValueChange={handlePredecessorChange}>
                              <SelectTrigger data-testid="select-predecessor-code">
                                <SelectValue placeholder="Select predecessor code" />
                              </SelectTrigger>
                              <SelectContent>
                                {hasPredecessors ? (
                                  entry.list_predecessors?.map((code: string) => (
                                    <SelectItem key={code} value={code}>
                                      {code}
                                    </SelectItem>
                                  ))
                                ) : (
                                  form.predecessorCode && (
                                    <SelectItem key={form.predecessorCode} value={form.predecessorCode}>
                                      {form.predecessorCode}
                                    </SelectItem>
                                  )
                                )}
                              </SelectContent>
                            </Select>
                          </FormField>
                        );
                      }
                      return <ReadOnlyField label="Predecessor Code" value={form.predecessorCode} testId="input-predecessor-code" />;
                    })()}
                    <ReadOnlyField label="Successor Code" value={form.successorCode} testId="input-successor-code" />
                    <ReadOnlyField label="Header Code" value={form.headerCode} testId="input-header-code" />
                    <ReadOnlyField label="CSD Index No." value={form.csdIndexNo} testId="input-csd-index" />
                    <FormField label="FTR Images Link">
                      <Input value={form.ftrImagesLink || ""} onChange={e => updateField("ftrImagesLink", e.target.value)} placeholder="Enter FTR images link" data-testid="input-ftr-link" disabled={isReadOnly || entry.networkStatus === "Stock Movement Initiated"} />
                    </FormField>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="dimensions" className="mt-0">
              <Card>
                <CardHeader className="pb-4">
                  <h3 className="text-sm font-semibold text-[#0d8ecf] dark:text-[#4db8e8]">Dimensions & Packaging</h3>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <ReadOnlyField label="Case Config" value={form.caseConfig} testId="input-case-config" />
                    <ReadOnlyField label="EAN" value={form.ean} testId="input-ean" />
                    <ReadOnlyField label="ITF" value={form.itf} testId="input-itf" />
                    <ReadOnlyField label="Net Weight (g)" value={toNullableString(form.netWeight)} testId="input-net-weight" />
                    <ReadOnlyField label="Gross Weight (g)" value={toNullableString(form.grossWeight)} testId="input-gross-weight" />
                    <ReadOnlyField label="Length (mm)" value={toNullableString(form.length)} testId="input-length" />
                    <ReadOnlyField label="Width (mm)" value={toNullableString(form.width)} testId="input-width" />
                    <ReadOnlyField label="Height (mm)" value={toNullableString(form.height)} testId="input-height" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="price" className="mt-0">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <IndianRupee className="h-4 w-4 text-[#00b0d7]" />
                      <p className="text-sm font-semibold">Price Lots</p>
                      <Badge variant="secondary" className="text-[10px] px-2">{pricingData.data.price_lots.length}</Badge>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Click a row to see applicability details</p>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  {
                    pricingData.data.price_lots.length > 0 ? (<PricingData data={pricingData} />) : (
                      <main className="flex items-center justify-center h-[calc(100vh-120px)]">
                        <h1 className="text-2xl font-semibold text-muted-foreground">Pricing data not available for this CBU</h1>
                      </main>
                    )
                  }
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="sourcing" className="mt-0">
              <SourcingMatrix
                sourcingMode={sourcingMode}
                selectedGeo={selectedGeo}
                centralizedGeo={centralizedGeo}
                selectedDepots={depotsForSourcingMatrix}
                centralizedDepots={filteredCentralizedDepots}
                handleSourcingModeChange={handleSourcingModeChange}
                toggleCentralizedDepot={toggleCentralizedDepot}
                toggleAllDepotsInGeo={toggleAllDepotsInGeo}
                toggleCentralizedGeo={toggleCentralizedGeo}
                clusters={CLUSTERS}
                isReadOnly={isReadOnly || isDistributionSourcingDisabled}
              />
            </TabsContent>

            <TabsContent value="distribution" className="mt-0">
              <Tabs value={distributionTab} onValueChange={handleDistributionTabChange} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="geo-depot" className="text-xs">
                    <Building2 className="h-3.5 w-3.5 mr-1.5" />
                    Geo → Depot
                  </TabsTrigger>
                  <TabsTrigger value="geo-channel" className="text-xs">
                    <Radio className="h-3.5 w-3.5 mr-1.5" />
                    Geo → Channel
                  </TabsTrigger>
                  <TabsTrigger value="summary" className="text-xs">
                    <Info className="h-3.5 w-3.5 mr-1.5" />
                    Summary
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="geo-depot" className="mt-0">
                  <Card data-testid="distribution-geography-depot">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-primary" />
                          <h3 className="text-sm font-semibold">Geography & Depots</h3>
                          <Badge variant="secondary" className="text-[10px]">{selectedGeo.length}/{CLUSTERS.length} geo</Badge>
                          <Badge variant="outline" className="text-[10px]">{selectedDepots.length}/{totalDepots} depots</Badge>
                        </div>
                        <div className="flex items-center gap-4">
                          <label className={`flex items-center gap-2 ${readOnlyClass(isReadOnly || isDistributionSourcingDisabled)}`} data-testid="toggle-all-clusters">
                            <Checkbox
                              checked={allClustersSelected}
                              onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : toggleAllClusters}
                              disabled={isReadOnly || isDistributionSourcingDisabled}
                            />
                            <span className="text-xs font-medium">All Clusters</span>
                          </label>
                          <label className={`flex items-center gap-2 ${readOnlyClass(isReadOnly || isDistributionSourcingDisabled)}`} data-testid="toggle-all-depots">
                            <Checkbox
                              checked={isAllAvailableDepotsSelected}
                              onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : handleToggleAllDepots}
                              disabled={isReadOnly || isDistributionSourcingDisabled}
                            />
                            <span className="text-xs font-medium">All Depots</span>
                          </label>
                        </div>
                      </div>
                    </CardHeader>
                    <GeographyDepot selectedGeo={selectedGeo} selectedDepotKeys={selectedDepotKeys} toggleArrayItem={toggleArrayItem} disabled={isReadOnly || entry.networkStatus === "Stock Movement Initiated"} />
                  </Card>
                </TabsContent>

                <TabsContent value="geo-channel" className="mt-0">
                  <Card data-testid="distribution-channel">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Radio className="h-4 w-4 text-primary" />
                          <h3 className="text-sm font-semibold">Channels by Geography</h3>
                          <Badge variant="secondary" className="text-[10px]">{selectedLeafCount} channel(s)</Badge>
                        </div>
                      </div>
                      {selectedGeo.length === 0 && (
                        <p className="text-xs text-muted-foreground mt-1">Select geographies in the "Geo → Depot" tab first to configure channels.</p>
                      )}
                    </CardHeader>
                    {selectedGeo.length > 0 && (
                      <CardContent className="pt-0 px-0" data-testid="checkboxes-channel">
                        <div className="overflow-auto max-h-[34.5rem]">
                          <table className="w-full text-xs border-separate border-spacing-0">
                            <thead className="sticky top-0 z-10">
                              {(() => {
                                return (
                                  <>
                                    {/* Row 1: Cluster label + top-level channel pills + MT group label + All pill */}
                                    <tr>
                                      <th className="text-left py-3 pl-6 pr-4 text-muted-foreground font-medium w-40 bg-white border-b border-border/60">
                                        Cluster
                                      </th>
                                      {TOP_CHANNELS.map(ch => (
                                        <th
                                          key={ch.code}
                                          onClick={() => toggleColumnChannel(ch.code)}
                                          data-testid={`toggle-col-${ch.code.toLowerCase()}`}
                                          className="text-center py-3 px-3 bg-white border-b border-border/60 cursor-pointer select-none"
                                        >
                                          <ColPill label={ch.code} state={colState(ch.code)} />
                                        </th>
                                      ))}
                                      {/* MT group header — label only, not a toggle */}
                                      <th
                                        colSpan={MT_SUB_CHANNELS.length + 1}
                                        className="text-center py-3 px-4 font-semibold text-[#00b0d7] bg-[#e6f7fb] border-b-2 border-[#00b0d7]/40"
                                      >
                                        MT
                                      </th>
                                      {/* All — toggles every channel for every geo */}
                                      <th
                                        onClick={() => toggleAllColumnsAllGeos()}
                                        data-testid="toggle-col-all"
                                        className="text-center py-3 px-3 bg-white border-b border-border/60 cursor-pointer select-none"
                                      >
                                        <ColPill label="All" state={allColState} />
                                      </th>
                                    </tr>
                                    {/* Row 2: MT sub-channel pills */}
                                    <tr>
                                      <th className="py-2 pl-6 bg-white border-b border-border/50" />
                                      {TOP_CHANNELS.map(ch => <th key={ch.code} className="py-2 px-3 bg-white border-b border-border/50" />)}
                                      {/* MT All pill */}
                                      <th
                                        onClick={() => toggleColumnChannel("MT")}
                                        data-testid="toggle-col-mt"
                                        className="text-center py-2 px-3 bg-[#e6f7fb] border-b border-border/50 cursor-pointer select-none"
                                      >
                                        <ColPill label="All" state={colState("MT")} />
                                      </th>
                                      {/* MT sub-channel pills */}
                                      {MT_SUB_CHANNELS.map(ch => (
                                        <th
                                          key={ch.code}
                                          onClick={() => toggleColumnChannel(ch.code)}
                                          data-testid={`toggle-col-${ch.code.toLowerCase().replaceAll(/\s/g, "-")}`}
                                          className="text-center py-2 px-3 bg-[#e6f7fb] border-b border-border/50 cursor-pointer select-none"
                                        >
                                          <ColPill label={ch.code} state={colState(ch.code)} />
                                        </th>
                                      ))}
                                      <th className="py-2 px-3 bg-white border-b border-border/50" />
                                    </tr>
                                  </>
                                );
                              })()}
                            </thead>
                            <tbody>
                              {selectedGeo.map((geo, idx) => {
                                const geoChannels = channelMapping[geo] || [];
                                const allGeoSelected = LEAF_CHANNELS.every(c => geoChannels.includes(c.code));
                                const mtSubCodes = MT_SUB_CHANNELS.map(c => c.code);
                                const geoMtAllSelected = mtSubCodes.every(c => geoChannels.includes(c));
                                const geoMtSomeSelected = mtSubCodes.some(c => geoChannels.includes(c));
                                const geoKey = geo.toLowerCase().replaceAll(/[\s-]+/g, "-");
                                return (
                                  <tr
                                    key={geo}
                                    className={`border-b border-border/30 transition-colors hover:bg-muted/20 ${idx % 2 === 0 ? "" : "bg-muted/10"}`}
                                    data-testid={`geo-channel-${geoKey}`}
                                  >
                                    {/* Cluster name */}
                                    <td className="py-3 pl-6 pr-4">
                                      <div className="flex items-center gap-1.5">
                                        <MapPin className="h-3 w-3 text-[#0d8ecf] shrink-0" />
                                        <span className="text-[13px] font-medium text-[#00b0d7] capitalize leading-tight">
                                          {geo.toLowerCase()}
                                        </span>
                                      </div>
                                    </td>
                                    {/* Top-level channels */}
                                    {TOP_CHANNELS.map(ch => (
                                      <td key={ch.code} className="text-center py-3 px-4">
                                        <Checkbox
                                          checked={geoChannels.includes(ch.code)}
                                          onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleGeoChannel(geo, ch.code)}
                                          data-testid={`checkbox-channel-${geoKey}-${ch.code.toLowerCase()}`}
                                          className="mx-auto"
                                          disabled={isReadOnly || isDistributionSourcingDisabled}
                                        />
                                      </td>
                                    ))}
                                    {/* MT All — selects/deselects all MT sub-channels for this geo */}
                                    <td className="text-center py-3 px-4 bg-[#f0fafd]">
                                      <Checkbox
                                        checked={geoMtAllSelected}
                                        data-state={geoMtSomeSelected && !geoMtAllSelected ? "indeterminate" : undefined}
                                        onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleGeoChannel(geo, "MT")}
                                        data-testid={`checkbox-channel-${geoKey}-mt`}
                                        className="mx-auto"
                                        disabled={isReadOnly || isDistributionSourcingDisabled}
                                      />
                                    </td>
                                    {/* MT sub-channels */}
                                    {MT_SUB_CHANNELS.map(ch => (
                                      <td key={ch.code} className="text-center py-3 px-4 bg-[#f0fafd]">
                                        <Checkbox
                                          checked={geoChannels.includes(ch.code)}
                                          onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleGeoChannel(geo, ch.code)}
                                          data-testid={`checkbox-channel-${geoKey}-${ch.code.toLowerCase().replaceAll(/\s/g, "-")}`}
                                          className="mx-auto"
                                          disabled={isReadOnly || isDistributionSourcingDisabled}
                                        />
                                      </td>
                                    ))}
                                    {/* All channels */}
                                    <td className="text-center py-3 px-4">
                                      <Checkbox
                                        checked={allGeoSelected}
                                        onCheckedChange={isReadOnly || isDistributionSourcingDisabled ? undefined : () => toggleAllGeoChannels(geo)}
                                        data-testid={`toggle-all-channels-${geoKey}`}
                                        className="mx-auto"
                                        disabled={isReadOnly || isDistributionSourcingDisabled}
                                      />
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    )}
                  </Card>
                </TabsContent>

                <TabsContent value="summary" className="mt-0">
                  <Card data-testid="distribution-matrix">
                    <CardHeader className="pb-3">
                      <div>
                        <p className="text-sm font-semibold">Distribution Matrix Preview</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Shows coverage by geography, depot, and channel (per geography)</p>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {(() => {
                        const allMatrixChannels = sortChannels(
                          Array.from(new Set(
                            selectedGeo.flatMap(g => (channelMapping[g] || []).filter(c => c !== "MT"))
                          ))
                        );
                        const mtSubCodes = new Set(MT_SUB_CHANNELS.map(c => c.code));
                        return selectedGeo.length > 0 && selectedDepots.length > 0 && allMatrixChannels.length > 0 ? (
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                              <thead>
                                <tr className="border-b">
                                  <th className="text-left py-2 pr-3 text-muted-foreground font-medium">Geography</th>
                                  <th className="text-left py-2 pr-3 text-muted-foreground font-medium">Depot</th>
                                  {allMatrixChannels.map(ch => (
                                    <th key={ch} className="text-center py-2 px-2 text-muted-foreground font-medium">
                                      {mtSubCodes.has(ch) ? (
                                        <div className="flex flex-col items-center">
                                          <div className="bg-[#00b0d7] text-white text-[10px] px-1.5 py-0.5 rounded mb-0.5 font-medium">MT</div>
                                          <div className="text-xs">{ch}</div>
                                        </div>
                                      ) : ch}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {selectedGeo.map((geo, geoIdx) => {
                                  const cluster = CLUSTERS.find((c: any) => c.cluster_name === geo);
                                  const allowedDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];
                                  const matchedDepots = allowedDepots.filter((depot: any) =>
                                    selectedDepots.includes(depot)
                                  );
                                  const geoChannels = new Set(
                                    (channelMapping[geo] || []).filter(c => c !== "MT")
                                  );

                                  return (
                                    <tr key={geo} className="border-b border-border/50">
                                      <td className="py-2 pr-3 font-medium">
                                        {geo.length > 22 ? geo.substring(0, 20) + "..." : geo}
                                      </td>

                                      <td className="py-2 pr-3 font-mono text-muted-foreground">
                                        {matchedDepots.length > 0 ? matchedDepots.join(", ") : "-"}
                                      </td>

                                      {allMatrixChannels.map(ch => (
                                        <td key={ch} className="text-center py-2 px-2">
                                          {geoChannels.has(ch) ? (
                                            <div className="w-5 h-5 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                                              <Check className="h-3 w-3 text-primary" />
                                            </div>
                                          ) : (
                                            <div className="w-5 h-5 mx-auto rounded-full bg-muted/30 flex items-center justify-center">
                                              <span className="text-[10px] text-muted-foreground">-</span>
                                            </div>
                                          )}
                                        </td>
                                      ))}
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground text-center py-6">Select geography, depots, and channels to see the distribution matrix.</p>
                        );
                      })()}
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="audit" className="mt-0">
              <Card>
                <CardHeader className="pb-3">
                  <h3 className="text-sm font-semibold">Audit Trail</h3>
                </CardHeader>
                <CardContent>
                  {auditLoading && (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                  )}
                  {!auditLoading && auditLogs.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">No audit logs available</p>
                  )}
                  {!auditLoading && auditLogs.length > 0 && (
                    <div className="space-y-6">
                      {auditLogs.map((log) => {
                        const getInitials = (ownerName: string | null) => {
                          if (!ownerName) return "SYS";
                          const parts = ownerName.split(",").map(p => p.trim());
                          return parts.map(p => p[0]?.toUpperCase()).join("").slice(0, 2);
                        };
                        const getOwnerDisplay = (ownerName: string | null) => {
                          if (!ownerName) return "System";
                          return ownerName;
                        };
                        return (
                          <div key={log.timestamp} className="border-b pb-6 last:border-b-0">
                            {/* Header with user info and timestamp */}
                            <div className="flex gap-4 mb-4">
                              <div className="h-10 w-10 flex-shrink-0 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                                {getInitials(log.owner_name)}
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-sm">
                                  {getOwnerDisplay(log.owner_name)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {getRelativeTime(log.timestamp)}
                                </p>
                              </div>
                            </div>
                            {/* Changes list */}
                            <div className="ml-14 space-y-3">
                              {log.changes?.map((change: any) => (
                                <div key={`${log.timestamp}-${change.audit_id}`} className="space-y-2">
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {getAuditActionDescription(change.type)}
                                  </p>
                                  {(change.old_value || change.new_value) && renderChangeDetails(change)}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </form>

        {/* Sourcing Matrix — "all selected" dialog */}
        <Dialog open={showSourcingAllDialog} onOpenChange={() => closeCentralizeSelectionDialogue()}>
          <DialogContent className="max-w-md" data-testid="dialog-sourcing-all">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Switch to Decentralized?
              </DialogTitle>
              <DialogDescription>
                You've selected all geographies and depots in Centralized mode — this is equivalent to Decentralized sourcing. Would you like to switch the toggle to Decentralized instead?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                data-testid="sourcing-all-keep-centralized"
                onClick={() => closeCentralizeSelectionDialogue()}
              >
                No, keep selecting
              </Button>
              <Button
                data-testid="sourcing-all-switch-decentralized"
                onClick={() => {
                  handleSourcingModeChange("decentralized");
                  setShowSourcingAllDialog(false);
                }}
              >
                Yes, switch to Decentralized
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ConfirmDialog
          showConfirmDialog={showConfirmDialog}
          setShowConfirmDialog={setShowConfirmDialog}
          form={form}
          selectedDepots={selectedDepots}
          sortChannels={sortChannels}
          apiClusters={apiClusters}
          isPending={isPending}
          sourcingMode={sourcingMode}
          handleConfirmActivate={handleConfirmActivate}
          centralizedGeo={centralizedGeo}
          centralizedDepots={centralizedDepots}
          status={entry.networkStatus!}
        />
      </main>
    </div>
  );
}