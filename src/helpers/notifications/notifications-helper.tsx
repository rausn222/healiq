import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { BulkPayload, Category, SimpleNotification } from "@shared/types/notification";
import { Activity, Bell, CheckCheck, Inbox, Layers, Mail, UserCheck } from "lucide-react";

export function relativeTime(isoString: string): string {
  const ts = new Date(isoString).getTime();
  const diff = Date.now() - ts;
  const s = Math.floor(diff / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function getNotificationIcon(category: string) {
  const iconClass = "h-4 w-4";
  switch (category) {
    case "lifecycle":
      return <Activity className={iconClass} />;
    case "assignment":
      return <UserCheck className={iconClass} />;
    case "finance":
      return <Mail className={iconClass} />;
    case "bulk":
      return <Layers className={iconClass} />;
    default:
      return <Bell className={iconClass} />;
  }
}

export function getNotificationBgColor(category: string): string {
  switch (category) {
    case "lifecycle":
      return "bg-violet-50 border-violet-200";
    case "assignment":
      return "bg-emerald-50 border-emerald-200";
    case "finance":
      return "bg-amber-50 border-amber-200";
    case "bulk":
      return "bg-indigo-50 border-indigo-200";
    default:
      return "bg-gray-50 border-gray-200";
  }
}

// Get category from notification
export function getNotificationCategory(category: string | undefined): Category {
    if (!category) return "all";
    switch (category) {
        case "lifecycle":
            return "lifecycle";
        case "bulk":
            return "bulk";
        case "assignment":
            return "assignment";
        case "finance":
            return "finance";
        default:
            return "all";
    }
}

export function categoryLabel(type: string | undefined): string {
    return CATEGORIES.find(c => c.id === getNotificationCategory(type))?.label ?? "all";
}

export function typeBadgeClass(category: string | undefined): string {
    const cat = getNotificationCategory(category);
    switch (cat) {
        case "lifecycle": return "bg-violet-100 text-violet-700 border-violet-300";
        case "bulk": return "bg-indigo-100 text-indigo-700 border-indigo-300";
        case "assignment": return "bg-emerald-100 text-emerald-700 border-emerald-300";
        case "finance": return "bg-amber-100 text-amber-700 border-amber-300";
        default: return "bg-muted text-muted-foreground";
    }
}

export function typeIconColor(category: string | undefined): string {
    const cat = getNotificationCategory(category);
    switch (cat) {
        case "lifecycle": return "bg-violet-50 border-violet-200 text-violet-600";
        case "bulk": return "bg-indigo-50 border-indigo-200 text-indigo-600";
        case "assignment": return "bg-emerald-50 border-emerald-200 text-emerald-600";
        case "finance": return "bg-amber-50 border-amber-200 text-amber-600";
        default: return "bg-muted border-border text-muted-foreground";
    }
}

export function TypeIcon({ n }: Readonly<{ n: SimpleNotification }>) {
    const cls = cn("w-8 h-8 rounded-full border flex items-center justify-center shrink-0", typeIconColor(n.category));
    const category = getNotificationCategory(n.category);
    switch (category) {
        case "lifecycle": return <div className={cls}><UserCheck className="h-4 w-4" /></div>;
        case "bulk": return <div className={cls}><Layers className="h-4 w-4" /></div>;
        case "assignment": return <div className={cls}><UserCheck className="h-4 w-4" /></div>;
        case "finance": return <div className={cls}><Mail className="h-4 w-4" /></div>;
        default: return <div className={cls}><Bell className="h-4 w-4" /></div>;
    }
}

export function matchesSearch(n: SimpleNotification, q: string): boolean {
    if (!q.trim()) return true;
    const lq = q.toLowerCase();
    const haystack = [n.title, n.body, n.cbu_code].join(" ").toLowerCase();
    return haystack.includes(lq);
}

export function EmptyState({ tab, hasFilters }: Readonly<{ tab: "inbox" | "read"; hasFilters: boolean }>) {
    let emptyMessage: string;
    if (hasFilters) {
        emptyMessage = "No notifications match your filters";
    } else if (tab === "inbox") {
        emptyMessage = "You're all caught up";
    } else {
        emptyMessage = "No read notifications yet";
    }

    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            {tab === "inbox"
                ? <Inbox className="h-10 w-10 text-muted-foreground/40 mb-3" />
                : <CheckCheck className="h-10 w-10 text-muted-foreground/40 mb-3" />}
            <p className="text-sm font-medium text-muted-foreground">
                {emptyMessage}
            </p>
            {hasFilters && (
                <p className="text-xs text-muted-foreground/70 mt-1">Try clearing filters or switching categories</p>
            )}
        </div>
    );
}

// ─── Impacted CBUs Dialog ─────────────────────────────────────────────────────
export function ImpactedCBUsDialog({isOpen, onClose, notification, }: Readonly<{isOpen: boolean; onClose: () => void; notification: SimpleNotification | null;}>) {
    if (!notification) return null;

    const payload = notification.payload as BulkPayload | undefined;
    const cbus = payload?.cbus || [];

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Bulk Operation: {notification.title}</DialogTitle>
                    <DialogDescription>
                        {cbus.length} CBU{cbus.length === 1 ? "" : "s"} affected by this bulk operation
                    </DialogDescription>
                </DialogHeader>

                <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-muted/50 border-b">
                                <th className="text-left py-2.5 px-3 font-medium text-xs">CBU Code</th>
                                <th className="text-left py-2.5 px-3 font-medium text-xs">Brand</th>
                                <th className="text-left py-2.5 px-3 font-medium text-xs">Business Group</th>
                                <th className="text-left py-2.5 px-3 font-medium text-xs">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {cbus.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-8 text-muted-foreground">
                                        No impacted CBUs found
                                    </td>
                                </tr>
                            ) : (
                                cbus.map((cbu, idx) => (
                                    <tr key={`${cbu.cbu_code}-${idx}`} className={idx % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                                        <td className="py-2.5 px-3 text-xs font-mono whitespace-nowrap">{cbu.cbu_code}</td>
                                        <td className="py-2.5 px-3 text-xs">{cbu.brand}</td>
                                        <td className="py-2.5 px-3 text-xs">{cbu.business_group}</td>
                                        <td className="py-2.5 px-3 text-xs">
                                            <span className={cn(
                                                "inline-block px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap",
                                                cbu.status === "Draft" && "bg-yellow-100 text-yellow-800",
                                                cbu.status === "Active" && "bg-green-100 text-green-800",
                                                cbu.status !== "Draft" && cbu.status !== "Active" && "bg-gray-100 text-gray-800"
                                            )}>
                                                {cbu.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </DialogContent>
        </Dialog>
    );
}
