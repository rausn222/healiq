import {useState, Fragment} from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import {ChevronDown, ChevronRight, BarChart2, Package} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ICbuRecord } from "@/../shared/types/basepack-details";
import { NwStatusBadge } from "@/components/Badges";
import clsx from "clsx";



function DepotMstnBreakdown({ mstnByDepot, depots }: { readonly mstnByDepot: Readonly<Record<string, number>>; readonly depots: readonly string[] }) {
  const entries = depots.filter(d => mstnByDepot[d] != null).map(d => ({ depot: d, pct: mstnByDepot[d] }));
  if (!entries.length) return null;
  return (
    <div className="px-5 py-4 bg-slate-50/80 border-t border-slate-100">
      <div className="flex items-center gap-1.5 mb-3">
        <BarChart2 className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">Depot-Level MSTN %</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {entries.map(({ depot, pct }) => (
          <div key={depot} className="flex flex-col gap-1" data-testid={`depot-mstn-${depot}`}>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-medium text-slate-700">{depot}</span>
              <span className={clsx("text-xs font-bold", pct >= 80 ? "text-emerald-600" : "text-amber-600")}>
                {pct}%
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={clsx("h-full rounded-full transition-all", pct >= 80 ? "bg-emerald-500" : "bg-amber-400")}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


export const CbusTab = ({cbus}: { cbus: ICbuRecord[] }) => {
    const [expandedId, setExpandedId] = useState<string | null>(null);
    if (!cbus.length) {
        return (
            <div className="py-16 text-center">
                <Package className="h-9 w-9 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm font-medium text-muted-foreground">No CBU records found for this basepack.</p>
            </div>
        );
    }

    return (
        <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">
        <Table>
            <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                    <TableHead className="text-xs py-3 w-8" />
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">CBU Code</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">Description</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">Network Status</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">Clusters</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">Depots</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600">Channels</TableHead>
                    <TableHead className="text-xs py-3 font-semibold text-slate-600 text-right">MSTN %</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {cbus.map((cbu) => {
                    const geos = cbu.geography ?? [];
                    const depots: string[] = Array.isArray(cbu.depots ?? cbu.depot)
                        ? (cbu.depots ?? cbu.depot) as string[]
                        : [];
                    const channels = cbu.channel ?? [];
                    const mstnByDepot = cbu.mstnByDepot ?? {};
                    const hasDepotBreakdown = Object.keys(mstnByDepot).length > 0;
                    const isExpanded = expandedId === cbu.id;
                    const geoCountSuffix = geos.length > 2 ? ` +${geos.length - 2}` : "";
                    const geoDisplay = geos.length > 0
                      ? geos.slice(0, 2).join(", ") + geoCountSuffix
                      : "—";

                    return (
                        <Fragment key={cbu.id}>
                            <TableRow
                                data-testid={`cbu-row-${cbu.id}`}
                                className={`text-xs border-b border-slate-100 ${hasDepotBreakdown ? "cursor-pointer hover:bg-slate-50/50" : "hover:bg-slate-50/30"} ${isExpanded ? "bg-slate-50/50" : ""}`}
                                onClick={() => hasDepotBreakdown && setExpandedId(isExpanded ? null : cbu.id)}
                            >
                                <TableCell className="py-3 pl-4 pr-0 w-8">
                                    {hasDepotBreakdown && (
                                    isExpanded
                                        ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                        : <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                    )}
                                </TableCell>
                                <TableCell className="font-mono font-semibold text-[#1f36c7] py-3">{cbu.cbuCode || cbu.id?.slice(0, 8)}</TableCell>
                                <TableCell className="py-3 max-w-48 truncate text-slate-600" title={cbu.materialDescription}>
                                    {cbu.materialDescription || "—"}
                                </TableCell>
                                <TableCell className="py-3"><NwStatusBadge status={cbu.networkStatus ?? "Draft"} /></TableCell>
                                <TableCell className="py-3 max-w-32 truncate text-muted-foreground" title={geos.join(", ")}>
                                  {geoDisplay}
                                </TableCell>
                                <TableCell className="py-3 max-w-32 truncate text-muted-foreground" title={depots.join(", ")}>
                                    {(() => {
                                      const depotCountSuffix = depots.length > 2 ? ` +${depots.length - 2}` : "";
                                      const depotDisplay = depots.length > 0
                                        ? depots.slice(0, 2).join(", ") + depotCountSuffix
                                        : "—";
                                      return depotDisplay;
                                    })()}
                                </TableCell>
                                <TableCell className="py-3">
                                    <div className="flex flex-wrap gap-1">
                                        {channels.length > 0
                                            ? channels.slice(0, 3).map((ch: string) => (
                                                <Badge key={ch} variant="outline" className="text-xs px-1.5 py-0 border-slate-200 text-slate-600">{ch}</Badge>
                                            ))
                                            : <span className="text-muted-foreground">—</span>
                                        }
                                        {channels.length > 3 && (
                                            <Badge variant="outline" className="text-xs px-1.5 py-0">+{channels.length - 3}</Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="py-3 text-right font-semibold">
                                    {cbu.mstnPercentage == null ? "—" : (
                                    <span className={cbu.mstnPercentage >= 80 ? "text-emerald-600" : "text-amber-600"}>
                                        {cbu.mstnPercentage}%
                                    </span>
                                    )}
                                </TableCell>
                            </TableRow>
                            {isExpanded && hasDepotBreakdown && (
                                <TableRow data-testid={`cbu-depot-breakdown-${cbu.id}`}>
                                    <TableCell colSpan={8} className="p-0">
                                        <DepotMstnBreakdown mstnByDepot={mstnByDepot} depots={depots} />
                                    </TableCell>
                                </TableRow>
                            )}
              </Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}