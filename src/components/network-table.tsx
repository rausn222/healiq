import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { NetworkEntry } from "@shared/schema";
import type { LifecycleEntry } from "@/controllers/useLifecycleData";
import { getLifecycleFlagClasses } from "@/controllers/useLifecycleData";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getNetworkChangeTypeName } from "@/lib/constants";

interface NetworkTableProps {
  page: any;
  setPage: any;
  paged: any;
  onEdit: (entry: NetworkEntry) => void;
  lifecycleMap?: Record<string, LifecycleEntry>;
  dashboardMeta: any;
  userData: any;
  bulkActionMode?: boolean;
  selectedEntries?: Set<string>;
  onToggleEntrySelection?: (entryId: string) => void;
  onToggleSelectAll?: () => void;
}

const getDays = (cbuCreationDate: string | null | undefined): number => {
  if (!cbuCreationDate) return 0;
  const [year, month, day] = cbuCreationDate.split("-").map(Number);
  return Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(year, month - 1, day).setHours(0, 0, 0, 0)) / 86400000);
};

const PAGE_SIZE = 10;

function getStatusVariant(status: string | null): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "Active": return "default";
    case "Draft": return "secondary";
    case "Production Started": return "outline";
    case "Pricing Updated": return "outline";
    case "FTR Approved": return "default";
    case "Stock Movement Initiated": return "default";
    case "Network transition complete": return "default";
    default: return "secondary";
  }
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function LifecycleFlag({ lifecycle }: Readonly<{ lifecycle?: LifecycleEntry }>) {
  if (!lifecycle?.colorFlag) return null;

  const flagClasses = getLifecycleFlagClasses(lifecycle.colorFlag);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${flagClasses}`}
          data-testid={`flag-${lifecycle.entryId}`}
        />
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">{lifecycle.flagLabel}</p>
        {lifecycle.doh !== null && (
          <p className="text-muted-foreground">DOH: {lifecycle.doh} days</p>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

function NetworkChangeTypeCell({ code, name }: Readonly<{ code?: string | null; name?: string | null }>) {
  if (!code) return <span className="text-muted-foreground">-</span>;

  const displayName = name || getNetworkChangeTypeName(code);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="text-sm cursor-help">{code}</span>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs max-w-[250px]">
        <p>{displayName}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function NetworkTable({
  page,
  setPage,
  paged,
  onEdit,
  dashboardMeta,
  userData,
  bulkActionMode = false,
  selectedEntries = new Set(),
  onToggleEntrySelection,
  onToggleSelectAll
}: Readonly<NetworkTableProps>) {
  const totalPages = Math.max(1, Math.ceil(dashboardMeta.total / PAGE_SIZE));
  const getVisiblePages = () => {
    const start = Math.max(0, page - 1);
    const end = Math.min(totalPages - 1, start + 2);

    // Adjust start if we're at the end
    const adjustedStart = Math.max(0, end - 2);

    return Array.from(
      { length: end - adjustedStart + 1 },
      (_, i) => adjustedStart + i
    );
  };

  const visiblePages = getVisiblePages();

  const isNetworkPlannerBgLeadMatch = (entryBg: string): boolean => {
    const isNetworkPlanner =
      userData?.data.roles?.some(
        (role: any) => role.role_name === "Network Planner"
      ) ?? false;

    const isBgLeadForEntry =
      userData?.data.business_groups?.some(
        (group: any) => group.bg_lead === true && group.bg === entryBg
      ) ?? false;

    return isNetworkPlanner && isBgLeadForEntry;
  };

  const isSuperUser = (): boolean => {
    return userData?.data.roles?.some(
      (role: any) => role.role_name === "Super User"
    ) ?? false;
  };

  const isViewer = (): boolean => {
    return userData?.data.roles?.some(
      (role: any) => role.role_name === "Viewer"
    ) ?? false;
  };

  const isUserAssignedToCBU = (entry: NetworkEntry): boolean => {
    if (!entry.assignedPerson) return false;
    // Check if the entry's assigned person matches the current user's full_name
    return entry.assignedPerson === userData?.data?.full_name;
  };

  const isBGLeadForEntry = (entry: NetworkEntry): boolean => {
    const entryBg = entry.bg || entry.business_group;
    if (!entryBg) return false;
    return userData?.data.business_groups?.some(
      (group: any) => group.bg_lead === true && group.bg === entryBg
    ) ?? false;
  };

  const canEditEntry = (entry: NetworkEntry): boolean => {
    // Viewers cannot edit
    if (isViewer()) return false;

    // Enable if user is assigned to CBU, BG lead, or super user
    return isUserAssignedToCBU(entry) || isBGLeadForEntry(entry) || isSuperUser();
  };

  return (
    <TooltipProvider>
      <div data-testid="network-table-container">
        <div className="rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-gradient-to-r from-[#1f36c7]/5 via-[#0d8ecf]/5 to-[#00b0d7]/5">
                {bulkActionMode && (
                  <TableHead className="w-[50px] font-semibold text-xs">
                    <button
                      onClick={onToggleSelectAll}
                      className="flex items-center justify-center"
                      title={selectedEntries.size === paged.length ? "Deselect all" : "Select all"}
                    >
                      <input
                        type="checkbox"
                        checked={paged.length > 0 && selectedEntries.size === paged.length}
                        onChange={() => { }}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </button>
                  </TableHead>
                )}
                <TableHead className="w-[120px] font-semibold text-xs">CBU Code</TableHead>
                <TableHead className="font-semibold text-xs">Material Description</TableHead>
                <TableHead className="font-semibold text-xs">Brand</TableHead>
                <TableHead className="font-semibold text-xs">BG</TableHead>
                <TableHead className="font-semibold text-xs">Type of Network</TableHead>
                <TableHead className="font-semibold text-xs">Assigned Person</TableHead>
                <TableHead className="font-semibold text-xs">CBU Created Date</TableHead>
                <TableHead className="font-semibold text-xs">Status</TableHead>
                <TableHead className="font-semibold text-xs">CBU Ageing</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paged.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={bulkActionMode ? 11 : 10} className="h-32 text-center text-muted-foreground">
                    No network entries found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                paged.map((entry: any, idx: any) => {
                  const isSelected = selectedEntries.has(entry.id);
                  return (
                    <TableRow
                      key={entry.id}
                      className={`group transition-colors cursor-pointer hover:bg-blue-100/50 ${idx % 2 === 0 ? "" : "bg-muted/20"} ${isSelected ? "bg-blue-50" : ""}`}
                      data-testid={`row-entry-${entry.id}`}
                      onClick={() => {
                        // Only navigate if not clicking on checkbox
                        if (bulkActionMode) {
                          onToggleEntrySelection?.(entry.id);
                        } else {
                          onEdit(entry);
                        }
                      }}
                    >
                      {bulkActionMode && (
                        <TableCell className="w-[50px]" onClick={(e) => {
                          e.stopPropagation();
                          onToggleEntrySelection?.(entry.id);
                        }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => { }}
                            className="w-4 h-4 cursor-pointer"
                          />
                        </TableCell>
                      )}
                      <TableCell className="font-mono text-sm font-medium" data-testid={`text-cbu-${entry.id}`}>
                        {entry.cbuCode || "-"}
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate text-sm" data-testid={`text-desc-${entry.id}`}>
                        {entry.materialDescription || "-"}
                      </TableCell>
                      <TableCell className="text-sm font-medium">{entry.brand_name || "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{entry.business_group_description || "-"}</TableCell>
                      <TableCell data-testid={`text-network-type-${entry.id}`}>
                        <NetworkChangeTypeCell code={entry.typeOfNetwork} name={entry.typeOfNetworkName} />
                      </TableCell>
                      <TableCell className="text-sm" data-testid={`text-assigned-${entry.id}`}>
                        {entry.assignedPerson ? (
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#1f36c7] to-[#0d8ecf] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                              {entry.assignedPerson.split(" ").map((n: any) => n[0]).join("").slice(0, 2)}
                            </div>
                            <span className="truncate max-w-[100px]">{entry.assignedPerson}</span>
                          </div>
                        ) : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground" data-testid={`text-date-${entry.id}`}>
                        {formatDate(entry.cbuCreatedDate)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(entry.networkStatus)} data-testid={`badge-status-${entry.id}`}>
                          {entry.networkStatus || "Draft"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground" data-testid={`text-date-${entry.id}`}>
                        {entry.networkStatus === "Draft" ? (
                          <span>{getDays(entry.cbuCreatedDate)} {getDays(entry.cbuCreatedDate) === 1 ? "day" : "days"}</span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        {(
          <div className="flex items-center justify-between gap-2 mt-4 px-1">
            <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
              Showing {page * PAGE_SIZE + 1}-
              {Math.min((page + 1) * PAGE_SIZE, dashboardMeta.total)} of{" "}
              {dashboardMeta.total}
            </p>

            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage((p: any) => p - 1)}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {visiblePages.map((i) => (
                <Button
                  key={i}
                  size="sm"
                  variant={page === i ? "default" : "outline"}
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </Button>
              ))}

              <Button
                size="sm"
                variant="outline"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p: any) => p + 1)}
                data-testid="button-next-page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
