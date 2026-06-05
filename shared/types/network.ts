export type NeworkProps = {
    isCurrentUserSuperUser: boolean,
    isCurrentUserNetworkPlanner: boolean,
    bulkActionMode: boolean,
    selectedEntries: Set<string>;
    bgFilterDisabledByBulk: boolean,
    assigneeFilterDisabledByBulk: boolean,
    assigneeOptions: string[];
    setBulkActionMode: (bulkActionMode: boolean) => void,
    setSelectedEntries: (selectedEntries: Set<string>) => void,
    toggleBulkMode: () => void,
    setShowBulkAssignDialog: (showBulkAssignDialogue: boolean) => void,
    setShowExportDialog: (showExportDialogue: boolean) => void,
    setBgFilterDisabledByBulk: (bgFilterDisabledByBulk: boolean) => void,
    setAssigneeFilterDisabledByBulk: (assigneeFilterDisabledByBulk: boolean) => void,
}