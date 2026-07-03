import { useLocation } from "wouter";
import { CcrLineItem } from "@shared/types/ccr";
import { CCR_TABLE_HEADERS } from "@/constants/ccr";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TriggerBadge, TriggerDot } from "./TriggerBadge";
import { CustomerTypeBadge, ExecutionTypeBadge, SlaBadge } from "./CcrStatusBadge";
import { LoaderCircle, ExternalLink, Network, BookOpen, PlusCircle } from "lucide-react";

interface WorkspaceTableProps {
  data: CcrLineItem[];
  isLoading: boolean;
  onViewDetails: (item: CcrLineItem) => void;
}

function DohCell({ successorDoh, predecessorDoh }: { successorDoh: number | null; predecessorDoh: number | null }) {
  if (successorDoh === null || predecessorDoh === null) {
    return <span className="text-xs text-muted-foreground">—</span>;
  }
  const approvalReady = successorDoh > 5 && predecessorDoh < 3;
  return (
    <div className="flex flex-col gap-0.5 text-xs">
      <span className={approvalReady ? "text-emerald-700 font-semibold" : "text-muted-foreground"}>
        Succ: {successorDoh}d
      </span>
      <span className={predecessorDoh < 3 ? "text-red-600 font-semibold" : "text-muted-foreground"}>
        Pred: {predecessorDoh}d
      </span>
    </div>
  );
}

export function WorkspaceTable({ data, isLoading, onViewDetails }: Readonly<WorkspaceTableProps>) {
  const [, navigate] = useLocation();
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <LoaderCircle className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-2">
        <span className="text-sm">No items in this group</span>
      </div>
    );
  }

  return (
    <div className="rounded-xl border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.basepack}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.successorCbu}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.predecessorCbu}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.customerChain}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.changeType}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.customerType}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.trigger}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.doh}</TableHead>
            <TableHead className="text-xs font-semibold">{CCR_TABLE_HEADERS.executionType}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, i) => (
            <TableRow
              key={item.id}
              className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}
              data-testid={`ccr-row-${item.id}`}
            >
              {/* Basepack */}
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-mono font-semibold">{item.basepack}</span>
                  <span className="text-[10px] text-muted-foreground max-w-[140px] truncate">
                    {item.basepakDescription}
                  </span>
                </div>
              </TableCell>

              {/* Successor CBU */}
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-mono font-semibold">{item.cbu}</span>
                  <SlaBadge breached={item.slaBreached} agingDays={item.slaAgingDays} />
                </div>
              </TableCell>

              {/* Predecessor CBU */}
              <TableCell>
                <span className="text-xs font-mono text-muted-foreground">{item.predecessorCbu}</span>
              </TableCell>

              {/* Customer Chain */}
              <TableCell>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium">{item.customerChain}</span>
                  <span className="text-[10px] text-muted-foreground font-mono">{item.customerCode}</span>
                </div>
              </TableCell>

              {/* Change Type */}
              <TableCell>
                <span className="text-xs">{item.changeType}</span>
              </TableCell>

              {/* Customer Type */}
              <TableCell>
                <CustomerTypeBadge coverage={item.customerCoverage} behavior={item.customerBehavior} />
              </TableCell>

              {/* Trigger */}
              <TableCell>
                <div className="flex items-center gap-1.5">
                  <TriggerDot color={item.triggerColor} />
                  <TriggerBadge state={item.triggerState} color={item.triggerColor} showLabel={false} />
                </div>
              </TableCell>

              {/* DOH */}
              <TableCell>
                <DohCell successorDoh={item.successorDoh} predecessorDoh={item.predecessorDoh} />
              </TableCell>

              {/* Execution Type */}
              <TableCell>
                <ExecutionTypeBadge type={item.executionType} />
              </TableCell>

              {/* Actions */}
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewDetails(item)}
                    className="h-7 px-2 text-xs gap-1"
                    data-testid={`ccr-view-${item.id}`}
                  >
                    <ExternalLink className="h-3 w-3" />
                    View
                  </Button>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/view/${item.cbu}`)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-[#1f36c7]"
                        data-testid={`ccr-np-${item.id}`}
                      >
                        <Network className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      View in Network Planner
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/basepack-details/${item.basepack}`)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-[#0d8ecf]"
                        data-testid={`ccr-pb-${item.id}`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      View in Paid Bible
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/dashboard?raiseNwChange=${item.cbu}`)}
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-emerald-600"
                        data-testid={`ccr-raise-nw-${item.id}`}
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="text-xs">
                      Raise NW Change
                    </TooltipContent>
                  </Tooltip>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
