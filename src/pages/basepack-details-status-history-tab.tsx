import { useLocation } from "wouter";
import { IStatusHistoryEntry,} from "@/shared/types/basepack-details";
import clsx from "clsx";
import {
    History, ArrowRightLeft, ChevronRight,
    ExternalLink, User, CalendarCheck
} from "lucide-react";





export const StatusHistoryTab = ({ statusHistory }: { statusHistory: IStatusHistoryEntry[] }) => {
    const [, navigate] = useLocation();

    if (!statusHistory.length) {
        return (
        <div className="py-16 text-center">
            <History className="h-9 w-9 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground">No status changes recorded yet</p>
            <p className="text-xs text-muted-foreground mt-1">Status history is written when a status-change service request is fully approved.</p>
        </div>
        );
    }

    return (
        <div className="relative pl-10">
            <div className="absolute left-[18px] top-5 bottom-0 w-px bg-slate-200" />
            {statusHistory.map((entry, idx) => (
                <div 
                    key={entry.id} 
                    className={clsx(
                        "relative flex gap-4",
                        idx < statusHistory.length - 1 ? "pb-6" : ""
                    )}
                    data-testid={`history-entry-${entry.id}`}
                >

                    <div className="absolute -left-10 flex-shrink-0 w-8 h-8 rounded-full bg-white border-2 border-[#1f36c7]/30 flex items-center justify-center z-10 shadow-sm">
                        <ArrowRightLeft className="h-3.5 w-3.5 text-[#1f36c7]" />
                    </div>
                    <div className="flex-1 min-w-0 bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-slate-700">{entry.fromStatus}</span>
                            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                            <span className="text-sm font-semibold text-emerald-700">{entry.toStatus}</span>
                            {entry.srId && (
                                <button
                                    className="text-xs text-[#1f36c7] hover:underline font-mono flex items-center gap-0.5 ml-1"
                                    // onClick={() => navigate(`/paid-bible/requests/${entry.srId}`)}
                                    data-testid={`history-sr-link-${entry.id}`}
                                >
                                    <ExternalLink className="h-2.5 w-2.5" />
                                    {entry.srId.slice(0, 8)}…
                                </button>
                            )}
                        </div>
                        <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
                            {entry.effectiveDate && (
                                <span className="flex items-center gap-1">
                                    <CalendarCheck className="h-3 w-3" />
                                    {entry.effectiveDate.slice(0, 10)}
                                </span>
                            )}
                            {entry.actionedBy && (
                                <span className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    {entry.actionedBy}
                                </span>
                            )}
                        </div>
                        {entry.notes && <p className="mt-1.5 text-xs text-muted-foreground">{entry.notes}</p>}
                    </div>
                </div>
            ))}
        </div>
    )
}