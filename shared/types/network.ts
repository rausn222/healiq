export type NeworkProps = {
    isCurrentUserSuperUser: boolean,
    isCurrentUserNetworkPlanner: boolean,
    bulkActionMode: boolean,
    selectedEntries: Set<string>;
    bgFilterDisabledByBulk: boolean,
    assigneeFilterDisabledByBulk: boolean,
    assigneeOptions: string[];
    bgFilterValue: string;
    currentUserName: string;
    isBGLead: boolean;
    setBulkActionMode: (bulkActionMode: boolean) => void,
    setSelectedEntries: (selectedEntries: Set<string>) => void,
    setShowBulkAssignDialog: (showBulkAssignDialogue: boolean) => void,
    setShowExportDialog: (showExportDialogue: boolean) => void,
    setBgFilterDisabledByBulk: (bgFilterDisabledByBulk: boolean) => void,
    setAssigneeFilterDisabledByBulk: (assigneeFilterDisabledByBulk: boolean) => void,
    // Network entries hook values — passed from dashboard/index.tsx (single hook instance)
    entries: any[],
    stats: any,
    searchQuery: string,
    setSearchQuery: (q: string) => void,
    page: number,
    setPage: (p: number) => void,
    bgFilter: string[];
    setBgFilter: (f: string[]) => void,
    showFilters: boolean,
    setShowFilters: (s: boolean) => void,
    statusFilter: string[],
    setStatusFilter: (f: string[]) => void,
    networkTypeFilter: string[];
    setNetworkTypeFilter: (f: string[]) => void,
    networkTypeData: any,
    bgData: any,
    assigneeFilter: string[],
    setAssigneeFilter: (f: string[]) => void,
    monthFilter: string[],
    setMonthFilter: (f: string[]) => void,
    yearFilter: string[],
    setYearFilter: (f: string[]) => void,
    dashboardMeta: any,
    userData: any,
}
