import { useMemo, useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { StatsCards } from "@/components/stats-cards";
import { NetworkTable } from "@/components/network-table";
import { ExportDialog } from "@/components/export-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Filter, Search, X, BarChart3, LayoutList, PieChart, LoaderCircle, Users, Download } from "lucide-react";
import { STATUS_FLOW, type NetworkEntry } from "@shared/schema";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { allAssigneesLabel, allBgsLabel, allMonthsLabel, allYearsLabel, assigneeLabel, assignToAssigneesLabel, bgLabel, BulkActionAssigneeLabel, currentYear, dashbaordDescription, dashboardHeader, dashboardTabs, dialogue, messages, monthLabel, SeachPlaceholderNetwork, startYear, statusLabel, TOAST_MESSAGES, tooltipForBulkAction, yearLabel } from "@/constants/dashboard";
import { ALL, allStatusLabel, applicationRole, assignButtonLabel, cancelButtonLabel, clearFilterButtonLabel, exportLabel, filtersLabel, NA, unknownUser } from "@/lib/constants";
import Summary from "./Summary";

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { entries, page, setPage, loadingData, stats, searchQuery,
    setSearchQuery, statusFilter, setStatusFilter, bgFilter, setBgFilter,
    assigneeFilter, setAssigneeFilter, monthFilter, setMonthFilter, yearFilter,
    setYearFilter, showFilters, setShowFilters, dashboardMeta, userData, bgData,
  } = useNetworkEntries();
  const { userDataFinal: userManagementUsers = [] } = useUserManagementEntries();
  const networkPlannerUsers = userManagementUsers.filter(
    (user: any) =>
      user.roles?.some(
        (r: any) => r.role_name === applicationRole?.networkPlanner || r.role_name === applicationRole?.superUser
      )
  );
  const assigneeOptions = useMemo(() =>
    networkPlannerUsers.map((u: any) => u.full_name || u.azure_oid || unknownUser),
    [userManagementUsers]);
  const [activeTab, setActiveTab] = useState<"summary" | "entries">("summary");
  const [bulkActionMode, setBulkActionMode] = useState(false);
  const [selectedEntries, setSelectedEntries] = useState<Set<string>>(new Set());
  const [bulkAssignee, setBulkAssignee] = useState<string | null>(null);
  const [showBulkAssignDialog, setShowBulkAssignDialog] = useState(false);
  const [bgFilterDisabledByBulk, setBgFilterDisabledByBulk] = useState(false);
  const [assigneeFilterDisabledByBulk, setAssigneeFilterDisabledByBulk] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportFilters, setExportFilters] = useState({
    status: ALL,
    bg: ALL,
    assignee: ALL,
    month: ALL,
    year: ALL,
  });
  const networkPlannerInitialized = useRef(false);

  // Helper function to restore filters from sessionStorage
  const restoreFiltersFromSession = () => {
    const savedFilters = sessionStorage.getItem("dashboardFilters");
    if (!savedFilters) return;

    try {
      const filters = JSON.parse(savedFilters);
      const filterMap = {
        statusFilter: { value: filters.statusFilter, setter: setStatusFilter, current: statusFilter },
        bgFilter: { value: filters.bgFilter, setter: setBgFilter, current: bgFilter },
        assigneeFilter: { value: filters.assigneeFilter, setter: setAssigneeFilter, current: assigneeFilter },
        monthFilter: { value: filters.monthFilter, setter: setMonthFilter, current: monthFilter },
        yearFilter: { value: filters.yearFilter, setter: setYearFilter, current: yearFilter },
        searchQuery: { value: filters.searchQuery, setter: setSearchQuery, current: searchQuery },
        showFilters: { value: filters.showFilters, setter: setShowFilters, current: showFilters },
        activeTab: { value: filters.activeTab, setter: setActiveTab, current: activeTab },
      };

      Object.values(filterMap).forEach(({ value, setter, current }) => {
        if (value !== undefined && value !== current) {
          setter(value);
        }
      });
    } catch (error) {
      console.error("Failed to restore dashboard filters:", error);
    }
  };

  // Load filters from sessionStorage on mount
  useEffect(() => {
    restoreFiltersFromSession();
  }, []); // Run only on mount

  // Save filters to sessionStorage whenever they change
  useEffect(() => {
    const filtersToSave = {
      statusFilter,
      bgFilter,
      assigneeFilter,
      monthFilter,
      yearFilter,
      searchQuery,
      showFilters,
      activeTab,
    };
    sessionStorage.setItem("dashboardFilters", JSON.stringify(filtersToSave));
  }, [statusFilter, bgFilter, assigneeFilter, monthFilter, yearFilter, searchQuery, showFilters, activeTab]);

  const selectedEntriesBGs = useMemo(() => {
    const bgs = new Set<string>();
    selectedEntries.forEach(entryId => {
      const entry = entries.find(e => e.id === entryId);
      if (entry?.bg) {
        bgs.add(entry.bg);
      }
    });
    return Array.from(bgs);
  }, [selectedEntries, entries]);

  const currentUserFromAuth = userData?.data;

  const currentUserFromList = userManagementUsers.find((u: any) =>
    u.full_name === currentUserFromAuth?.full_name ||
    u.email === currentUserFromAuth?.email
  );
  const currentUserBG = currentUserFromList?.business_groups[0]?.bg || currentUserFromAuth?.business_groups[0]?.bg;
  const currentUserName = currentUserFromAuth?.full_name || currentUserFromAuth?.azure_oid;
  const isBGLead = currentUserFromList?.business_groups[0]?.bg_lead === true;
  const isCurrentUserSuperUser = currentUserFromList?.roles?.some(
    (r: any) => r.role_name === applicationRole?.superUser
  );
  const isCurrentUserNetworkPlanner = currentUserFromList?.roles?.some(
    (r: any) => r.role_name === applicationRole?.networkPlanner
  );

  const filteredAssigneeOptions = useMemo(() => {
    // For bulk action dialog, use the BG filter value; otherwise use selected entries BGs
    const bgsToCheck = bulkActionMode && bgFilter !== ALL ? [bgFilter] : selectedEntriesBGs;

    if (bgsToCheck.length !== 1) {
      return networkPlannerUsers.map((u: any) => u.full_name || u.azure_oid || unknownUser);
    }

    const selectedBG = bgsToCheck[0];
    // Exclude current user if they are a network planner without BG lead role
    const shouldExcludeCurrentUser = isCurrentUserNetworkPlanner && !isCurrentUserSuperUser && !isBGLead;

    return networkPlannerUsers
      .filter((u: any) => {
        const isSuperUser = u.roles?.some((r: any) => r.role_name === applicationRole?.superUser);
        const matchesBG = u?.business_groups[0]?.bg === selectedBG;
        const isCurrentUser = u.full_name === currentUserFromAuth?.full_name || u.email === currentUserFromAuth?.email;

        if (shouldExcludeCurrentUser && isCurrentUser) {
          return false;
        }
        return isSuperUser || matchesBG;
      })
      .map((u: any) => u.full_name || u.azure_oid || unknownUser);
  }, [selectedEntriesBGs, networkPlannerUsers, bulkActionMode, bgFilter, isCurrentUserNetworkPlanner, isCurrentUserSuperUser, isBGLead, currentUserFromAuth]);

  const bgFilterValue = useMemo(() => {
    if (!currentUserBG || !bgData?.data) return currentUserBG;
    const bgItem = bgData.data.find((bg: any) => bg.name === currentUserBG || bg.short_description === currentUserBG);
    return bgItem?.short_description || currentUserBG;
  }, [currentUserBG, bgData?.data]);

  // Initialize filters for network planners on first mount only if sessionStorage is empty
  useEffect(() => {
    if (!networkPlannerInitialized.current && isCurrentUserNetworkPlanner && currentUserBG && currentUserName && bgFilterValue) {
      const savedFilters = sessionStorage.getItem("dashboardFilters");
      // Only initialize if no saved filters exist (first visit)
      if (!savedFilters) {
        setBgFilter(bgFilterValue);
        setAssigneeFilter(currentUserName);
      }
      networkPlannerInitialized.current = true;
    }
  }, [isCurrentUserNetworkPlanner, currentUserBG, currentUserName, bgFilterValue]);

  const handleEdit = (entry: NetworkEntry) => {
    navigate(`/edit/${entry.id}`);
  };

  const toggleBulkMode = () => {
    if (bulkActionMode) {
      // Disabling bulk mode: clear disabled states but keep current filters
      setBgFilterDisabledByBulk(false);
      setAssigneeFilterDisabledByBulk(false);
    } else {
      // Enabling bulk mode
      setShowFilters(true);

      if (isCurrentUserSuperUser) {
        // Super User: don't disable any filters
        setBgFilterDisabledByBulk(false);
        setAssigneeFilterDisabledByBulk(false);
      } else if (isBGLead) {
        // BG Lead: set and disable BG filter, assignee filter remains free
        if (bgFilterValue) {
          setBgFilter(bgFilterValue);
        }
        setBgFilterDisabledByBulk(true);
        setAssigneeFilterDisabledByBulk(false);
      } else {
        // Regular Network Planner: set and disable both BG and assignee filters
        if (bgFilterValue) {
          setBgFilter(bgFilterValue);
        }
        setAssigneeFilter(currentUserName);
        setBgFilterDisabledByBulk(true);
        setAssigneeFilterDisabledByBulk(true);
      }
    }
    setBulkActionMode(!bulkActionMode);
    setPage(0);
    setSelectedEntries(new Set());
  };

  const toggleEntrySelection = (entryId: string) => {
    setSelectedEntries(prev => {
      const next = new Set(prev);
      if (next.has(entryId)) {
        next.delete(entryId);
      } else {
        next.add(entryId);
      }
      return next;
    });
  };

  const toggleSelectAll = () => {
    const currentPageIds = new Set(entries.map(e => e.id));
    const allCurrentPageSelected = entries.every(e => selectedEntries.has(e.id));

    const newSelection = new Set(selectedEntries);

    if (allCurrentPageSelected) {
      // Deselect all on current page, preserve selection from other pages
      currentPageIds.forEach(id => newSelection.delete(id));
    } else {
      // Select all on current page, preserve selections from other pages
      currentPageIds.forEach(id => newSelection.add(id));
    }

    setSelectedEntries(newSelection);
  };

  const { toast } = useToast();

  const handleBulkAssign = async () => {
    if (!bulkAssignee || selectedEntries.size === 0) {
      toast(TOAST_MESSAGES.invalidSelection);
      return;
    }

    try {
      const selectedUser = userManagementUsers.find(
        (u: any) => u.full_name === bulkAssignee
      );
      const email = selectedUser?.email || NA;

      const buildAssignee = (cbu_id: string | number) => ({
        new_assinged_person_name: bulkAssignee,
        new_assinged_person_email: email,
        cbu_id: Number(cbu_id),
      });

      const assignees = Array.from(selectedEntries).map(buildAssignee);

      const response = await apiRequest(
        "POST",
        "/api/v1/cbu-listings/assign",
        assignees
      );
      if (response) {
        toast({
          title: "Success",
          description: `Assigned ${selectedEntries.size} entries to ${bulkAssignee}`,
          className: "bg-emerald-400 text-white border-emerald-500"
        });

        queryClient.invalidateQueries({ queryKey: ["cbu-listings"] });
        queryClient.invalidateQueries({ queryKey: ["api", "v1", "dashboard", "stats"] });
        queryClient.invalidateQueries({ queryKey: ["api", "v1", "dashboard", "summary"] });
        queryClient.invalidateQueries({ queryKey: ["api", "v1", "auth", "me"] });
        queryClient.invalidateQueries({
          queryKey: ["api", "v1", "master-data", "business-groups", "all"],
        });
        queryClient.invalidateQueries({ queryKey: ["/api/v1/notifications"] });
        queryClient.invalidateQueries({ queryKey: ["/api/v1/notifications/unread-count"] });

        setShowBulkAssignDialog(false);
        setBulkAssignee(null);
        setSelectedEntries(new Set());
        setBulkActionMode(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to assign entries",
        variant: "destructive",
      });
      throw error;
    }
  };

  return (
    <>
      <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap" data-testid="page-header">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold" data-testid="text-page-title">{dashboardHeader}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{dashbaordDescription}</p>
            </div>
          </div>
        </div>
        {loadingData ?
          <div className="flex items-center justify-center h-screen">
            <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
          </div> :
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "summary" | "entries")}>
            <TabsList className="mb-4">
              <TabsTrigger value="summary" data-testid="tab-summary" className="gap-1.5">
                <PieChart className="h-3.5 w-3.5" />
                {dashboardTabs?.summary}
              </TabsTrigger>

              <TabsTrigger value="entries" data-testid="tab-entries" className="gap-1.5">
                <LayoutList className="h-3.5 w-3.5" />
                {dashboardTabs?.entries}
              </TabsTrigger>
            </TabsList>

            <TabsContent value={dashboardTabs?.entries?.toLocaleLowerCase()} className="mt-0 space-y-6">
              <StatsCards stats={stats} />
              <Card>
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 w-full sm:flex-1 sm:max-w-md">
                      <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder={SeachPlaceholderNetwork}
                          value={searchQuery}
                          onChange={e => {
                            setSearchQuery(e.target.value);
                            setPage(0);
                          }}
                          className="pl-9 w-full"
                          data-testid="input-table-search"
                        />
                        {searchQuery && (
                          <button
                            className="absolute right-3 top-1/2 -translate-y-1/2"
                            onClick={() => {
                              setSearchQuery("");
                              setPage(0);
                            }}
                            data-testid="button-clear-search"
                          >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto">
                      {(isCurrentUserSuperUser || isCurrentUserNetworkPlanner) && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>
                              <Button
                                variant={bulkActionMode ? "default" : "outline"}
                                size="sm"
                                onClick={toggleBulkMode}
                                disabled={isCurrentUserSuperUser && bgFilter === ALL}
                                data-testid="button-bulk-action"
                                className="flex-1 sm:flex-none disabled:cursor-not-allowed"
                              >
                                <Users className="h-4 w-4 mr-1.5" />
                                {BulkActionAssigneeLabel}
                              </Button>
                            </div>
                          </TooltipTrigger>
                          {isCurrentUserSuperUser && bgFilter === ALL && (
                            <TooltipContent>
                              {tooltipForBulkAction}
                            </TooltipContent>
                          )}
                        </Tooltip>
                      )}
                      <Button
                        variant={showFilters ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => setShowFilters(!showFilters)}
                        data-testid="button-toggle-filters"
                        className="flex-1 sm:flex-none"
                      >
                        <Filter className="h-4 w-4 mr-1.5" />
                        {filtersLabel}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowExportDialog(true)}
                        data-testid="button-export"
                        className="flex-1 sm:flex-none"
                      >
                        <Download className="h-4 w-4 mr-1.5" />
                        {exportLabel}
                      </Button>
                    </div>
                  </div>

                  {showFilters && (
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border flex-wrap" data-testid="filters-panel">
                      <div className="flex gap-4 flex-wrap">
                        <div className="space-y-1">
                          <label htmlFor="statusselect" className="text-xs text-muted-foreground">{statusLabel}</label>
                          <Select value={statusFilter} onValueChange={(e) => {
                            setStatusFilter(e);
                            setPage(0);
                          }}>
                            <SelectTrigger className="w-[160px]" data-testid="select-status-filter">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL}>{allStatusLabel}</SelectItem>
                              {STATUS_FLOW.map(s => (
                                <SelectItem key={s} value={s}>{s}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="bgselect" className="text-xs text-muted-foreground">{bgLabel}</label>
                          <Select value={bgFilter} onValueChange={(e) => {
                            setBgFilter(e);
                            setPage(0);
                            // If bulk action is on, turn it off when BG filter changes
                            if (bulkActionMode) {
                              setBulkActionMode(false);
                              setSelectedEntries(new Set());
                            }
                          }} disabled={bgFilterDisabledByBulk}>
                            <SelectTrigger className="w-[160px]" data-testid="select-bg-filter" disabled={bgFilterDisabledByBulk}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL}>{allBgsLabel}</SelectItem>
                              {bgData?.data?.map((s: any) => (
                                <SelectItem key={s.name} value={s.short_description}>
                                  {s.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="assigneeselect" className="text-xs text-muted-foreground">{assigneeLabel}</label>
                          <Select value={assigneeFilter} onValueChange={(e) => {
                            setAssigneeFilter(e);
                            setPage(0);
                          }} disabled={assigneeFilterDisabledByBulk}>
                            <SelectTrigger className="w-[160px]" data-testid="select-assignee-filter" disabled={assigneeFilterDisabledByBulk}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL}>{allAssigneesLabel}</SelectItem>
                              {assigneeOptions.map((s: string) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="monthselect" className="text-xs text-muted-foreground">{monthLabel}</label>
                          <Select value={monthFilter} onValueChange={(e) => {
                            setMonthFilter(e);
                            setPage(0);
                          }}>
                            <SelectTrigger className="w-[160px]" data-testid="select-month-filter">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL}>{allMonthsLabel}</SelectItem>
                              {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                                <SelectItem key={month} value={month.toString()}>{new Date(0, month - 1).toLocaleString('default', { month: 'long' })}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <label htmlFor="yearselect" className="text-xs text-muted-foreground">{yearLabel}</label>
                          <Select value={yearFilter} onValueChange={(e) => {
                            setYearFilter(e);
                            setPage(0);
                          }}>
                            <SelectTrigger className="w-[160px]" data-testid="select-year-filter">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={ALL}>{allYearsLabel}</SelectItem>
                              {Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i).map(year => (
                                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      {statusFilter !== ALL || bgFilter !== ALL || assigneeFilter !== ALL || monthFilter !== ALL || yearFilter !== ALL ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="mt-5"
                          onClick={() => {
                            setPage(0);
                            setStatusFilter("all");
                            setBgFilter("all");
                            setAssigneeFilter("all");
                            setMonthFilter("all");
                            setYearFilter("all");
                            setBulkActionMode(false);
                            setSelectedEntries(new Set());
                            setBgFilterDisabledByBulk(false);
                            setAssigneeFilterDisabledByBulk(false);
                          }}
                          data-testid="button-clear-filters"
                        >
                          {clearFilterButtonLabel}
                        </Button>
                      ) : null}
                    </div>
                  )}

                  {bulkActionMode && selectedEntries.size > 0 && (
                    <div className="flex items-center gap-3 mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md" data-testid="bulk-action-bar">
                      <span className="text-sm font-medium text-blue-900">
                        {selectedEntries.size} item{selectedEntries.size === 1 ? "" : "s"} selected
                      </span>
                      <Button
                        size="sm"
                        onClick={() => setShowBulkAssignDialog(true)}
                        data-testid="button-bulk-assign"
                      >{assignToAssigneesLabel}</Button>
                    </div>
                  )}
                  <NetworkTable
                    page={page}
                    setPage={setPage}
                    paged={entries}
                    onEdit={handleEdit}
                    dashboardMeta={dashboardMeta}
                    userData={userData}
                    bulkActionMode={bulkActionMode}
                    selectedEntries={selectedEntries}
                    onToggleEntrySelection={toggleEntrySelection}
                    onToggleSelectAll={toggleSelectAll}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value={dashboardTabs?.summary.toLocaleLowerCase()} className="mt-0">
              <Summary />
            </TabsContent>
          </Tabs>}
      </main>

      <Dialog open={showBulkAssignDialog} onOpenChange={setShowBulkAssignDialog}>
        <DialogContent className="max-w-md" data-testid="dialog-bulk-assign">
          <DialogHeader>
            <DialogTitle>{dialogue?.title}</DialogTitle>
            <DialogDescription>
              {dialogue?.description(selectedEntries.size)}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedEntriesBGs.length > 1 && (
              <div className="rounded-md bg-amber-50 border border-amber-200 p-3">
                <p className="text-sm text-amber-800">
                  {dialogue?.selectedEntryDifferentBgMessage} <span className="font-semibold">{selectedEntriesBGs.join(", ")}</span>.
                  {dialogue?.showingNetwrokPlannerMessage}
                </p>
              </div>
            )}
            {selectedEntriesBGs.length === 1 && (
              <div className="rounded-md bg-blue-50 border border-blue-200 p-3">
                <p className="text-sm text-blue-800">
                  {dialogue?.filterNeworkPlannerBgMessage} <span className="font-semibold">{selectedEntriesBGs[0]}</span>
                </p>
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="asigneeselect" className="text-sm font-medium">{dialogue?.selectAssigneeLabel}</label>
              <Select value={bulkAssignee || ""} onValueChange={setBulkAssignee}>
                <SelectTrigger data-testid="select-bulk-assignee">
                  <SelectValue placeholder="Choose an assignee..." />
                </SelectTrigger>
                <SelectContent>
                  {filteredAssigneeOptions.length === 0 ? (
                    <div className="px-2 py-1.5 text-sm text-muted-foreground">
                      {messages?.noBgFoundMessage}
                    </div>
                  ) : (
                    filteredAssigneeOptions.map((assignee: string) => (
                      <SelectItem key={assignee} value={assignee}>
                        {assignee}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowBulkAssignDialog(false)}
              data-testid="button-cancel-bulk-assign"
            >
              {cancelButtonLabel}
            </Button>
            <Button
              onClick={handleBulkAssign}
              disabled={!bulkAssignee || selectedEntries.size === 0}
              data-testid="button-confirm-bulk-assign"
            >
              {assignButtonLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ExportDialog
        open={showExportDialog}
        onOpenChange={setShowExportDialog}
        exportFilters={exportFilters}
        setExportFilters={setExportFilters}
        startYear={startYear}
        currentYear={currentYear}
        bgData={bgData}
        assigneeOptions={assigneeOptions}
      />
    </>
  );
}