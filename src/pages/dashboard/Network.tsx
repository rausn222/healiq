import { NetworkTable } from "@/components/network-table";
import { StatsCards } from "@/components/stats-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MultiSelect } from "@/components/ui/multi-select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { allAssigneesLabel, allBgsLabel, allMonthsLabel, allYearsLabel, assigneeLabel, assignToAssigneesLabel, bgLabel, BulkActionAssigneeLabel, currentYear, monthLabel, networkTypeLabel, allNetworkTypesLabel, SeachPlaceholderNetwork, startYear, statusLabel, tooltipForBulkAction, yearLabel } from "@/constants/dashboard";
import { allStatusLabel, clearFilterButtonLabel, filtersLabel, STATUS_FLOW } from "@/lib/constants";
import type { NetworkEntry } from "@shared/schema";
import { NeworkProps } from "@shared/types/network";
import { Filter, Search, Users, X } from "lucide-react";
import { useLocation } from "wouter";

export default function Network({ isCurrentUserSuperUser, isCurrentUserNetworkPlanner, bulkActionMode, setBulkActionMode,
  selectedEntries, setSelectedEntries, setShowBulkAssignDialog, setShowExportDialog, bgFilterDisabledByBulk,
  assigneeFilterDisabledByBulk, setAssigneeFilterDisabledByBulk, assigneeOptions, setBgFilterDisabledByBulk, isBGLead, bgFilterValue, currentUserName,
  entries, stats, searchQuery, setSearchQuery, page, setPage, bgFilter, setBgFilter, showFilters, setShowFilters,
  statusFilter, setStatusFilter, networkTypeFilter, setNetworkTypeFilter, networkTypeData, bgData, assigneeFilter, setAssigneeFilter, monthFilter, setMonthFilter, yearFilter,
  setYearFilter, dashboardMeta, userData,
}: Readonly<NeworkProps>) {

  const [, navigate] = useLocation();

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
          setBgFilter([bgFilterValue]);
        }
        setBgFilterDisabledByBulk(true);
        setAssigneeFilterDisabledByBulk(false);
      } else {
        // Regular Network Planner: set and disable both BG and assignee filters
        if (bgFilterValue) {
          setBgFilter([bgFilterValue]);
        }
        setAssigneeFilter([currentUserName]);
        setBgFilterDisabledByBulk(true);
        setAssigneeFilterDisabledByBulk(true);
      }
    }
    setBulkActionMode(!bulkActionMode);
    setPage(0);
    setSelectedEntries(new Set());
  };

  return (
    <>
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
                        disabled={isCurrentUserSuperUser && bgFilter.length !== 1}
                        data-testid="button-bulk-action"
                        className="flex-1 sm:flex-none disabled:cursor-not-allowed"
                      >
                        <Users className="h-4 w-4 mr-1.5" />
                        {BulkActionAssigneeLabel}
                      </Button>
                    </div>
                  </TooltipTrigger>
                  {isCurrentUserSuperUser && bgFilter.length === 0 && (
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
            </div>
          </div>

          {showFilters && (
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border flex-wrap" data-testid="filters-panel">
              <div className="flex gap-4 flex-wrap">
                <div className="space-y-1">
                  <MultiSelect
                    name="status"
                    label={statusLabel}
                    options={[
                      { label: allStatusLabel, value: "all" },
                      ...STATUS_FLOW.map(s => ({ label: s, value: s })),
                      { label: "Inactive", value: "Inactive" }
                    ]}
                    value={statusFilter}
                    onValueChange={(value) => {
                      setStatusFilter(value.filter(v => v !== "all"));
                      setPage(0);
                    }}
                    placeholder={allStatusLabel}
                    width="w-[160px]"
                    maxDisplayCount={1}
                  />
                </div>
                <div className="space-y-1">
                  <MultiSelect
                    name="bg"
                    label={bgLabel}
                    options={[
                      { label: allBgsLabel, value: "all" },
                      ...(bgData?.data?.map((s: any) => ({
                        label: s.name,
                        value: s.short_description,
                        disabled: bgFilterDisabledByBulk
                      })) || [])
                    ]}
                    value={bgFilter}
                    onValueChange={(value) => {
                      const filtered = value.filter(v => v !== "all");
                      setBgFilter(filtered);
                      setPage(0);
                      // If bulk action is on, turn it off when BG filter changes
                      if (bulkActionMode) {
                        setBulkActionMode(false);
                        setSelectedEntries(new Set());
                      }
                    }}
                    placeholder={allBgsLabel}
                    width="w-[160px]"
                    disabled={bgFilterDisabledByBulk}
                    maxDisplayCount={1}
                  />
                </div>
                <div className="space-y-1">
                  <MultiSelect
                    name="network-type"
                    label={networkTypeLabel}
                    options={[
                      { label: allNetworkTypesLabel, value: "all" },
                      ...(networkTypeData?.data?.map((s: any) => ({
                        label: s.network_type_code,
                        value: s.network_type_code,
                      })) || [])
                    ]}
                    value={networkTypeFilter}
                    onValueChange={(value) => {
                      setNetworkTypeFilter(value.filter(v => v !== "all"));
                      setPage(0);
                    }}
                    placeholder={allNetworkTypesLabel}
                    width="w-[160px]"
                    maxDisplayCount={1}
                    isSearchable={true}
                  />
                </div>
                <div className="space-y-1">
                  <MultiSelect
                    name="assignee"
                    label={assigneeLabel}
                    options={[
                      { label: allAssigneesLabel, value: "all" },
                      ...assigneeOptions.map((s: string) => ({ label: s, value: s }))
                    ]}
                    value={assigneeFilter}
                    onValueChange={(value) => {
                      setAssigneeFilter(value.filter(v => v !== "all"));
                      setPage(0);
                    }}
                    placeholder={allAssigneesLabel}
                    width="w-[160px]"
                    disabled={assigneeFilterDisabledByBulk}
                    maxDisplayCount={1}
                    isSearchable={true}
                  />
                </div>
                <div className="space-y-1">
                  <MultiSelect
                    name="month"
                    label={monthLabel}
                    options={[
                      { label: allMonthsLabel, value: "all" },
                      ...Array.from({ length: 12 }, (_, i) => i + 1).map(month => ({
                        label: new Date(0, month - 1).toLocaleString('default', { month: 'long' }),
                        value: month.toString()
                      }))
                    ]}
                    value={monthFilter}
                    onValueChange={(value) => {
                      setMonthFilter(value.filter(v => v !== "all"));
                      setPage(0);
                    }}
                    placeholder={allMonthsLabel}
                    width="w-[160px]"
                    maxDisplayCount={1}
                  />
                </div>
                <div className="space-y-1">
                  <MultiSelect
                    name="year"
                    label={yearLabel}
                    options={[
                      { label: allYearsLabel, value: "all" },
                      ...Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i).map(year => ({
                        label: year.toString(),
                        value: year.toString()
                      }))
                    ]}
                    value={yearFilter}
                    onValueChange={(value) => {
                      setYearFilter(value.filter(v => v !== "all"));
                      setPage(0);
                    }}
                    placeholder={allYearsLabel}
                    width="w-[160px]"
                    maxDisplayCount={1}
                  />
                </div>
              </div>
              {statusFilter.length > 0 || bgFilter.length > 0 || networkTypeFilter.length > 0 || assigneeFilter.length > 0 || monthFilter.length > 0 || yearFilter.length > 0 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-5"
                  onClick={() => {
                    setPage(0);
                    setStatusFilter([]);
                    setBgFilter([]);
                    setNetworkTypeFilter([]);
                    setAssigneeFilter([]);
                    setMonthFilter([]);
                    setYearFilter([]);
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
    </>
  )
}