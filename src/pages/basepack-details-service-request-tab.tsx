import {Fragment} from "react";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useLocation } from "wouter";
import { ILinkedSr } from "@/shared/types/basepack-details";
import { SrTypeBadge } from "@/components/Badges";
import { SrStatusBadge, } from "@/components/sr-detail-components";
import { ChevronRight, GitCommit } from "lucide-react";
import clsx from "clsx";

const SR_TYPE_ORDER = ["basepack-status-change", "geo-extension", "channel-extension", "sourcing-amendment"] as const;
const SR_TYPE_LABELS: Record<string, string> = {
    "basepack-status-change": "Status Changes",
    "geo-extension":          "Geo Extensions",
    "channel-extension":      "Channel Extensions",
    "sourcing-amendment":     "Sourcing Amendments",
};



function SrRows({ srs, navigate }: Readonly<{ srs: readonly ILinkedSr[]; navigate: (p: string) => void }>) {
  return (
    <Fragment>
      {srs.map((sr) => {
        const approvers = sr.approvers ?? [];
        const doneCount = approvers.filter(a => a.status === "approved").length;
        const total = approvers.length;
        const progressPct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
        return (
          <TableRow
            key={sr.id}
            data-testid={`sr-row-${sr.id}`}
            className="text-xs cursor-pointer hover:bg-slate-50/50 border-b border-slate-100"
            onClick={() => navigate(`/paid-bible/requests/${sr.id}`)}
          >
            <TableCell className="py-3 max-w-48">
              {sr.srType === "basepack-status-change" ? (
                <span className="text-slate-600">{sr.targetStatus ?? sr.requestedValue ?? "Status change"}</span>
              ) : (
                <span className="font-mono text-[#1f36c7] font-medium">{sr.cbuCode ?? sr.cbuId ?? "—"}</span>
              )}
            </TableCell>
            <TableCell className="py-3"><SrStatusBadge status={sr.status} /></TableCell>
            <TableCell className="py-3 text-muted-foreground">{sr.raisedBy}</TableCell>
            <TableCell className="py-3">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-16 bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className={clsx(
                      "h-full rounded-full",
                      sr.status === "approved" && "bg-emerald-500",
                      sr.status === "rejected" && "bg-red-400",
                      sr.status !== "approved" && sr.status !== "rejected" && "bg-[#1f36c7]",
                    )}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-muted-foreground text-xs tabular-nums">{doneCount}/{total}</span>
              </div>
            </TableCell>
            <TableCell className="py-3">
              <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            </TableCell>
          </TableRow>
        );
      })}
    </Fragment>
  );
}





export const ServiceRequestsTab = ({linkedSrs}: {linkedSrs: ILinkedSr[]}) => {
    const [, navigate] = useLocation();

    if (!linkedSrs.length) {
        return (
            <div className="py-16 text-center">
                <GitCommit className="h-9 w-9 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-sm font-medium text-muted-foreground">No service requests raised for this basepack yet.</p>
            </div>
        );
    }

    const grouped: Record<string, ILinkedSr[]> = {};
    for (const sr of linkedSrs) {
        const t = sr.srType ?? "other";
        if (!grouped[t]) grouped[t] = [];
        grouped[t].push(sr);
    }
    const srTypeOrderSet: ReadonlySet<string> = new Set(SR_TYPE_ORDER);
    const groupOrder = [...SR_TYPE_ORDER.filter(t => grouped[t]), ...Object.keys(grouped).filter(t => !srTypeOrderSet.has(t))];

  return (
    <div className="space-y-6">
      {groupOrder.map(type => (
        <div key={type}>
          <div className="flex items-center gap-2 mb-3">
            <SrTypeBadge srType={type} />
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{SR_TYPE_LABELS[type] ?? type}</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full font-medium">{grouped[type].length}</span>
          </div>
          <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/80 hover:bg-slate-50/80">
                  <TableHead className="text-xs py-3 font-semibold text-slate-600">Details</TableHead>
                  <TableHead className="text-xs py-3 font-semibold text-slate-600">Status</TableHead>
                  <TableHead className="text-xs py-3 font-semibold text-slate-600">Raised By</TableHead>
                  <TableHead className="text-xs py-3 font-semibold text-slate-600">Progress</TableHead>
                  <TableHead className="text-xs py-3 w-6" />
                </TableRow>
              </TableHeader>
              <TableBody>
                <SrRows srs={grouped[type]} navigate={navigate} />
              </TableBody>
            </Table>
          </div>
        </div>
      ))}
    </div>
  );
}