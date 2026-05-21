import { useState, useMemo } from "react";
import { UnileverHeader } from "@/components/unilever-header";
import { Button } from "@/components/ui/button";
import { Bell, Search, X, CheckCheck, LoaderCircle, } from "lucide-react";
import { useNotifications } from "@/controllers/useNotifications";
import { cn } from "@/lib/utils";
import { EmptyState, getNotificationCategory, ImpactedCBUsDialog, matchesSearch } from "@/helpers/notifications/notifications-helper";
import { Category, SimpleNotification } from "@shared/types/notification";
import { CATEGORIES, notification } from "@/lib/constants";
import NotificationRow from "@/components/subcomponents/NotificationRow";

export default function NotificationsPage() {
    const { notifications, isLoading, handleMarkRead, handleMarkAllRead, } = useNotifications();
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
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2 rounded-md">
                                    <HeaderIcon className="h-4 w-4 text-white" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold leading-tight" data-testid="text-page-title">{notification?.title}</h1>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {unread.length > 0
                                            ? (() => {
                                                const pluralSuffix = unread.length === 1 ? "" : "s";
                                                return `${unread.length} unread notification${pluralSuffix}`;
                                            })()
                                            : notification?.headerEmptyNotif}
                                    </p>
                                </div>
                            </div>
                            {unread.length > 0 && (
                                <Button variant="outline" size="sm" className="gap-1.5 text-xs h-8" onClick={handleMarkAllRead} data-testid="button-mark-all-read" >
                                    <CheckCheck className="h-3.5 w-3.5" />
                                    {notification?.markAllReadLabel}
                                </Button>
                            )}
                        </div>
                        <div className="flex items-center gap-0 border-b border-border">
                            {([["inbox", "Inbox", unread.length], ["read", "Read", read.length]] as const).map(([id, label, count]) => (
                                <button
                                    key={id} onClick={() => { setTab(id); setCategory("all"); setSearch(""); }}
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
                        <div className="space-y-3">
                            {/* Category chips */}
                            <div className="flex flex-wrap gap-2" data-testid="category-filter-bar">
                                {CATEGORIES.map(cat => {
                                    const cnt = categoryCounts[cat.id] ?? 0;
                                    const active = category === cat.id;
                                    return (
                                        <button key={cat.id} onClick={() => setCategory(cat.id)}
                                            className={cn(
                                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap",
                                                active
                                                    ? "bg-primary text-white border-primary"
                                                    : "bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground"
                                            )} data-testid={`filter-category-${cat.id}`}
                                        >
                                            {cat.id !== "all" && <cat.icon className="h-3 w-3" />}
                                            {cat.label}
                                            <span className={cn("ml-0.5 font-semibold", active ? "text-white/80" : "text-muted-foreground/70")}>{cnt}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                                <input type="text" placeholder="Search by CBU, title, body…" value={search} onChange={e => setSearch(e.target.value)}
                                    className="w-full h-8 rounded-md border bg-background pl-8 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/60"
                                    data-testid="input-notification-search"
                                />
                                {search && (
                                    <button onClick={() => setSearch("")}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        data-testid="button-clear-search"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                )}
                            </div>
                        </div>
                        {hasFilters && filtered.length > 0 && (
                            <p className="text-xs text-muted-foreground">Showing {filtered.length} of {base.length} {tab === "inbox" ? "unread" : "read"} notifications</p>
                        )}
                        <div className="flex flex-col gap-2">
                            {filtered.length === 0
                                ? <EmptyState tab={tab} hasFilters={hasFilters} />
                                : filtered.map(n => (
                                    <NotificationRow
                                        key={n.notification_id} n={n} onMarkRead={handleMarkRead} isExpanded={expandedNotifications.has(n.notification_id)}
                                        onToggleExpand={() => toggleExpanded(n.notification_id)} isInbox={tab === "inbox"} onViewCBUs={handleViewCBUs}
                                    />
                                ))
                            }
                        </div>
                    </>}
            </main>
        </div>
    );
}