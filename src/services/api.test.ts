import { describe, it, expect, vi, beforeEach } from "vitest";
import { apiFetch } from "./api";
import * as auth from "./authServices";

describe("apiFetch - token refresh flow", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("refreshes token and retries original request", async () => {
        // mocks for token functions
        vi.spyOn(auth, "getAccessToken").mockReturnValue("old-token");
        vi.spyOn(auth, "getRefreshToken").mockReturnValue("refresh-token");

        const setTokensSpy = vi.spyOn(auth, "setTokens");

        // mock fetch sequence
        const fetchMock = vi.fn()
            // First call → 401
            .mockResolvedValueOnce({
                status: 401,
            })
            // Refresh call → success
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    accessToken: "new-token",
                    refreshToken: "new-refresh-token",
                }),
            })
            // Retry call → success
            .mockResolvedValueOnce({
                status: 200,
            });

        global.fetch = fetchMock as any;

        const res = await apiFetch("/test-url");

        // verify refresh call
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/refresh",
            expect.objectContaining({
                method: "POST",
            })
        );

        // tokens updated
        expect(setTokensSpy).toHaveBeenCalledWith(
            "new-token",
            "new-refresh-token"
        );

        // retry call used new token
        expect(fetchMock).toHaveBeenNthCalledWith(
            3,
            "/test-url",
            expect.objectContaining({
                headers: expect.objectContaining({
                    Authorization: "Bearer new-token",
                }),
            })
        );

        expect(res.status).toBe(200);
    });
});