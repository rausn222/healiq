import { Bell, User, Activity, UserCheck, Mail, Layers, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { useNotifications } from "@/controllers/useNotifications";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@radix-ui/react-dropdown-menu";
import Breadcrumb from "./Breadcrumb";
import { cn } from "@/lib/utils";


type TModule = "Network Planning" | "Paid Bible" | "Admin Center";
interface INavItems {
    label: string;
    path: string;
}

interface IUnileverHeaderProps {
    module?: TModule;
    navItems?: INavItems[]
}

const UnileverHeader = ({ module, navItems }: IUnileverHeaderProps) => {
    const [location, navigate] = useLocation();
    const { userData } = useNetworkEntries();
    const { notifications, unreadCount, isLoading: isLoadingNotifications } = useNotifications();

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        localStorage.removeItem("id_token");
        navigate("/", { replace: true });
    };

    const roleNames = userData?.data.roles.map((role: any) => role.role_name).join(", ");

    return (
        <header className="sticky top-0 z-50" data-testid="header">
            <div className="bg-gradient-to-r from-[#1f36c7] via-[#0d8ecf] to-[#00b0d7] text-white">
                <div className="flex items-center justify-between px-6 py-3 min-w-0">
                    <div className="flex items-center gap-8 min-w-0 flex-1">
                        <button
                            onClick={() => navigate("/home")}
                            className="cursor-pointer p-0 border-none bg-transparent"
                            aria-label="Go to home"
                        >
                            <img
                                src="/top_logo.png"
                                alt="Unilever"
                                className="w-28 opacity-80"
                            />
                        </button>
                        {navItems && navItems?.length > 0 && (
                            <nav className="hidden lg:flex items-center">
                                <div className="bg-white/20 backdrop-blur-sm rounded-full px-2 py-1.5 flex items-center gap-0.5 shadow-inner shadow-black/10">
                                    {(navItems || []).map((item) => (
                                        <NavItem
                                            key={item.path}
                                            label={item.label}
                                            active={location === item.path}
                                            onClick={() => navigate(item.path)}
                                        />
                                    ))}
                                </div>
                            </nav>
                        )}
                    </div>

                    <div className="flex items-center gap-3 min-w-0">
                        <Button
                            size="icon"
                            variant="ghost"
                            className="text-white no-default-hover-elevate no-default-active-elevate relative"
                            data-testid="button-notifications"
                        >
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="relative cursor-pointer">
                                        <Bell className="h-4 w-4" />
                                        {unreadCount > 0 && (
                                            <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-orange-400 rounded-full" />
                                        )}
                                    </div>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent
                                    align="end"
                                    sideOffset={8}
                                    className="w-96 bg-white rounded-xl shadow-lg border p-0 max-h-[600px] overflow-hidden flex flex-col"
                                >
                                    {/* Header */}
                                    <div className="px-4 py-3 border-b flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                                            <p className="text-xs text-muted-foreground">All caught up</p>
                                        </div>
                                        {unreadCount > 0 && (
                                            <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-orange-500 text-white text-xs font-semibold">
                                                {unreadCount > 99 ? '99+' : unreadCount}
                                            </span>
                                        )}
                                    </div>

                                    {/* Notifications List */}
                                    <div className="overflow-y-auto flex-1">
                                        <NotificationsList
                                            isLoading={isLoadingNotifications}
                                            notifications={notifications}
                                        />
                                    </div>

                                    {/* Footer - View All */}
                                    <div className="border-t bg-muted/30 px-4 py-3">
                                        <Button
                                            variant="ghost"
                                            className="w-full text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                            onClick={() => navigate("/notifications")}
                                        >
                                            View all notifications
                                        </Button>
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="text-white flex items-center gap-2 px-2 no-default-hover-elevate no-default-active-elevate"
                                    data-testid="button-user-menu"
                                >
                                    <div className="flex flex-col text-left leading-tight">
                                        <span className="text-xs font-medium text-white" data-testid="text-username">
                                            {userData?.data?.full_name}
                                        </span>
                                        <span className="text-[10px] text-white/80" data-testid="text-useremail">
                                            {userData?.data?.email}
                                        </span>
                                    </div>
                                    <User className="h-4 w-4 shrink-0" />
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                className="w-64 bg-white rounded-xl shadow-lg border p-2"
                            >
                                {/* User Info */}
                                <DropdownMenuLabel className="px-3 py-2">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-semibold text-gray-900">
                                            {userData?.data?.full_name}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            {userData?.data?.email}
                                        </span>
                                        <span className="text-xs text-gray-500">Role: {roleNames}</span>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="my-2" />

                                {/* Logout */}
                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    data-testid="menu-logout"
                                    className="mx-1 my-1 px-3 py-2 rounded-md text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 focus:bg-red-100 cursor-pointer"
                                >
                                    Logout
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
            <Breadcrumb module={module} />
        </header>
    )
}


function NotificationsList({ isLoading, notifications }: Readonly<{ isLoading: boolean; notifications: any[] }>) {
    if (isLoading) {
        return (
            <div className="px-4 py-8 flex items-center justify-center text-muted-foreground">
                <span className="text-sm">Loading notifications...</span>
            </div>
        );
    }

    if (notifications.length === 0) {
        return (
            <div className="px-4 py-8 flex flex-col items-center justify-center text-muted-foreground">
                <Inbox className="h-8 w-8 mb-2 opacity-50" />
                <span className="text-sm">You're all caught up</span>
            </div>
        );
    }

    return (
        <div className="divide-y divide-border/50">
            {notifications.slice(0, 5).map((n) => (
                <NotificationDropdownItem key={n.notification_id} notification={n} />
            ))}
        </div>
    );
}

function relativeTime(isoString: string): string {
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

function getNotificationIcon(category: string) {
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

function getNotificationBgColor(category: string): string {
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

function NotificationDropdownItem({ notification }: Readonly<{ notification: any }>) {
    return (
        <div className="px-3 py-3 hover:bg-muted/50 transition-colors">
            <div className="flex gap-3">
                <div className={cn("flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center text-gray-600", getNotificationBgColor(notification.category))}>
                    {getNotificationIcon(notification.category)}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                            {notification.title}
                        </p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
                            {relativeTime(notification.created_at)}
                        </span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {notification.body}
                    </p>
                    {!notification.is_read && (
                        <div className="mt-1">
                            <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500" />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function NavItem({ label, active = false, onClick }: Readonly<{ label: string; active?: boolean; onClick?: () => void }>) {
    return (
        <button
            onClick={onClick}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-150 ${active
                ? "bg-white text-[#0d8ecf] shadow-sm"
                : "text-white hover:text-white hover:bg-white/15"
                }`}
            data-testid={`nav-${label.toLowerCase().replaceAll(/\s/g, "-")}`}
        >
            {label}
        </button>
    );
}


export default UnileverHeader;