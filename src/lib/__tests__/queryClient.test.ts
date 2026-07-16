import { describe, it, expect, vi, beforeEach } from "vitest";
import {
    apiRequest,
    createQueryFn,
    ApiError,
    API_BASE,
    queryClient,
} from "../queryClient";

/* --------------------------------------------------
   GLOBAL MOCKS
-------------------------------------------------- */
beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
});

/* --------------------------------------------------
   apiRequest
-------------------------------------------------- */
describe("apiRequest", () => {
    it("makes a successful request and returns parsed JSON", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            text: async () => JSON.stringify({ success: true }),
        } as any);

        const result = await apiRequest("GET", "/test");

        expect(fetch).toHaveBeenCalledWith(
            `${API_BASE}/test`,
            expect.objectContaining({
                method: "GET",
                headers: { "Content-Type": "application/json" },
            })
        );
        expect(result).toEqual({ success: true });
    });

    it("includes Authorization header when token exists", async () => {
        localStorage.setItem("id_token", "abc123");

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            text: async () => JSON.stringify({}),
        } as any);

        await apiRequest("POST", "/secure", { a: 1 });

        expect(fetch).toHaveBeenCalledWith(
            `${API_BASE}/secure`,
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: "Bearer abc123",
                }),
            })
        );
    });

    it("throws ApiError when response is not ok", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 400,
            statusText: "Bad Request",
            text: async () => "Bad Request",
        } as any);

        await expect(apiRequest("GET", "/fail")).rejects.toBeInstanceOf(ApiError);
        await expect(apiRequest("GET", "/fail")).rejects.toMatchObject({
            status: 400,
            message: "Bad Request",
        });
    });

    it("returns null when response body is empty", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            text: async () => "",
        } as any);

        const result = await apiRequest("GET", "/empty");
        expect(result).toBeNull();
    });
});

/* --------------------------------------------------
   createQueryFn
-------------------------------------------------- */
describe("createQueryFn", () => {
    it("executes query successfully and parses JSON", async () => {
        const queryFn = createQueryFn({ on401: "throw" });

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => JSON.stringify({ data: "ok" }),
        } as any);

        const result = await queryFn({ queryKey: ["api", "v1", "data"] } as any);
        expect(result).toEqual({ data: "ok" });
    });

    it("returns null on 401 when on401 = returnNull", async () => {
        const queryFn = createQueryFn({ on401: "returnNull" });

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 401,
            text: async () => "",
        } as any);

        const result = await queryFn({ queryKey: ["secure"] } as any);
        expect(result).toBeNull();
    });

    it("throws ApiError on non-401 error", async () => {
        const queryFn = createQueryFn({ on401: "throw" });

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 500,
            statusText: "Server Error",
            text: async () => "Server Error",
        } as any);

        await expect(
            queryFn({ queryKey: ["fail"] } as any)
        ).rejects.toBeInstanceOf(ApiError);
    });

    it("adds Authorization header when token exists", async () => {
        localStorage.setItem("id_token", "token123");

        const queryFn = createQueryFn({ on401: "throw" });

        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            text: async () => JSON.stringify({}),
        } as any);

        await queryFn({ queryKey: ["hello"] } as any);

        expect(fetch).toHaveBeenCalledWith(
            `${API_BASE}/hello`,
            expect.objectContaining({
                headers: { Authorization: "Bearer token123" },
            })
        );
    });
});

/* --------------------------------------------------
   queryClient retry logic
-------------------------------------------------- */
describe("queryClient retry behavior", () => {
    const retryFn =
        queryClient.getDefaultOptions().queries?.retry as
        | ((fc: number, err: unknown) => boolean)
        | undefined;

    it("does not retry on 401 ApiError", () => {
        const err = new ApiError(401, "Unauthorized");
        expect(retryFn?.(1, err)).toBe(false);
    });

    it("does not retry on 403 ApiError", () => {
        const err = new ApiError(403, "Forbidden");
        expect(retryFn?.(1, err)).toBe(false);
    });

    it("retries up to 2 times for non-ApiError", () => {
        expect(retryFn?.(1, new Error("fail"))).toBe(true);
        expect(retryFn?.(2, new Error("fail"))).toBe(false);
    });
});