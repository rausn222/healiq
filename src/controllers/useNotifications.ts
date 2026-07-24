import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiNotification {
    notification_id: number;
    event_id: string;
    event_type: string;
    cbu_id: number;
    cbu_code: string;
    title: string;
    body: string;
    email_dispatch_status: "pending" | "sent" | "skipped" | "failed";
    dispatch_error: string | null;
    is_read: boolean;
    read_at: string | null;
    created_at: string;
    category?: string;
    payload?: Record<string, unknown>;
}

export interface ApiUnreadCountResponse {
    count: number;
}

export interface ApiNotificationsResponse {
    success: boolean;
    data: ApiNotification[];
    meta: {
        total: number;
        page: number;
        size: number;
        pages: number;
    };
    error: null;
}

export interface ApiUnreadCountResponseType {
    success: boolean;
    data: ApiUnreadCountResponse;
    meta: null;
    error: null;
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useNotifications() {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    // Fetch all notifications
    const {
        data: notifications = [],
        isLoading: isLoadingNotifications,
        error: notificationsError,
    } = useQuery<ApiNotification[]>({
        queryKey: ["/api/v1/notifications"],
        queryFn: async () => {
            const response = await apiRequest<ApiNotificationsResponse>(
                "GET",
                "/api/v1/notifications"
            );
            return response.data;
        },
        refetchOnMount: "always",
        staleTime: 0,
        gcTime: 0,
    });

    // Fetch unread count
    const {
        data: unreadCountData,
        isLoading: isLoadingUnreadCount,
    } = useQuery<ApiUnreadCountResponse>({
        queryKey: ["/api/v1/notifications/unread-count"],
        queryFn: async () => {
            const response = await apiRequest<ApiUnreadCountResponseType>(
                "GET",
                "/api/v1/notifications/unread-count"
            );
            return response.data;
        },
        refetchOnMount: "always",
        staleTime: 0,
        gcTime: 0,
    });

    const unreadCount = unreadCountData?.count ?? 0;

    // Mark single notification as read
    const markReadMutation = useMutation({
        mutationFn: async (notificationId: number) => {
            await apiRequest<{ success: boolean }>(
                "PATCH",
                `/api/v1/notifications/${notificationId}/read`
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["/api/v1/notifications"],
            });
            queryClient.invalidateQueries({
                queryKey: ["/api/v1/notifications/unread-count"],
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to mark notification as read",
                variant: "destructive",
            });
        },
    });

    // Mark all notifications as read
    const markAllReadMutation = useMutation({
        mutationFn: async () => {
            await apiRequest<{ success: boolean; data: { updated: number } }>(
                "POST",
                "/api/v1/notifications/mark-all-read"
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["/api/v1/notifications"],
            });
            queryClient.invalidateQueries({
                queryKey: ["/api/v1/notifications/unread-count"],
            });
        },
        onError: () => {
            toast({
                title: "Error",
                description: "Failed to mark all notifications as read",
                variant: "destructive",
            });
        },
    });

    const handleMarkRead = (notificationId: number) => {
        markReadMutation.mutate(notificationId);
    };

    const handleMarkAllRead = () => {
        markAllReadMutation.mutate();
    };

    return {
        notifications,
        unreadCount,
        isLoading: isLoadingNotifications || isLoadingUnreadCount,
        isMarkingRead: markReadMutation.isPending,
        isMarkingAllRead: markAllReadMutation.isPending,
        handleMarkRead,
        handleMarkAllRead,
        error: notificationsError,
    };
}
