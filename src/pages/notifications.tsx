import { useState, useMemo } from "react";
import { UnileverHeader } from "@/components/unilever-header";
import { Button } from "@/components/ui/button";
import {
    Bell, CheckCircle2, XCircle, Clock, Layers, Search, X, CheckCheck, Inbox, LoaderCircle,
} from "lucide-react";
import { useNotifications } from "@/controllers/useNotifications";
import type { ApproverStep } from "@/lib/sr-store";
import { cn } from "@/lib/utils";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { categoryLabel, getNotificationCategory, relativeTime, typeBadgeClass, TypeIcon } from "@/helpers/notifications/notifications-helper";
import { BulkPayload, Category, SimpleNotification } from "@shared/types/notification";
import { CATEGORIES } from "@/lib/constants";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function matchesSearch(n: SimpleNotification, q: string): boolean {
    if (!q.trim()) return true;
    const lq = q.toLowerCase();
    const haystack = [n.title, n.body, n.cbu_code].join(" ").toLowerCase();
    return haystack.includes(lq);
}

// ─── Expanded detail panels ───────────────────────────────────────────────────

export function ApproverRow({ approver, index }: Readonly<{ approver: ApproverStep; index: number }>) {
    const isApproved = approver.status === "approved";
    const isRejected = approver.status === "rejected";
    const isPending = approver.status === "pending";

    let statusColor: string;
    if (isApproved) {
        statusColor = "text-emerald-600";
    } else if (isRejected) {
        statusColor = "text-red-500";
    } else {
        statusColor = "text-muted-foreground/60";
    }

    let statusText: string;
    if (isApproved) {
        statusText = "Approved";
    } else if (isRejected) {
        statusText = "Rejected";
    } else if (isPending) {
        statusText = "Pending";
    } else {
        statusText = "Waiting";
    }

    return (
        <div className="flex items-start gap-2.5 py-2 border-b border-border/50 last:border-0" data-testid={`approver-row-${index}`}>
            <div className="mt-0.5 shrink-0">
                {isApproved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                {isRejected && <XCircle className="h-3.5 w-3.5 text-red-500" />}
                {(isPending || approver.status === "waiting") && <Clock className="h-3.5 w-3.5 text-muted-foreground/50" />}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground truncate">{approver.assignedTo || approver.label}</span>
                    <span className={`text-[10px] font-semibold uppercase tracking-wide shrink-0 ${statusColor}`} data-testid={`approver-status-${index}`}>
                        {statusText}
                    </span>
                </div>
                <p className="text-[10px] text-muted-foreground">{approver.label}</p>
                {isRejected && approver.rejectionReason && (
                    <p className="mt-1 text-[10px] text-red-500 bg-red-50 rounded px-1.5 py-0.5">{approver.rejectionReason}</p>
                )}
                {approver.actedAt && <p className="text-[10px] text-muted-foreground/60 mt-0.5">{approver.actedAt}</p>}
            </div>
        </div>
    );
}

function GeoExtDetail({ n }: Readonly<{ n: SimpleNotification }>) {
    return null; // Simplified - no detail panels in API version
}

// ─── Impacted CBUs Dialog ─────────────────────────────────────────────────────

function ImpactedCBUsDialog({
    isOpen,
    onClose,
    notification,
}: Readonly<{
    isOpen: boolean;
    onClose: () => void;
    notification: SimpleNotification | null;
}>) {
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

// ─── Notification Row (with expandable details for Lifecycle and Bulk) ──────────

function FinanceDetail({ n }: Readonly<{ n: SimpleNotification }>) {
    return null; // Simplified - no detail panels in API version
}

// ─── Notification Row (with expandable details for Lifecycle and Bulk) ──────────

function NotificationRow({
    n, onMarkRead, isExpanded, onToggleExpand, isInbox, onViewCBUs,
}: Readonly<{
    n: SimpleNotification;
    onMarkRead: (id: number) => void;
    isExpanded: boolean;
    onToggleExpand: () => void;
    isInbox: boolean;
    onViewCBUs: (notification: SimpleNotification) => void;
}>) {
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
        <div
            className={cn(
                "rounded-lg border transition-colors",
                n.is_read ? "bg-background border-border" : "bg-card border-primary/20 shadow-sm",
            )}
            data-testid={`notification-row-${n.notification_id}`}
        >
            <button
                type="button"
                className={cn(
                    "w-full flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 px-4 py-3 text-left transition-colors",
                    !n.is_read && "cursor-pointer hover:bg-muted/30"
                )}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                data-testid={`button-expand-${n.notification_id}`}
            >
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
                <div className="w-full sm:hidden pl-8 text-xs text-muted-foreground truncate">
                    {n.body}
                </div>
            </button>

            {/* Detail Panel */}
            <div className="border-t bg-muted/20 px-4 py-3 space-y-3">
                {n.category === "bulk" && (
                    <div className="space-y-2">
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full gap-1.5 text-xs h-8"
                            onClick={() => onViewCBUs(n)}
                            data-testid={`button-view-impacted-${n.notification_id}`}
                        >
                            <Layers className="h-3.5 w-3.5" />
                            View impacted CBUs
                        </Button>
                    </div>
                )}
                {n.category === "lifecycle" && (
                    <p className="text-xs text-muted-foreground">Email Status: <strong>{n.email_dispatch_status}</strong></p>
                )}
                {n.category === "assignment" && (
                    <p className="text-xs text-muted-foreground">{n.body}</p>
                )}
                {n.category === "finance" && (
                    <p className="text-xs text-muted-foreground">{n.body}</p>
                )}
            </div>
        </div>
    );
}

// ─── Old Notification Row (simple, no expandable details) ──────────────────────────

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ tab, hasFilters }: Readonly<{ tab: "inbox" | "read"; hasFilters: boolean }>) {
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

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
    const {
        notifications,
        isLoading,
        handleMarkRead,
        handleMarkAllRead,
    } = useNotifications();

    const [tab, setTab] = useState<"inbox" | "read">("inbox");
    const [category, setCategory] = useState<Category>("all");
    const [search, setSearch] = useState("");
    const [expandedNotifications, setExpandedNotifications] = useState<Set<number>>(new Set());
    const [selectedNotificationForCBUs, setSelectedNotificationForCBUs] = useState<SimpleNotification | null>(null);
    const [isImpactedCBUsDialogOpen, setIsImpactedCBUsDialogOpen] = useState(false);

    const toggleExpanded = (notificationId: number) => {
        const newExpanded = new Set(expandedNotifications);
        if (newExpanded.has(notificationId)) {
            newExpanded.delete(notificationId);
        } else {
            newExpanded.add(notificationId);
        }
        setExpandedNotifications(newExpanded);
    };

    const handleViewCBUs = (notification: SimpleNotification) => {
        setSelectedNotificationForCBUs(notification);
        setIsImpactedCBUsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsImpactedCBUsDialogOpen(false);
        setSelectedNotificationForCBUs(null);
    };

    const unread = notifications.filter(n => !n.is_read);
    const read = notifications.filter(n => n.is_read);

    const base = tab === "inbox" ? unread : read;

    const filtered = useMemo(() => {
        return base.filter(n => {
            if (category !== "all" && getNotificationCategory(n.category) !== category) return false;
            if (!matchesSearch(n, search)) return false;
            return true;
        });
    }, [base, category, search]);

    const hasFilters = category !== "all" || search.trim() !== "";

    // Category counts in the current tab's base
    const categoryCounts = useMemo(() => {
        const counts: Partial<Record<Category, number>> = { all: base.length };
        for (const n of base) {
            const eventCategory = getNotificationCategory(n.category);
            counts[eventCategory] = (counts[eventCategory] ?? 0) + 1;
        }
        return counts;
    }, [base]);

    // Get the header icon based on selected category
    const getHeaderIcon = () => {
        const categoryConfig = CATEGORIES.find(c => c.id === category);
        return categoryConfig?.icon || Bell;
    };

    const HeaderIcon = getHeaderIcon();

    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader />

            <main className="max-w-[1200px] mx-auto px-6 py-8 space-y-5">
                {isLoading ? (<div className="flex items-center justify-center py-16">
                    <LoaderCircle className="h-8 w-8 animate-spin text-blue-500" />
                </div>) :
                    <>
                        {/* Impacted CBUs Dialog */}
                        <ImpactedCBUsDialog
                            isOpen={isImpactedCBUsDialogOpen}
                            onClose={handleCloseDialog}
                            notification={selectedNotificationForCBUs}
                        />

                        {/* Page header */}
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2 rounded-md">
                                    <HeaderIcon className="h-4 w-4 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold leading-tight" data-testid="text-page-title">Notifications</h1>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {unread.length > 0
                                            ? (() => {
                                                const pluralSuffix = unread.length === 1 ? "" : "s";
                                                return `${unread.length} unread notification${pluralSuffix}`;
                                            })()
                                            : "All caught up"}
                                    </p>
                                </div>
                            </div>
                            {unread.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5 text-xs h-8"
                                    onClick={handleMarkAllRead}
                                    data-testid="button-mark-all-read"
                                >
                                    <CheckCheck className="h-3.5 w-3.5" />
                                    Mark all as read
                                </Button>
                            )}
                        </div>

                        {/* Tabs */}
                        <div className="flex items-center gap-0 border-b border-border">
                            {([["inbox", "Inbox", unread.length], ["read", "Read", read.length]] as const).map(([id, label, count]) => (
                                <button
                                    key={id}
                                    onClick={() => { setTab(id); setCategory("all"); setSearch(""); }}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
                                        tab === id
                                            ? "border-primary text-primary"
                                            : "border-transparent text-muted-foreground hover:text-foreground"
                                    )}
                                    data-testid={`tab-${id}`}
                                >
                                    {label}
                                    {count > 0 && (
                                        <span className={cn(
                                            "inline-flex items-center justify-center h-4.5 min-w-[1.1rem] px-1 rounded-full text-[10px] font-bold",
                                            tab === id ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                                        )}>
                                            {count}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Filter bar */}
                        <div className="space-y-3">
                            {/* Category chips */}
                            <div className="flex flex-wrap gap-2" data-testid="category-filter-bar">
                                {CATEGORIES.map(cat => {
                                    const cnt = categoryCounts[cat.id] ?? 0;
                                    const active = category === cat.id;
                                    return (
                                        <button
                                            key={cat.id}
                                            onClick={() => setCategory(cat.id)}
                                            className={cn(
                                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap",
                                                active
                                                    ? "bg-primary text-white border-primary"
                                                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                                            )}
                                            data-testid={`filter-category-${cat.id}`}
                                        >
                                            {cat.id !== "all" && <cat.icon className="h-3 w-3" />}
                                            {cat.label}
                                            <span className={cn("ml-0.5 font-semibold", active ? "text-white/80" : "text-muted-foreground/70")}>
                                                {cnt}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Search by CBU, title, body…"
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    className="w-full h-8 rounded-md border bg-background pl-8 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
                                    data-testid="input-notification-search"
                                />
                                {search && (
                                    <button
                                        onClick={() => setSearch("")}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        data-testid="button-clear-search"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Results count */}
                        {hasFilters && filtered.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                                Showing {filtered.length} of {base.length} {tab === "inbox" ? "unread" : "read"} notifications
                            </p>
                        )}

                        {/* Notification list */}
                        <div className="flex flex-col gap-2">
                            {filtered.length === 0
                                ? <EmptyState tab={tab} hasFilters={hasFilters} />
                                : filtered.map(n => (
                                    <NotificationRow
                                        key={n.notification_id}
                                        n={n}
                                        onMarkRead={handleMarkRead}
                                        isExpanded={expandedNotifications.has(n.notification_id)}
                                        onToggleExpand={() => toggleExpanded(n.notification_id)}
                                        isInbox={tab === "inbox"}
                                        onViewCBUs={handleViewCBUs}
                                    />
                                ))
                            }
                        </div>
                    </>}
            </main>
        </div>
    );
}