import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { useNotifications } from "../useNotifications";
import { apiRequest } from "../../lib/queryClient";

/* ──────────────────── Mocks ──────────────────── */

vi.mock("@/lib/queryClient", () => ({
    apiRequest: vi.fn(),
}));

const toastMock = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: toastMock }),
}));

/* ──────────────────── Helpers ──────────────────── */

const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client= { queryClient } >
        { children }
        </QueryClientProvider>
  );
};

/**
 * Creates a QueryClient instance that we can spy on
 * and a wrapper component for renderHook
 */
const createWrapperWithClient = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });

    const Wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client= { queryClient } >
        { children }
        </QueryClientProvider>
  );

return { queryClient, Wrapper };
};

/* ──────────────────── Test Data ──────────────────── */

const mockNotifications = [
    {
        notification_id: 1,
        event_id: "ev1",
        event_type: "TEST",
        cbu_id: 123,
        cbu_code: "CBU001",
        title: "Test Notification",
        body: "Hello",
        email_dispatch_status: "sent",
        dispatch_error: null,
        is_read: false,
        read_at: null,
        created_at: "2024-01-01",
    },
];

/* ──────────────────── Tests ──────────────────── */

describe("useNotifications", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("fetches notifications and unread count", async () => {
        (apiRequest as any).mockImplementation((method: string, url: string) => {
            if (url.includes("/notifications/unread-count")) {
                return Promise.resolve({ data: { count: 3 } });
            }
            return Promise.resolve({ data: mockNotifications });
        });

        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(),
        });

        await waitFor(() => {
            expect(result.current.notifications).toEqual(mockNotifications);
        });

        expect(result.current.unreadCount).toBe(3);
        expect(result.current.isLoading).toBe(false);
    });

    it("marks a notification as read and invalidates queries", async () => {
        (apiRequest as any).mockResolvedValue({ success: true });

        const { queryClient, Wrapper } = createWrapperWithClient();
        const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

        const { result } = renderHook(() => useNotifications(), {
            wrapper: Wrapper,
        });

        await act(async () => {
            result.current.handleMarkRead(1);
        });

        await waitFor(() => {
            expect(invalidateSpy).toHaveBeenCalledWith({
                queryKey: ["/api/v1/notifications"],
            });
        });

        expect(invalidateSpy).toHaveBeenCalledWith({
            queryKey: ["/api/v1/notifications/unread-count"],
        });
    });

    it("shows toast on mark‑read error", async () => {
        (apiRequest as any).mockRejectedValue(new Error("fail"));

        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(),
        });

        await act(async () => {
            result.current.handleMarkRead(99);
        });

        expect(toastMock).toHaveBeenCalledWith({
            title: "Error",
            description: "Failed to mark notification as read",
            variant: "destructive",
        });
    });

    it("marks all notifications as read", async () => {
        (apiRequest as any).mockResolvedValue({
            success: true,
            data: { updated: 5 },
        });

        const { queryClient, Wrapper } = createWrapperWithClient();
        const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

        const { result } = renderHook(() => useNotifications(), {
            wrapper: Wrapper,
        });

        await act(async () => {
            result.current.handleMarkAllRead();
        });

        await waitFor(() => {
            expect(invalidateSpy).toHaveBeenCalledTimes(2);
        });
    });

    it("shows toast when mark‑all‑read fails", async () => {
        (apiRequest as any).mockRejectedValue(new Error("fail"));

        const { result } = renderHook(() => useNotifications(), {
            wrapper: createWrapper(),
        });

        await act(async () => {
            result.current.handleMarkAllRead();
        });

        expect(toastMock).toHaveBeenCalledWith({
            title: "Error",
            description: "Failed to mark all notifications as read",
            variant: "destructive",
        });
    });
});