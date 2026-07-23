export const startYear = 2025;
export const currentYear = new Date().getFullYear();
export const dashboardTabs = {
  summary: "Summary",
  entries: "Network"
};
export const dashboardHeader = "Network Visibility";
export const dashbaordDescription = "Central portal for managing network visibility across all categories";
export const allBgsLabel = "All BGs";
export const allAssigneesLabel = "All Assignees";
export const allMonthsLabel = "All Months";
export const allYearsLabel = "All Years";
export const assignToAssigneesLabel = "Assign to Assignee";
export const messages = {
  networkTransitionComplete: "Network Transition Complete",
  noPendingMessage: "No pending entries",
  noDataMessage: "No data",
  noBgFoundMessage: "No network planners found for this BG",
};
export const pipelineStatus = "Status Pipeline"
export const businessGroupStatus = "By Business Group";
export const pendingByStatusLabel = "Pending by Status";
export const pendingByassigneeLabel = "Pending by Assignee";
export const pendingTableHeaders = {
  status: "Status",
  items: "Items",
  avgAge: "Avg Age",
  lessThan30: "< 30 days",
  between1to3: "1-3 months",
  greaterThan3: "> 3 months"
};
export const businessGroupLabel = "Business Group";
export const totalLabel = "Total";
export const dialogue = {
  title: "Assign Selected Entries",
  description: (count: number) =>
    `Assign the ${count} selected entries to a network planner`,
  selectAssigneeLabel: 'Select Assignee',
  filterNeworkPlannerBgMessage: 'Filtering network planners for Business Group:',
  selectedEntryDifferentBgMessage: "Selected entries have different Business Groups:",
  showingNetwrokPlannerMessage: "Showing network planners from all groups."
};
export const SUMMARY_CARDS = [
  { key: "total_entries", label: "Total Entries", accent: "from-[#1f36c7] to-[#0d8ecf]", testId: "summary-total" },
  { key: "draft", label: "Draft", accent: "from-slate-500 to-slate-400", testId: "summary-draft" },
  { key: "active", label: "Active", accent: "from-green-600 to-green-400", testId: "summary-active" },
  { key: "nw_complete", label: "NW Complete", accent: "from-emerald-600 to-emerald-400", testId: "summary-complete" },
] as const;

export const TOAST_MESSAGES = {
  invalidSelection: {
    title: "Invalid selection",
    description: "Please select entries and an assignee",
    variant: "destructive" as const,
  },
  errorMessage: {
    title: "Error",
    description: "Failed to assign entries",
    variant: "destructive" as const,
  }
};

export const BulkActionAssigneeLabel = "Bulk Action for Assignee";
export const SeachPlaceholderNetwork = "Search by CBU code, description, or brand...";
export const tooltipForBulkAction = "Please select one BG from the BG filter to enable Bulk Action";
export const statusLabel = "Status";
export const bgLabel = "BG";
export const networkTypeLabel = "Network Type";
export const allNetworkTypesLabel = "All Network Types";
export const assigneeLabel = "Assignee";
export const monthLabel = "Month";
export const yearLabel = "Year";