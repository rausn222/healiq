import { getNotificationBgColor, getNotificationIcon, relativeTime } from "@/helpers/notifications/notifications-helper";
import { notification } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

export default function NotificationsList({ isLoading, notifications }: Readonly<{ isLoading: boolean; notifications: any[] }>) {
  if (isLoading) {
    return (
      <div className="px-4 py-8 flex items-center justify-center text-muted-foreground">
        <span className="text-sm">{notification?.loadingNotifications}</span>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="px-4 py-8 flex flex-col items-center justify-center text-muted-foreground">
        <Inbox className="h-8 w-8 mb-2 opacity-50" />
        <span className="text-sm">{notification?.emptyNotif}</span>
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