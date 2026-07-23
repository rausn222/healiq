import { StatusFlow } from "@/components/status-flow";
import { TOP_CHANNELS as STATIC_TOP_CHANNELS, MT_SUB_CHANNELS as STATIC_MT_SUB_CHANNELS } from "@/lib/distribution-data";
import { useNetworkEntryForm } from "@/controllers/useNetworkEntryForm";
import { useReferenceData, type ChannelDef } from "@/controllers/useReferenceData";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useAuditLogs } from "@/controllers/useAuditLogs";
import { addDays, formatDateDisplay } from "@/lib/date-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ArrowLeft, Loader2, Save, Lock, LoaderCircle, Edit2, X, TriangleAlert, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { getAvailableDepots, getStatusVariant, sortChannels } from "@/helpers/edit-entry/edit-entry-helper";
import { ConfirmDialog } from "./confirmDialog";
import { SaveAsDraftButton } from "./saveAsDraftButton";
import { SavePredecessorButton } from "./savePredecessorButton";
import {
    collectGeosAndDepots,
    areAllDepotsSelected,
    getDepotSourceMapFromApi,
    getEditRestrictionMessage,
    getTooltip,
    conditionString,
    chooseResponse,
} from "./edit-entry.helpers";
import AmendmentRequestPopup from "@/pages/amendment-request";
import { BasicInfoTab } from "./BasicInfoTab";
import { ProductDetailsTab } from "./ProductDetailsTab";
import { DimensionsTab } from "./DimensionsTab";
import { PricingTab } from "./PricingTab";
import { FtrTab } from "./FtrTab";
import { SourcingMatrixTab } from "./SourcingMatrixTab";
import { DistributionTab } from "./DistributionTab";
import { AuditTrailTab } from "./AuditTrailTab";
import { FinanceInputsTab } from "./FinanceInputsTab";
import { buildCustomerMappingSelectionsFromApi } from "./customerMapping.utils";
import { useLocation, useParams } from "wouter";
import {
    BACK_TO_DASHBOARD,
    BACK_TO_OVERVIEW,
    cancelButtonLabel,
    EDIT,
    ENTRY_NOT_FOUND,
    FIELD_SOURCED_FROM_DATA_NOT_EDITABLE,
    RAISE_AMENDMENT_REQUEST,
    STOCK_IN_MOTION,
    TAB_CONFIG,
    VIEWING_THIS_FROM_PAID_BIBLE,
    FINANCE_INPUTS
} from "@/lib/constants";
import { IFinanceInput } from "@/../shared/types/finance-inputs";
import { IAmendCluster } from "@/../shared/types/amendment-request";
import clsx from "clsx";

