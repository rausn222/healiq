import { CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Category, SimpleNotification } from "@shared/types/notification";
import { Activity, Bell, Layers, Mail, UserCheck } from "lucide-react";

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