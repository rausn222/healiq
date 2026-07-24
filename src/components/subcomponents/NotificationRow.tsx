import { Layers } from "lucide-react";
import { Button } from "../ui/button";
import { categoryLabel, relativeTime, typeBadgeClass, TypeIcon } from "@/helpers/notifications/notifications-helper";
import { cn } from "@/lib/utils";
import { SimpleNotification } from "@shared/types/notification";
import { notification } from "@/lib/constants";

export default function NotificationRow({ n, onMarkRead, onViewCBUs, }: Readonly<{ n: SimpleNotification; onMarkRead: (id: number) => void; isExpanded: boolean; onToggleExpand: () => void; isInbox: boolean; onViewCBUs: (notification: SimpleNotification) => void; }>) {

    const handleClick = () => {
        if (!n.is_read) {
            onMarkRead(n.notification_id);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if ((e.key === "Enter" || e.key === " ") && !n.is_read) {
            e.preventDefault();
            onMarkRead(n.notification_id);
        }
    };

    return (
        <div className={cn("rounded-lg border transition-colors", n.is_read ? "bg-background border-border" : "bg-card border-primary/20 shadow-sm",)} data-testid={`notification-row-${n.notification_id}`}>
            <button type="button" className={cn("w-full flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-4 py-3 text-left transition-colors", !n.is_read && "cursor-pointer hover:bg-muted/30")}
                onClick={handleClick} onKeyDown={handleKeyDown} data-testid={`button-expand-${n.notification_id}`}>
                {/* TOP ROW (mobile) / ONE ROW (desktop) */}
                <div className="flex items-center gap-3 w-full">
                    {/* Unread dot */}
                    <div className="shrink-0">
                        {n.is_read
                            ?
                            <div className="w-2 h-2 rounded-full bg-transparent" />
                            :
                            <div className="w-2 h-2 rounded-full bg-primary" data-testid={`dot-unread-${n.notification_id}`} />
                        }
                    </div>
                    <TypeIcon n={n} />

                    {/* Title + badge + summary — all on one line */}
                    <div className="flex-1 min-w-0 flex items-center gap-2 overflow-hidden">
                        <span className="text-sm font-semibold truncate sm:whitespace-nowrap shrink-0 sm:max-w-none max-w-[140px]" data-testid={`text-notification-title-${n.notification_id}`}>
                            {n.title}
                        </span>
                        <span className={cn("text-[10px] border rounded-full px-1.5 py-0.5 font-medium shrink-0", typeBadgeClass(n.category))}>
                            {categoryLabel(n.category)}
                        </span>
                        <span className="text-muted-foreground text-xs shrink-0 hidden sm:inline">.</span>
                        <span className="text-xs text-muted-foreground truncate hidden sm:inline" data-testid={`text-summary-${n.notification_id}`}>
                            {n.body}
                        </span>
                    </div>

                    {/* Right: time */}
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                        <span className="text-[11px] text-muted-foreground whitespace-nowrap text-right" data-testid={`text-time-${n.notification_id}`}>
                            {relativeTime(n.created_at)}
                        </span>
                    </div>
                </div>

                {/* MOBILE: show body BELOW */}
                <div className="w-full sm:hidden pl-8 text-xs text-muted-foreground truncate">{n.body}</div>
            </button>

            {/* Detail Panel */}
            <div className="border-t bg-muted/20 px-4 py-3 space-y-3">
                {n.category === "bulk" && (
                    <div className="space-y-2">
                        <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs h-8" onClick={() => onViewCBUs(n)} data-testid={`button-view-impacted-${n.notification_id}`}>
                            <Layers className="h-3.5 w-3.5" />
                            {notification?.viewImpactedCbus}
                        </Button>
                    </div>
                )}
                {n.category === "lifecycle" && (<p className="text-xs text-muted-foreground">Email Status: <strong>{n.email_dispatch_status}</strong></p>)}
                {n.category === "assignment" && (<p className="text-xs text-muted-foreground">{n.body}</p>)}
                {n.category === "finance" && (<p className="text-xs text-muted-foreground">{n.body}</p>)}
            </div>
        </div>
    );
}