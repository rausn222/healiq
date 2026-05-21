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