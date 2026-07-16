import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { NetworkTable } from "@/components/network-table";
import { StatsCards } from "@/components/stats-cards";
import { ExportDialog } from "@/components/export-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Filter, Search, X, LayoutList, LoaderCircle, Download } from "lucide-react";
import type { NetworkEntry } from "@shared/schema";
import { STATUS_FLOW } from "@/lib/constants";
import { Tabs, TabsContent } from "@/components/ui/tabs";

export default function MyQueue() {
  const [, navigate] = useLocation();
  const {
    entries, page, setPage, loadingData, searchQuery, setSearchQuery, statusFilter,
    setStatusFilter, bgFilter, monthFilter, setMonthFilter, yearFilter, setYearFilter, showFilters,
    setShowFilters, dashboardMeta, userData, bgData, userStatsData, setBgFilter, setAssigneeFilter,
  } = useNetworkEntries();
  const startYear = 2025;
  const currentYear = new Date().getFullYear();

  const { userDataFinal: userManagementUsers = [] } = useUserManagementEntries();

  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportFilters, setExportFilters] = useState({
    status: "all",
    bg: "all",
    assignee: "all",
    month: "all",
    year: "all",
  });

  const networkPlannerUsers = userManagementUsers.filter(
    (user: any) =>
      user.roles?.some(
        (r: any) => r.role_name === "Network Planner" || r.role_name === "Super User"
      )
  );
  const assigneeOptions = useMemo(() =>
    networkPlannerUsers.map((u: any) => u.full_name || u.azure_oid || "Unknown User"),
    [userManagementUsers]);

  /* ───────────────────── current user */
  const currentUserFromAuth = userData?.data;
  // Get current user from management list to access roles and business_groups
  const currentUserFromList = userManagementUsers.find((u: any) =>
    u.full_name === currentUserFromAuth?.full_name ||
    u.email === currentUserFromAuth?.email
  );
  // Get current user's role
  const currentUserRoles = currentUserFromList?.roles || currentUserFromAuth?.roles || [];
  const isNetworkPlanner = currentUserRoles.some((r: any) => r.role_name === "Network Planner");
  // Get current user's BG
  const currentUserBG = currentUserFromList?.business_groups?.[0]?.bg || currentUserFromAuth?.business_groups?.[0]?.bg;
  // Determine if BG filter should be disabled
  const isBgFilterDisabled = isNetworkPlanner && currentUserBG;

  /* ───────────────────── compute user queue stats */
  const userQueueStats = useMemo(() => {
    if (!userStatsData?.data) {
      return {
        total: 0,
        active: 0,
        draft: 0,
        productionStarted: 0,
      };
    }
    const { total_entries, by_status } = userStatsData.data;

    return {
      total: total_entries ?? 0,
      active: by_status?.find((s: any) => s.status === "Active")?.count ?? 0,
      draft: by_status?.find((s: any) => s.status === "Draft")?.count ?? 0,
      productionStarted: by_status?.find((s: any) => s.status === "Production Started")?.count ?? 0,
    };
  }, [userStatsData?.data]);

  const currentUserName = currentUserFromAuth?.full_name || currentUserFromAuth?.azure_oid;
  const hasActiveFilters = statusFilter.length > 0 || bgFilter.length > 0 || monthFilter.length > 0 || yearFilter.length > 0;

  /* ───────────────────── auto-apply filters */
  useEffect(() => {
    if (currentUserName) {
      setAssigneeFilter([currentUserName]);
    }
    // If Network Planner, lock BG to their own BG; otherwise show all BGs
    if (isNetworkPlanner && currentUserBG) {
      // Find the short_description for the user's BG
      const userBgItem = bgData?.data?.find((bg: any) => bg.name === currentUserBG);
      setBgFilter([userBgItem?.short_description || currentUserBG]);
    } else {
      // Super User or Viewer - show all BGs
      setBgFilter([]);
    }
  }, [
    currentUserName,
    setAssigneeFilter,
    setBgFilter,
    isNetworkPlanner,
    currentUserBG,
    bgData?.data,
  ]);

  /* ───────────────────── handlers */

  const handleEdit = (entry: NetworkEntry) => {
    navigate(`/edit/${entry.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
        {loadingData
          ? (<div className="flex items-center justify-center h-screen">
            <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
          </div>)
          : (<>
            <div className="flex items-center justify-between gap-4 flex-wrap" data-testid="page-header">
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
                  <LayoutList className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold" data-testid="text-page-title">My Queue</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    Showing entries assigned to you in your business group
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Cards */}
            <StatsCards stats={userQueueStats} />

            <Tabs value="entries">
              <TabsContent value="entries" className="mt-0 space-y-6">
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                      <div className="flex items-center gap-2 flex-1 min-w-[200px] max-w-md">
                        <div className="relative flex-1">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search by CBU code, description, or brand..."
                            value={searchQuery}
                            onChange={e => {
                              setSearchQuery(e.target.value);
                              setPage(0);
                            }}
                            className="pl-9"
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
                      <div className="flex items-center gap-2">
                        <Button
                          variant={showFilters ? "outline" : "secondary"}
                          size="sm"
                          onClick={() => setShowFilters(!showFilters)}
                          data-testid="button-toggle-filters"
                        >
                          <Filter className="h-4 w-4 mr-1.5" />
                          Filters
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setShowExportDialog(true)}
                          data-testid="button-export"
                        >
                          <Download className="h-4 w-4 mr-1.5" />
                          Export
                        </Button>
                      </div>
                    </div>

                    {!showFilters && (
                      <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border flex-wrap" data-testid="filters-panel">
                        <div className="flex gap-4 flex-wrap">
                          <div className="space-y-1">
                            <MultiSelect
                              name="status"
                              label="Status"
                              options={[
                                { label: "All Statuses", value: "all" },
                                ...STATUS_FLOW.map((s) => ({ label: s, value: s })),
                              ]}
                              value={statusFilter}
                              onValueChange={(value) => {
                                setStatusFilter(value.filter((v) => v !== "all"));
                                setPage(0);
                              }}
                              placeholder="All Statuses"
                              width="w-[160px]"
                              maxDisplayCount={1}
                            />
                          </div>
                          <div className="space-y-1">
                            <MultiSelect
                              name="bg"
                              label="BG"
                              options={
                                isBgFilterDisabled
                                  ? (bgData?.data
                                    ?.filter((bg: any) => bg.name === currentUserBG || bg.short_description === bgFilter[0])
                                    .map((s: any) => ({ label: s.name, value: s.short_description })) || [])
                                  : [
                                    { label: "All BGs", value: "all" },
                                    ...(bgData?.data?.map((s: any) => ({ label: s.name, value: s.short_description })) || []),
                                  ]
                              }
                              value={bgFilter}
                              onValueChange={(value) => {
                                if (!isBgFilterDisabled) {
                                  setBgFilter(value.filter((v) => v !== "all"));
                                  setPage(0);
                                }
                              }}
                              placeholder="All BGs"
                              width="w-[160px]"
                              maxDisplayCount={1}
                              disabled={isBgFilterDisabled}
                            />
                          </div>
                          <div className="space-y-1">
                            <MultiSelect
                              name="month"
                              label="Month"
                              options={
                                [
                                  { label: "All Months", value: "all" },
                                  ...Array.from({ length: 12 }, (_, i) => i + 1).map((month) => ({
                                    label: new Date(0, month - 1).toLocaleString("default", { month: "long" }),
                                    value: month.toString(),
                                  })),
                                ]
                              }
                              value={monthFilter}
                              onValueChange={(value) => {
                                setMonthFilter(value.filter((v) => v !== "all"));
                                setPage(0);
                              }}
                              placeholder="All Months"
                              width="w-[160px]"
                              maxDisplayCount={1}
                            />
                          </div>
                          <div className="space-y-1">
                            <MultiSelect
                              name="year"
                              label="Year"
                              options={
                                [
                                  { label: "All Years", value: "all" },
                                  ...Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i).map((year) => ({
                                    label: year.toString(),
                                    value: year.toString(),
                                  })),
                                ]
                              }
                              value={yearFilter}
                              onValueChange={(value) => {
                                setYearFilter(value.filter((v) => v !== "all"));
                                setPage(0);
                              }}
                              placeholder="All Years"
                              width="w-[160px]"
                              maxDisplayCount={1}
                            />
                          </div>
                        </div>
                        {hasActiveFilters ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="mt-5"
                            onClick={() => {
                              setPage(0);
                              setStatusFilter([]);
                              setMonthFilter([]);
                              setYearFilter([]);
                              setBgFilter([]);
                            }}
                            data-testid="button-clear-filters"
                          >
                            Clear filters
                          </Button>
                        ) : null}
                      </div>
                    )}

                    {loadingData ? (
                      <div className="space-y-2">
                        {[1, 2, 3, 4, 5].map(i => (
                          <Skeleton key={i} className="h-12 w-full" />
                        ))}
                      </div>
                    ) : (
                      <NetworkTable
                        page={page}
                        setPage={setPage}
                        paged={entries}
                        onEdit={handleEdit}
                        dashboardMeta={dashboardMeta}
                        userData={userData}
                      />
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            <ExportDialog
              open={showExportDialog}
              onOpenChange={setShowExportDialog}
              exportFilters={exportFilters}
              setExportFilters={setExportFilters}
              startYear={startYear}
              currentYear={currentYear}
              bgData={bgData}
              assigneeOptions={assigneeOptions}
              isMyQueuePage={true}
              currentUserName={currentUserName}
              currentUserBG={currentUserBG}
              isNetworkPlanner={isNetworkPlanner}
            />
          </>)}
      </main>
    </div>
  );
}