export default function EditEntry() {
    const [location] = useLocation();
    const params = useParams<{ id: string }>();
    const cbuId = params.id;
    const isViewRoute = location.startsWith("/view/");
    const {
        clusters: apiClusters,
        geographyDepotMap: apiGeographyDepotMap,
        topChannels: apiTopChannels,
        mtSubChannels: apiMtSubChannels,
        leafChannels: apiLeafChannels,
        depots: apiDepots,
        channels,
        customerChains: apiCustomerChains
    } = useReferenceData();

    const { userDataFinal } = useUserManagementEntries();
    const { userData, setCbuId, lifecycleData, cbuIdData } = useNetworkEntries();
    const { data: customerChainResponse } = useQuery<{ data: unknown }>({
        queryKey: ["api", "v1", "master-data", "customer_chain"],
    });
    const customerChainData = (customerChainResponse?.data as unknown[]) ?? [];

    // Set the cbuId in the lifecycle hook when component mounts or cbuId changes
    useEffect(() => {
        if (cbuId) {
            setCbuId(cbuId);
        }
    }, [cbuId, setCbuId]);

    const { toast } = useToast();

    const CLUSTERS = apiClusters;
    const totalDepots = apiDepots.length;
    const GEOGRAPHY_DEPOT_MAP = apiGeographyDepotMap;
    const CUSTOMER_CHAINS = apiCustomerChains;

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
        computedYear, pricingData, setPrevTabBasic, prevTabBasic,
        refetchEntry,
        validateRequiredDates,
        getFormValidationErrors,
    } = useNetworkEntryForm({
        geographyDepotMap: GEOGRAPHY_DEPOT_MAP,
        topChannels: TOP_CHANNELS,
        mtSubChannels: MT_SUB_CHANNELS,
        clusters: CLUSTERS,
        channelsData: channels,
        userDataFinal,
        customerChainData,
    });

    const { auditLogs, isLoading: auditLoading } = useAuditLogs(cbuId || undefined);

    const [sourcingMode, setSourcingMode] = useState<"decentralized" | "centralized">("decentralized");
    const [centralizedGeo, setCentralizedGeo] = useState<string[]>([]);
    const [centralizedDepots, setCentralizedDepots] = useState<string[]>([]);
    const [distributionTab, setDistributionTab] = useState<"geo-depot" | "geo-channel" | "summary" | "customer-mapping">("geo-depot");
    const [priceTabs, setPriceTabs] = useState<"price-lots" | "price-summary">("price-lots");
    const [ftrTabs, setFtrTabs] = useState<"links" | "images">("links");
    const [initialAssignedPerson, setInitialAssignedPerson] = useState<string | null>(null);
    const [isSourcingMatrixInitialized, setIsSourcingMatrixInitialized] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(true);
    const [originalFormData, setOriginalFormData] = useState<any>(null);
    const [isCopyPredecessorChecked, setIsCopyPredecessorChecked] = useState(false);
    const [financeInputs, setFinanceInputs] = useState<IFinanceInput>({ ...FINANCE_INPUTS });
    const [showAmendmentPopup, setShowAmendmentPopup] = useState(false);
    const [depotSourceMap, setDepotSourceMap] = useState<Record<string, string>>({});
    const [customerMappingSelections, setCustomerMappingSelections] = useState<Record<string, Record<string, string[]>>>({});

    useEffect(() => {
        if (!entry) return;

        const apiMappings = (entry as any).cluster_customer_chain_mappings || (entry as any).clusterCustomerChainMappings || [];
        const initialSelections = buildCustomerMappingSelectionsFromApi(apiMappings);

        if (Object.keys(initialSelections).length > 0) {
            setCustomerMappingSelections(initialSelections);
        }
    }, [entry]);

    // Track if user manually toggled the checkbox to prevent auto-check from overriding
    const manualToggleRef = useRef(false);

    // Check if distribution and sourcing tabs should be disabled based on network status
    const isDistributionSourcingDisabled = entry?.networkStatus === "Stock Movement Initiated";
    const isEntryInactive = (entry as { is_deleted?: boolean } | null)?.is_deleted === true;
    const badgeVariant = isEntryInactive ? "secondary" : getStatusVariant(entry?.networkStatus ?? null);
    const badgeLabel = isEntryInactive ? "Inactive" : entry?.networkStatus || "Draft";
    const badgeClassName = isEntryInactive ? "bg-slate-500 text-white border-slate-500" : undefined;

    const ftrTabVisible = !["Draft", "Active", "Pricing Updated"].includes(entry?.networkStatus ?? "");
    const visibleTabConfig = useMemo(
        () => TAB_CONFIG.filter((tab) => tab.value !== "ftr" || ftrTabVisible),
        [ftrTabVisible]
    );

    useEffect(() => {
        if (activeTab === "ftr" && !ftrTabVisible) {
            setActiveTab(visibleTabConfig[0]?.value ?? "basic");
        }
    }, [activeTab, ftrTabVisible, setActiveTab, visibleTabConfig]);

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

    const tabChangeHandler = (tabName: string) => {
        if (tabName === "finance") {
            const errors: string[] = [];

            // Validate depots for all selected geographies
            const invalidDepotGeo = selectedGeo.some((geo) => {
                const cluster = CLUSTERS.find(
                    (c: any) => (c.cluster_name ?? c.name) === geo
                );
                const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];

                const hasDepotSelected = clusterDepots.some((dep: any) => {
                    const geoDepotKey = `${geo}::${dep}`;
                    return (
                        selectedDepotKeys.includes(geoDepotKey) ||
                        selectedDepots.includes(dep)
                    );
                });
                return !hasDepotSelected;
            });

            // Validate channels for all selected geographies
            const invalidChannelGeo = selectedGeo.some((geo) => {
                const geoChannels = channelMapping[geo] || [];
                return geoChannels.length === 0;
            });

            if (!form?.networkChangeDate) errors.push("Network Change Date is required");
            if (!form?.startDate) errors.push("Start Date is required");
            if (!form?.endDate) errors.push("End Date is required");
            if (invalidDepotGeo) errors.push("One or more selected geographies have no selected depots");
            if (invalidChannelGeo) errors.push("One or more selected geographies have no selected channel");
            if (errors.length > 0) {
                toast({
                    title: "Validation Failed",
                    description: errors.join(", "),
                    variant: "destructive",
                });
                return;
            }
        }

        setActiveTab(tabName);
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
        // Refetch entry data from API - this will trigger useEffect to reinitialize form
        refetchEntry();
        setOriginalFormData(null);
        setIsReadOnly(true);
    };

    // Handle entering edit mode
    const handleEnterEditMode = () => {
        setIsReadOnly(false);
    };

    const availableDepotsForSelectedGeo = getAvailableDepots(selectedGeo, CLUSTERS);
    const filteredSelectedDepots = selectedDepotKeys.filter(depotKey => availableDepotsForSelectedGeo.includes(depotKey));

    // Initialize sourcing matrix from entry data
    useEffect(() => {
        if (isSourcingMatrixInitialized || !entry || selectedGeo.length === 0) {
            return;
        }

        try {
            const sourcingMatrix = (entry as any)?.sourcingMatrix;
            const initialMap = getDepotSourceMapFromApi(sourcingMatrix, CLUSTERS);

            if (!Array.isArray(sourcingMatrix) || sourcingMatrix.length === 0) {
                setDepotSourceMap(initialMap);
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
                setDepotSourceMap(initialMap);
                setSourcingMode("decentralized");
                setIsSourcingMatrixInitialized(true);
                return;
            }

            setDepotSourceMap(initialMap);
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
    }, [isSourcingMatrixInitialized, entry, selectedGeo, CLUSTERS, filteredSelectedDepots]);

    // Helper: Process predecessor distribution items to build geo/depot/channel sets
    const processPredecessorDistribution = (dist: any, accumulators: { geoSet: Set<string>; depotSet: Set<string>; channelMap: Record<string, Set<string>> }) => {
        const cluster = CLUSTERS.find((c: any) => c.cluster_id === dist.cluster_id);
        if (!cluster) return;

        const geoName = cluster.cluster_name;
        accumulators.geoSet.add(geoName);

        // Add depots
        dist.depots?.forEach((depot: any) => {
            const depotCode = cluster.depots?.find((d: any) => d.depot_id === depot.depot_id)?.depot_code;
            if (depotCode) {
                accumulators.depotSet.add(`${geoName}::${depotCode}`);
            }
        });

        // Add channels
        if (!accumulators.channelMap[geoName]) {
            accumulators.channelMap[geoName] = new Set();
        }
        dist.channels?.forEach((ch: any) => {
            const channelObj = channels.find((c: any) => c.id === ch.channel_id);
            if (channelObj) {
                accumulators.channelMap[geoName].add(channelObj.code);
            }
        });
    };

    // Helper: Check if all predecessor items are selected
    const checkAllPredecessorItemsSelected = (predecessorDist: any, predecessorGeos: Set<string>, predecessorDepotKeys: Set<string>, predecessorChannelsByGeo: Record<string, Set<string>>) => {
        // Check if geos exactly match
        if (selectedGeo.length !== predecessorGeos.size || !selectedGeo.every(g => predecessorGeos.has(g))) {
            return false;
        }

        // Check if depots exactly match
        if (selectedDepotKeys.length !== predecessorDepotKeys.size || !selectedDepotKeys.every(d => predecessorDepotKeys.has(d))) {
            return false;
        }

        // Check if channels exactly match for each geo
        for (const geo of predecessorGeos) {
            const currentGeoChannels = new Set(channelMapping[geo] || []);
            const predecessorGeoChannels = predecessorChannelsByGeo[geo] || new Set();

            if (currentGeoChannels.size !== predecessorGeoChannels.size) {
                return false;
            }

            for (const ch of predecessorGeoChannels) {
                if (!currentGeoChannels.has(ch)) {
                    return false;
                }
            }
        }

        return true;
    };

    // Auto-check Copy Predecessor if distribution matches predecessor_distribution
    // Auto-check Copy Predecessor if all predecessor items are selected
    useEffect(() => {
        // Skip auto-check if user just manually toggled the checkbox
        if (manualToggleRef.current) {
            manualToggleRef.current = false;
            return;
        }

        if (!cbuIdData?.data?.predecessor_distribution || cbuIdData.data.predecessor_distribution.length === 0) {
            setIsCopyPredecessorChecked(false);
            return;
        }

        const predecessorDist = cbuIdData.data.predecessor_distribution;

        // Check if selections exactly match predecessor_distribution (no more, no less)
        const predecessorGeos = new Set<string>();
        const predecessorDepotKeys = new Set<string>();
        // Use a plain Record so processPredecessorDistribution can populate it and
        // checkAllPredecessorItemsSelected can read from the same object.
        // Previously this was a Map + Object.fromEntries(map), which created a
        // disconnected copy: entries added inside processPredecessorDistribution never
        // made it back to the Map, so checkAllPredecessorItemsSelected always saw an
        // empty channel set and the auto-check never fired.
        const predecessorChannelsByGeo: Record<string, Set<string>> = {};

        predecessorDist.forEach((dist: any) => {
            processPredecessorDistribution(dist, {
                geoSet: predecessorGeos,
                depotSet: predecessorDepotKeys,
                channelMap: predecessorChannelsByGeo,
            });
        });

        const isChecked = checkAllPredecessorItemsSelected(predecessorDist, predecessorGeos, predecessorDepotKeys, predecessorChannelsByGeo);
        setIsCopyPredecessorChecked(isChecked);
    }, [selectedGeo, selectedDepotKeys, channelMapping, cbuIdData?.data?.predecessor_distribution, CLUSTERS, channels]);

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
        // Pass sourcing configuration and customer mapping selections to handleConfirmSubmit
        handleConfirmSubmit(apiClusters, sourcingMode, centralizedGeo, filteredCentralizedDepots, financeInputs, depotSourceMap, customerMappingSelections);
    };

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

    // Custom handler to toggle all depots across all clusters
    // Only enabled when all clusters are selected
    const handleToggleAllDepots = () => {
        if (!allClustersSelected) {
            return; // Don't do anything if not all clusters are selected
        }

        if (areAllDepotsAcrossAllClustersSelected) {
            // Deselect all depots only (keep clusters selected)
            allDepotsAcrossAllClusters.forEach((depotKey: string) => {
                if (selectedDepotKeys.includes(depotKey)) {
                    toggleArrayItem("depot", depotKey);
                }
            });
        } else {
            // Select all depots only (clusters are already selected)
            allDepotsAcrossAllClusters.forEach((depotKey: string) => {
                if (!selectedDepotKeys.includes(depotKey)) {
                    toggleArrayItem("depot", depotKey);
                }
            });
        }
    };

    const handleDistributionTabChange = (nextTab: string) => {
        if (nextTab !== "geo-depot" && nextTab !== "geo-channel" && nextTab !== "summary" && nextTab !== "customer-mapping") {
            return;
        }

        // Allow tab switching in both read-only and edit modes
        // Just skip validation in read-only mode
        if (isReadOnly) {
            setDistributionTab(nextTab);
            return;
        }

        if (nextTab === "geo-channel") {
            const invalidGeo = selectedGeo.some(geo => {
                const cluster = CLUSTERS.find(
                    (c: any) => (c.cluster_name ?? c.name) === geo
                );
                const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];
                const hasDepotSelected = clusterDepots.some((dep: any) => {
                    const geoDepotKey = `${geo}::${dep}`;
                    return (
                        selectedDepotKeys.includes(geoDepotKey) ||
                        selectedDepots.includes(dep)
                    );
                });
                return !hasDepotSelected;
            });
            if (invalidGeo) {
                toast({
                    title: "Missing depots for selected geography",
                    description: "One or more selected geographies have no selected DC. Please choose DC first on the Geo → DC tab.",
                    variant: "destructive",
                });
                return;
            }
        }

        if (nextTab === "summary") {
            const invalidGeo = selectedGeo.some(geo => {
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
        if (mode === "centralized") {
            setCentralizedGeo([]);
            setCentralizedDepots([]);
        }
    };

    // Helper: Apply selections when Copy Predecessor is checked
    const applyPredecessorSelections = (geoSet: Set<string>, depotKeySet: Set<string>, channelMap: Record<string, Set<string>>) => {
        // Deselect all current geos.
        // NOTE: handleGeographyChange already deletes channelMapping[geo] when a geo is
        // removed, so there is NO need to explicitly deselect current channels here.
        // Doing so causes a race between queued functional updaters: the geo-removal
        // updater deletes mapping[geo], then the channel-deselect updater sees an empty
        // array and *adds* the channel instead of removing it, so the predecessor channels
        // end up toggled the wrong way in Step F.
        selectedGeo.forEach(geo => {
            toggleArrayItem("geography", geo);
        });

        // Deselect all current depots
        selectedDepotKeys.forEach(depotKey => {
            toggleArrayItem("depot", depotKey);
        });

        // Select predecessor geos (handleGeographyChange initialises channelMapping[geo] = [])
        geoSet.forEach(geo => {
            toggleArrayItem("geography", geo);
        });

        // Select predecessor depots
        depotKeySet.forEach(depotKey => {
            toggleArrayItem("depot", depotKey);
        });

        // Select predecessor channels (channelMapping[geo] is [] at this point, so toggle = add)
        Object.entries(channelMap).forEach(([geo, targetChannels]) => {
            targetChannels.forEach(ch => {
                if (ch !== "MT") {
                    toggleGeoChannel(geo, ch);
                }
            });
        });
    };

    // Helper: Remove predecessor selections when Copy Predecessor is unchecked
    const removePredecessorSelections = (geoSet: Set<string>, depotKeySet: Set<string>, channelMap: Record<string, Set<string>>) => {
        // Deselect geos only if ALL their depots are from predecessor.
        // Track which geos are actually being deselected so we can skip their
        // channels below — toggleArrayItem("geography", geo) already queues
        // handleGeographyChange which does `delete channelMapping[geo]`.  If we
        // also call toggleGeoChannel for those same geos afterwards, the channel
        // updater runs after the geo-removal updater, sees an empty mapping, and
        // *adds* the channel back (toggle semantics), corrupting state and causing
        // every odd re-check to apply channels in the wrong direction.
        const geosBeingDeselected = new Set<string>();
        geoSet.forEach(geo => {
            const hasCluster = CLUSTERS.some((c: any) => c.cluster_name === geo);
            if (!hasCluster) return;
            const geoDepotKeys = selectedDepotKeys.filter(dk => dk.startsWith(`${geo}::`));
            const shouldDeselectGeo = geoDepotKeys.length > 0 && geoDepotKeys.every(dk => depotKeySet.has(dk)) && selectedGeo.includes(geo);
            if (shouldDeselectGeo) {
                geosBeingDeselected.add(geo);
                toggleArrayItem("geography", geo);
            }
        });
        // Deselect depots
        depotKeySet.forEach(depotKey => {
            if (selectedDepotKeys.includes(depotKey)) {
                toggleArrayItem("depot", depotKey);
            }
        });

        // Deselect channels — skip geos that are being deselected above.
        // Their channelMapping entry is already deleted by handleGeographyChange;
        // calling toggleGeoChannel on them would re-create it with the channel added.
        Object.entries(channelMap).forEach(([geo, targetChannels]) => {
            if (geosBeingDeselected.has(geo)) return;
            const currentGeoChannels = new Set(channelMapping[geo] || []);
            targetChannels.forEach(ch => {
                if (currentGeoChannels.has(ch)) {
                    toggleGeoChannel(geo, ch);
                }
            });
        });
    };


    const handleCopyPredecessorChange = (checked: boolean) => {
        // Mark that user manually toggled the checkbox
        manualToggleRef.current = true;
        setIsCopyPredecessorChecked(checked);

        // When checked, populate from predecessor_distribution
        // When unchecked, deselect items from predecessor_distribution
        const predecessorDist = cbuIdData?.data?.predecessor_distribution;
        if (!predecessorDist || predecessorDist.length === 0) return;

        try {
            // Extract geos, depots, and channels from predecessor_distribution
            const geoSet = new Set<string>();
            const depotKeySet = new Set<string>();
            const channelMap: Record<string, Set<string>> = {};

            predecessorDist.forEach((dist: any) => {
                processPredecessorDistribution(dist, {
                    geoSet,
                    depotSet: depotKeySet,
                    channelMap,
                });
            });

            if (checked) {
                // User checked the box - wipe out all selections and only select predecessor items
                applyPredecessorSelections(geoSet, depotKeySet, channelMap);
            } else {
                // User unchecked the box - deselect only the predecessor items
                removePredecessorSelections(geoSet, depotKeySet, channelMap);
            }
        } catch (error) {
            console.error("Error toggling predecessor distribution:", error);
            toast({
                title: "Error",
                description: "Failed to toggle predecessor distribution",
                variant: "destructive",
            });
            setIsCopyPredecessorChecked(!checked);
        }
    };
    const getFallbackFormValidationErrors = (): string[] => {
        const fallbackErrors: string[] = [];

        if (typeof validateRequiredDates === "function") {
            validateRequiredDates(fallbackErrors);
        } else {
            if (!form?.networkChangeDate) fallbackErrors.push("Network change date is required");
            if (!form?.startDate) fallbackErrors.push("Start date is required");
            if (!form?.endDate) fallbackErrors.push("End date is required");
        }

        if (selectedGeo.length === 0) {
            fallbackErrors.push("At least one geography must be selected");
        }

        const invalidDepotGeo = selectedGeo.some(geo => {
            const cluster = CLUSTERS.find((c: any) => (c.cluster_name ?? c.name) === geo);
            const clusterDepots = cluster?.depots?.map((d: any) => d.depot_code) || [];
            const hasDepotSelected = clusterDepots.some((dep: any) => {
                const geoDepotKey = `${geo}::${dep}`;
                return (
                    selectedDepotKeys.includes(geoDepotKey) ||
                    selectedDepots.includes(dep)
                );
            });
            return !hasDepotSelected;
        });

        if (invalidDepotGeo) {
            fallbackErrors.push("One or more selected geographies have no selected DC");
        }

        const invalidChannelGeo = selectedGeo.some(geo => {
            const geoChannels = channelMapping[geo] || [];
            return geoChannels.length === 0;
        });

        if (invalidChannelGeo) {
            fallbackErrors.push("One or more selected geographies have no selected channel");
        }

        return fallbackErrors;
    };

    const handleSubmitWithValidation = (e: React.FormEvent | React.MouseEvent) => {
        e.preventDefault();
        const errors = typeof getFormValidationErrors === "function"
            ? getFormValidationErrors()
            : getFallbackFormValidationErrors();

        if (errors.length > 0) {
            toast({
                title: "Validation Failed",
                description: errors.join(", "),
                variant: "destructive",
            });
            return;
        }

        // Validate finance inputs
        const financeInputErrors: string[] = [];
        const financeTeamInputs = (form as any)?.finance_team_inputs ?? null;
        if (!financeInputs.mrp && !financeTeamInputs?.mrp) financeInputErrors.push("MRP is required");

        if (financeInputErrors.length > 0) {
            toast({
                title: "Validation Failed",
                description: financeInputErrors.join(", ").trim(),
                variant: "destructive",
            });
            return;
        }

        // All validations passed, proceed with original handleSubmit
        handleSubmit(e);
    };

    // Extract depot codes for green highlighting from CBU data
    const depotCodesForGreenHighlight = cbuIdData?.data?.list_of_depots_stock_movement_inititated || [];

    const financeInputsHandler = (name: keyof IFinanceInput, value: IFinanceInput[keyof IFinanceInput]) => {
        setFinanceInputs((prev) => ({
            ...prev,
            [name]: value
        }))
    }



    const amendCluster = useMemo<IAmendCluster[]>(() => {
        return (CLUSTERS ?? []).map((cluster: any) => {
            const clusterObject: IAmendCluster = {
                id: cluster?.cluster_id ?? null,
                clusterId: cluster?.cluster_id ?? null,
                geoId: cluster?.cluster_id ?? null,
                geoName: cluster?.cluster_code ?? null,
                geoKey: cluster?.cluster_name ?? null,
                depotCount: cluster?.depots?.length ?? 0,
                depots: [],
            };

            (cluster?.depots ?? []).forEach((depot: any) => {
                clusterObject.depots.push({
                    depotId: depot?.depot_id ?? null,
                    depotName: depot?.depot_code ?? null,
                    depotKey: `${cluster?.cluster_name ?? null}::${depot?.depot_code ?? null}`,
                });
            });

            return clusterObject;
        });
    }, [CLUSTERS]);


    const handleCustomerMappingChange = (cluster: string, channel: string, selectedChains: string[]) => {
        setCustomerMappingSelections(prev => ({
            ...prev,
            [cluster]: {
                ...prev[cluster],
                [channel]: selectedChains
            }
        }));
    };


    if (isLoading) {
        return (
            <div className="min-h-screen bg-background">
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
                <main className="max-w-[1200px] mx-auto px-6 py-8">
                    <div className="text-center py-20">
                        <p className="text-muted-foreground text-lg">{ENTRY_NOT_FOUND}</p>
                        {isViewRoute ? (
                            <Button variant="outline" className="mt-4" onClick={() => navigate("/overview")}>
                                {BACK_TO_OVERVIEW}
                            </Button>
                        ) : (
                            <Button variant="outline" className="mt-4" onClick={() => navigate("/dashboard")}>
                                {BACK_TO_DASHBOARD}
                            </Button>
                        )}
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <main className="max-w-[1200px] mx-auto px-6 py-6">
                <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate(isViewRoute ? "/overview" : "/dashboard")} data-testid="button-back">
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                        <div>
                            <div className="flex items-center gap-3 flex-wrap">
                                <h1 className="text-xl font-bold" data-testid="text-edit-title">
                                    {entry.materialDescription || entry.cbuCode || "Edit Entry"}
                                </h1>
                                {isViewRoute && isDistributionSourcingDisabled ? (
                                    <div className="flex items-center gap-1.5">
                                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600" data-testid="flag-edit" />
                                        <span className="text-xs text-muted-foreground">{STOCK_IN_MOTION}</span>
                                    </div>
                                ) : !isViewRoute && (
                                    <Badge variant={badgeVariant} className={badgeClassName} data-testid="badge-edit-status">
                                        {badgeLabel}
                                    </Badge>
                                )}

                            </div>
                            <div
                                className={clsx("text-sm text-muted-foreground",
                                    isViewRoute ? "flex items-center gap-4 mt-1 flex-wrap text-sm" : "mt-0.5"
                                )}
                            >
                                <span>CBU Code: <span className="font-mono">{entry.cbuCode}</span></span>
                                {isViewRoute && entry.networkStatus && (
                                    <>
                                        <span className="text-muted-foreground/40" />
                                        <span>
                                            <span className="mr-2">Network Status:</span>
                                            <Badge variant={badgeVariant} className={badgeClassName} data-testid="badge-edit-status">
                                                {badgeLabel}
                                            </Badge>
                                        </span>
                                    </>
                                )}
                                {isViewRoute && (
                                    <>
                                        <span className="text-muted-foreground/40" />
                                        <span>
                                            <span className="mr-2">Material Status:</span>
                                            <Badge variant={badgeVariant} className={badgeClassName} data-testid="badge-edit-status">
                                                {badgeLabel}
                                            </Badge>
                                        </span>
                                    </>
                                )}
                                {entry.assignedPerson && (
                                    <>
                                        <span className="text-muted-foreground/40 ml-2" />
                                        <span>
                                            <span className="mr-2">{isViewRoute ? "Network Planner:" : "Assigned to:"}</span>
                                            <span className="font-medium text-foreground">{entry.assignedPerson}</span>
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {(() => {
                            const isRestrictedStatus = entry?.networkStatus === "Stock Movement Initiated" || entry?.networkStatus === "Network Transition Complete";
                            const showEditButton = !isEntryInactive && isReadOnly && !isRestrictedStatus;
                            const showEditActions = !isEntryInactive && !isReadOnly && !isRestrictedStatus;

                            if (!isViewRoute && showEditButton) {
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
                                                    {EDIT}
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
                                            {cancelButtonLabel}
                                        </Button>
                                        {entry.networkStatus === "Draft" && (
                                            <SaveAsDraftButton
                                                cbuId={cbuId}
                                                form={form}
                                                entry={entry}
                                                selectedDepots={selectedDepots}
                                                selectedGeo={selectedGeo}
                                                channelMapping={channelMapping}
                                                apiClusters={CLUSTERS}
                                                channelsData={channels}
                                                sourcingMode={sourcingMode}
                                                centralizedGeo={centralizedGeo}
                                                centralizedDepots={centralizedDepots}
                                                financeInputs={financeInputs}
                                            />
                                        )}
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
                {isViewRoute && (
                    <div className="mb-6">
                        <Button
                            variant="outline"
                            className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 hover-elevate active-elevate-2 border [border-color:var(--button-outline)] shadow-xs active:shadow-none min-h-9 px-4 py-2 gap-2 border-amber-400 text-amber-700 hover:bg-amber-50" data-testid="button-raise-amendment"
                            onClick={() => setShowAmendmentPopup(true)}
                        >
                            <TriangleAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            {RAISE_AMENDMENT_REQUEST}
                        </Button>
                    </div>
                )}


                {!isViewRoute && <StatusFlow currentStatus={entry.networkStatus} lifecycleData={lifecycleData} isInactive={isEntryInactive} />}
                {!isViewRoute && (
                    <div className="flex items-center gap-2 mb-5 px-1">
                        <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">
                            {isReadOnly ? (
                                <>Click the <strong>Edit</strong> button to modify this entry. Fields sourced directly from data are read-only.</>
                            ) : (
                                <>{FIELD_SOURCED_FROM_DATA_NOT_EDITABLE}</>
                            )}
                        </p>
                    </div>
                )}

                {isViewRoute && (
                    <div className="flex items-center gap-2 mb-5 px-1 py-2.5 rounded-md bg-amber-50 border border-amber-200">
                        <TriangleAlert className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                        <p className="text-xs text-amber-700">
                            <span className="font-semibold">View only</span>
                            {' — '}{VIEWING_THIS_FROM_PAID_BIBLE}{' '}
                            <span className="font-semibold">{RAISE_AMENDMENT_REQUEST}</span> above.
                        </p>
                    </div>
                )}

                <form onSubmit={handleSubmitWithValidation}>
                    <Tabs value={activeTab} onValueChange={(value) => {
                        tabChangeHandler(value)
                    }} className="w-full">
                        <TabsList
                            className="w-full flex flex-nowrap items-center gap-1 overflow-x-auto overflow-y-hidden no-scrollbar mb-4 sm:mb-6 bg-muted/50 p-1 rounded-md"
                            data-testid="tabs-edit"
                        >
                            {visibleTabConfig.map(({ value, label, icon: Icon }) => (
                                <TabsTrigger
                                    key={value}
                                    value={value}
                                    data-testid={`tab-${value}`}
                                    className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 text-xs sm:text-sm whitespace-nowrap shrink-0"
                                >
                                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                    <span className="flex items-center gap-1">
                                        <span>{label[0]}</span>
                                        {label[1] && (
                                            <span className="hidden sm:inline"> {label[1]}</span>
                                        )}
                                    </span>
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        <TabsContent value="basic" className="mt-0">
                            <BasicInfoTab
                                form={form}
                                entry={entry}
                                isReadOnly={isReadOnly}
                                updateField={updateField as (key: string, value: any) => void}
                                computedYear={computedYear}
                                isAssignedPersonChanged={!!isAssignedPersonChanged}
                                onAssignPerson={handleAssignPerson}
                                setActiveTab={setActiveTab}
                                setPrevTabBasic={setPrevTabBasic}
                                formatDateDisplay={formatDateDisplay}
                                addDays={addDays}
                            />
                        </TabsContent>

                        <TabsContent value="product" className="mt-0">
                            <ProductDetailsTab
                                form={form}
                                entry={entry}
                                isReadOnly={isReadOnly}
                                updateField={updateField as (key: string, value: any) => void}
                                savePredecessorButton={
                                    <SavePredecessorButton
                                        cbuId={cbuId}
                                        form={form}
                                        entry={entry}
                                        selectedDepots={selectedDepots}
                                        selectedGeo={selectedGeo}
                                        channelMapping={channelMapping}
                                        apiClusters={CLUSTERS}
                                        channelsData={channels}
                                        sourcingMode={sourcingMode}
                                        centralizedGeo={centralizedGeo}
                                        centralizedDepots={centralizedDepots}
                                    />
                                }
                            />
                        </TabsContent>

                        <TabsContent value="dimensions" className="mt-0">
                            <DimensionsTab form={form} entry={entry} />
                        </TabsContent>

                        <TabsContent value="price" className="mt-0">
                            <PricingTab
                                pricingData={pricingData}
                                prevTabBasic={prevTabBasic}
                                setPrevTabBasic={setPrevTabBasic}
                                setActiveTab={setActiveTab}
                                priceTabs={priceTabs}
                                setPriceTabs={setPriceTabs}
                                topChannels={TOP_CHANNELS}
                                mtSubChannels={MT_SUB_CHANNELS}
                            />
                        </TabsContent>

                        {ftrTabVisible && (
                            <TabsContent value="ftr" className="mt-0">
                                <FtrTab
                                    form={form}
                                    entry={entry}
                                    isReadOnly={isReadOnly}
                                    updateField={updateField as (key: string, value: any) => void}
                                    ftrTabs={ftrTabs}
                                    setFtrTabs={setFtrTabs}
                                />
                            </TabsContent>
                        )}

                        <TabsContent value="sourcing" className="mt-0">
                            <SourcingMatrixTab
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
                                initialDepotSourceMap={depotSourceMap}
                                onDepotSourceMapChange={setDepotSourceMap}
                            />
                        </TabsContent>
                        <TabsContent value="finance" className="mt-0">
                            <FinanceInputsTab
                                form={form}
                                isReadOnly={isReadOnly}
                                financeInputs={financeInputs}
                                financeInputsHandler={(name: keyof IFinanceInput, value: IFinanceInput[keyof IFinanceInput]) => financeInputsHandler(name, value)}
                            />
                        </TabsContent>

                        <TabsContent value="distribution" className="mt-0">
                            <DistributionTab
                                distributionTab={distributionTab}
                                onDistributionTabChange={handleDistributionTabChange}
                                selectedGeo={selectedGeo}
                                selectedDepotKeys={selectedDepotKeys}
                                allClustersSelected={allClustersSelected}
                                selectedDepots={selectedDepots}
                                totalDepots={totalDepots}
                                toggleAllClusters={toggleAllClusters}
                                handleToggleAllDepots={handleToggleAllDepots}
                                toggleArrayItem={toggleArrayItem as (key: string, value: any) => void}
                                isReadOnly={isReadOnly}
                                entryNetworkStatus={entry.networkStatus || ""}
                                topChannels={TOP_CHANNELS}
                                mtSubChannels={MT_SUB_CHANNELS}
                                leafChannels={LEAF_CHANNELS}
                                selectedLeafCount={selectedLeafCount}
                                channelMapping={channelMapping}
                                toggleGeoChannel={toggleGeoChannel}
                                toggleAllGeoChannels={toggleAllGeoChannels}
                                toggleColumnChannel={toggleColumnChannel}
                                toggleAllColumnsAllGeos={toggleAllColumnsAllGeos}
                                clusters={CLUSTERS}
                                sortChannels={sortChannels}
                                depotCodesForGreenHighlight={depotCodesForGreenHighlight}
                                predecessorDistribution={cbuIdData?.data?.predecessor_distribution || []}
                                isCopyPredecessorChecked={isCopyPredecessorChecked}
                                onCopyPredecessorChange={handleCopyPredecessorChange}
                                customerMappingSelections={customerMappingSelections}
                                onCustomerMappingChange={handleCustomerMappingChange}
                            />
                        </TabsContent>

                        <TabsContent value="audit" className="mt-0">
                            <AuditTrailTab auditLogs={auditLogs} auditLoading={auditLoading} />
                        </TabsContent>
                    </Tabs>

                    {/* Navigation buttons for tab navigation */}
                    {(() => {
                        // Sub-tab orders must match the TabsTrigger render order in each component
                        const DIST_SUB_TABS = ["geo-depot", "geo-channel", "customer-mapping", "summary"] as const;
                        const PRICE_SUB_TABS = ["price-lots", "price-summary"] as const;
                        const FTR_SUB_TABS = ["links", "images"] as const;
                        type DistSubTab = typeof DIST_SUB_TABS[number];
                        type PriceSubTab = typeof PRICE_SUB_TABS[number];
                        type FtrSubTab = typeof FTR_SUB_TABS[number];

                        const distSubIdx = DIST_SUB_TABS.indexOf(distributionTab);
                        const priceSubIdx = PRICE_SUB_TABS.indexOf(priceTabs);
                        const ftrSubIdx = FTR_SUB_TABS.indexOf(ftrTabs);

                        // Flat ordered list: distribution, price, and ftr expand into their sub-tabs
                        const flatSteps = visibleTabConfig.flatMap(tab => {
                            if (tab.value === "distribution") {
                                return DIST_SUB_TABS.map(sub => ({ main: "distribution", sub }));
                            }
                            if (tab.value === "price") {
                                return PRICE_SUB_TABS.map(sub => ({ main: "price", sub }));
                            }
                            if (tab.value === "ftr") {
                                return FTR_SUB_TABS.map(sub => ({ main: "ftr", sub }));
                            }
                            return [{ main: tab.value, sub: null as string | null }];
                        });

                        const currentFlatIdx = flatSteps.findIndex(s => {
                            if (s.main !== activeTab) return false;
                            if (activeTab === "distribution") return s.sub === distributionTab;
                            if (activeTab === "price") return s.sub === priceTabs;
                            if (activeTab === "ftr") return s.sub === ftrTabs;
                            return true;
                        });

                        const isFirst = currentFlatIdx <= 0;
                        const isLast = currentFlatIdx >= flatSteps.length - 1;

                        const goNext = () => {
                            if (activeTab === "distribution" && distSubIdx < DIST_SUB_TABS.length - 1) {
                                handleDistributionTabChange(DIST_SUB_TABS[distSubIdx + 1]);
                                return;
                            }
                            if (activeTab === "price" && priceSubIdx < PRICE_SUB_TABS.length - 1) {
                                setPriceTabs(PRICE_SUB_TABS[priceSubIdx + 1]);
                                return;
                            }
                            if (activeTab === "ftr" && ftrSubIdx < FTR_SUB_TABS.length - 1) {
                                setFtrTabs(FTR_SUB_TABS[ftrSubIdx + 1]);
                                return;
                            }
                            const mainIdx = visibleTabConfig.findIndex(t => t.value === activeTab);
                            if (mainIdx < visibleTabConfig.length - 1) {
                                const next = visibleTabConfig[mainIdx + 1];
                                setActiveTab(next.value);
                                if (next.value === "distribution") setDistributionTab("geo-depot");
                                if (next.value === "price") setPriceTabs("price-lots");
                            }
                        };

                        const goPrev = () => {
                            if (activeTab === "distribution" && distSubIdx > 0) {
                                setDistributionTab(DIST_SUB_TABS[distSubIdx - 1]);
                                return;
                            }
                            if (activeTab === "price" && priceSubIdx > 0) {
                                setPriceTabs(PRICE_SUB_TABS[priceSubIdx - 1]);
                                return;
                            }
                            if (activeTab === "ftr" && ftrSubIdx > 0) {
                                setFtrTabs(FTR_SUB_TABS[ftrSubIdx - 1]);
                                return;
                            }
                            const mainIdx = visibleTabConfig.findIndex(t => t.value === activeTab);
                            if (mainIdx > 0) {
                                const prev = visibleTabConfig[mainIdx - 1];
                                setActiveTab(prev.value);
                                // Enter from the right → land on last sub-tab
                                if (prev.value === "distribution") setDistributionTab("summary");
                                if (prev.value === "price") setPriceTabs("price-summary");
                            }
                        };

                        return (
                            <div className="mt-8 flex justify-between items-center gap-4 pt-6 border-t">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={goPrev}
                                    disabled={isFirst}
                                    className="gap-2"
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Previous
                                </Button>

                                <div className="text-sm text-muted-foreground">
                                    {currentFlatIdx + 1} of {flatSteps.length}
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={goNext}
                                    disabled={isLast}
                                    className="gap-2"
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        );
                    })()}
                </form>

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
                    financeInputs={financeInputs}
                    depotSourceMap={depotSourceMap}
                    customerMappingSelections={customerMappingSelections}
                />
                {showAmendmentPopup && (
                    <AmendmentRequestPopup
                        open={showAmendmentPopup}
                        onOpenChange={(isOpen) => setShowAmendmentPopup(isOpen)}
                        cbuInfo={{
                            cbuCode: entry?.cbuCode ?? "",
                            materialDescription: entry?.materialDescription ?? "",
                            brand: entry?.brand ?? "",
                            basepackId: entry?.basepack ?? "",
                            networkChangeDate: entry?.networkChangeDate ?? ""
                        }}
                        clusters={amendCluster}
                        channels={channels}
                        selectedGeo={selectedGeo}
                        selectedDepotKeys={selectedDepotKeys}
                        sourcingMatrix={(entry as any)?.sourcingMatrix ?? []}
                        topChannels={TOP_CHANNELS}
                        mtSubChannels={MT_SUB_CHANNELS}
                        channelMapping={channelMapping}
                        customerChains={CUSTOMER_CHAINS}
                        customerChainsMap={(entry as any)?.cluster_customer_chain_mappings ?? []}
                    />
                )}
            </main>
        </div>
    );
}