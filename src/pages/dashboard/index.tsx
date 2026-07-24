import { useMemo, useState, useEffect, useRef } from "react";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ExportDialog } from "@/components/export-dialog";
import { UploadFtrExcelDialog } from "@/components/upload-ftr-excel-dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { BarChart3, LayoutList, PieChart, LoaderCircle, Download, FileSpreadsheet } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { currentYear, dashbaordDescription, dashboardHeader, dashboardTabs, dialogue, messages, startYear, TOAST_MESSAGES } from "@/constants/dashboard";
import { ALL, applicationRole, assignButtonLabel, cancelButtonLabel, exportLabel, NA, unknownUser } from "@/lib/constants";
import Summary from "./Summary";
import Network from "./Network";

export default function Dashboard() {
  const { entries, loadingData, searchQuery, setSearchQuery, statusFilter, setStatusFilter, bgFilter, setBgFilter,
    assigneeFilter, setAssigneeFilter, monthFilter, setMonthFilter, yearFilter,
    setYearFilter, networkTypeFilter, setNetworkTypeFilter, showFilters, setShowFilters, userData, bgData, networkTypeData, stats, page, setPage, dashboardMeta,
  } = useNetworkEntries();
  const { userDataFinal: userManagementUsers = [] } = useUserManagementEntries();
  const networkPlannerUsers = userManagementUsers.filter(
    (user: any) =>
      user.is_active &&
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
  const [showUploadDialog, setShowUploadDialog] = useState(false);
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
        networkTypeFilter: { value: filters.networkTypeFilter, setter: setNetworkTypeFilter, current: networkTypeFilter },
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
      networkTypeFilter,
      assigneeFilter,
      monthFilter,
      yearFilter,
      searchQuery,
      showFilters,
      activeTab,
    };
    sessionStorage.setItem("dashboardFilters", JSON.stringify(filtersToSave));
  }, [statusFilter, bgFilter, networkTypeFilter, assigneeFilter, monthFilter, yearFilter, searchQuery, showFilters, activeTab]);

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
  const isViewer = currentUserFromAuth?.roles?.some((r: any) => r.role_name === applicationRole.viewer);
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
    const bgsToCheck = bulkActionMode && bgFilter.length > 0 ? bgFilter : selectedEntriesBGs;

    if (bgsToCheck.length !== 1) {
      return networkPlannerUsers.map((u: any) => u.full_name || u.azure_oid || unknownUser);
    }

    const selectedBG = bgsToCheck[0];

    // If selectedBG is a child BG, also match users assigned to the parent BG
    const bgList: any[] = bgData?.data || [];
    const bgItem = bgList.find((b: any) => b.short_description === selectedBG || b.name === selectedBG);
    const parentBgItem = bgItem?.parent_group
      ? bgList.find((p: any) => String(p.bg_id) === String(bgItem.parent_group))
      : null;
    const parentBG: string | null = parentBgItem?.short_description || null;

    // Exclude current user if they are a network planner without BG lead role
    const shouldExcludeCurrentUser = isCurrentUserNetworkPlanner && !isCurrentUserSuperUser && !isBGLead;

    return networkPlannerUsers
      .filter((u: any) => {
        const isSuperUser = u.roles?.some((r: any) => r.role_name === applicationRole?.superUser);
        const matchesBG = u?.business_groups?.some(
          (bg: any) => bg.bg === selectedBG || (parentBG && bg.bg === parentBG)
        );
        const isCurrentUser = u.full_name === currentUserFromAuth?.full_name || u.email === currentUserFromAuth?.email;

        if (shouldExcludeCurrentUser && isCurrentUser) {
          return false;
        }
        return isSuperUser || matchesBG;
      })
      .map((u: any) => u.full_name || u.azure_oid || unknownUser);
  }, [selectedEntriesBGs, networkPlannerUsers, bulkActionMode, bgFilter, bgData, isCurrentUserNetworkPlanner, isCurrentUserSuperUser, isBGLead, currentUserFromAuth]);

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
        setBgFilter([bgFilterValue]);
        setAssigneeFilter(currentUserName);
      }
      networkPlannerInitialized.current = true;
    }
  }, [isCurrentUserNetworkPlanner, currentUserBG, currentUserName, bgFilterValue]);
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
      toast(TOAST_MESSAGES?.errorMessage);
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
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
              <TabsList className="flex flex-wrap gap-2">
                <TabsTrigger value="summary" data-testid="tab-summary" className="gap-1.5">
                  <PieChart className="h-3.5 w-3.5" />
                  {dashboardTabs?.summary}
                </TabsTrigger>

                <TabsTrigger value="entries" data-testid="tab-entries" className="gap-1.5">
                  <LayoutList className="h-3.5 w-3.5" />
                  {dashboardTabs?.entries}
                </TabsTrigger>
              </TabsList>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowUploadDialog(true)}
                  data-testid="button-upload-ftr"
                  disabled={isViewer}
                >
                  <FileSpreadsheet className="h-4 w-4 mr-1.5 text-emerald-700" />
                  Upload FTR Excel
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowExportDialog(true)}
                  data-testid="button-export"
                >
                  <Download className="h-4 w-4 mr-1.5" />
                  {exportLabel}
                </Button>
              </div>
            </div>

            <TabsContent value="entries" className="mt-0 space-y-6">
              <Network
                isCurrentUserSuperUser={isCurrentUserSuperUser}
                isCurrentUserNetworkPlanner={isCurrentUserNetworkPlanner}
                bulkActionMode={bulkActionMode}
                setBulkActionMode={setBulkActionMode}
                selectedEntries={selectedEntries}
                setSelectedEntries={setSelectedEntries}
                setShowBulkAssignDialog={setShowBulkAssignDialog}
                setShowExportDialog={setShowExportDialog}
                bgFilterDisabledByBulk={bgFilterDisabledByBulk}
                assigneeFilterDisabledByBulk={assigneeFilterDisabledByBulk}
                setAssigneeFilterDisabledByBulk={setAssigneeFilterDisabledByBulk}
                assigneeOptions={assigneeOptions}
                setBgFilterDisabledByBulk={setBgFilterDisabledByBulk}
                isBGLead={isBGLead}
                currentUserName={currentUserName}
                bgFilterValue={bgFilterValue}
                entries={entries}
                stats={stats}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                page={page}
                setPage={setPage}
                bgFilter={bgFilter}
                setBgFilter={setBgFilter}
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                networkTypeFilter={networkTypeFilter}
                setNetworkTypeFilter={setNetworkTypeFilter}
                networkTypeData={networkTypeData}
                bgData={bgData}
                assigneeFilter={assigneeFilter}
                setAssigneeFilter={setAssigneeFilter}
                monthFilter={monthFilter}
                setMonthFilter={setMonthFilter}
                yearFilter={yearFilter}
                setYearFilter={setYearFilter}
                dashboardMeta={dashboardMeta}
                userData={userData}
              />
            </TabsContent>

            <TabsContent value={dashboardTabs?.summary.toLocaleLowerCase()} className="mt-0">
              <Summary />
            </TabsContent>
          </Tabs>}
      </main>

      <UploadFtrExcelDialog open={showUploadDialog} onOpenChange={setShowUploadDialog} />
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