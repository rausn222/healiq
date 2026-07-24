import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useUploadFtrExcel } from "../useUploadFtrExcel";

/* ======================
   MOCKS
====================== */

const mockApiUploadRequest = vi.fn();
vi.mock("@/lib/queryClient", () => ({
    apiUploadRequest: (...args: any[]) => mockApiUploadRequest(...args),
}));

/* Mock useMutation — captures mutationFn so we can call it directly */
let capturedMutationFn: ((vars: any) => Promise<any>) | null = null;
let capturedMutationKey: string[] | null = null;

vi.mock("@tanstack/react-query", () => ({
    useMutation: (options: any) => {
        capturedMutationFn = options.mutationFn;
        capturedMutationKey = options.mutationKey;
        return {
            mutate: vi.fn(),
            mutateAsync: (vars: any) => options.mutationFn(vars),
            isPending: false,
            isSuccess: false,
            isError: false,
            data: undefined,
            error: null,
            reset: vi.fn(),
        };
    },
}));

/* ======================
   HELPERS
====================== */

const makeFile = (name = "ftr.xlsx", type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") =>
    new File(["content"], name, { type });

const defaultVars = {
    file: makeFile(),
    fullName: "John Doe",
    email: "john@example.com",
};

/* ======================
   TESTS
====================== */

describe("useUploadFtrExcel", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        capturedMutationFn = null;
        capturedMutationKey = null;
    });

    /* ── Hook initialisation ────────────────────────────────────── */

    it("returns a mutation object", () => {
        const { result } = renderHook(() => useUploadFtrExcel());
        expect(result.current).toBeDefined();
        expect(typeof result.current.mutate).toBe("function");
        expect(typeof result.current.mutateAsync).toBe("function");
    });

    it("registers the correct mutationKey", () => {
        renderHook(() => useUploadFtrExcel());
        expect(capturedMutationKey).toEqual(["upload-ftr-excel"]);
    });

    /* ── mutationFn — FormData construction ─────────────────────── */

    it("calls apiUploadRequest with the correct endpoint", async () => {
        mockApiUploadRequest.mockResolvedValue({ message: "Success" });
        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(mockApiUploadRequest).toHaveBeenCalledWith(
            "/api/v1/ftr-approvals/import",
            expect.any(FormData),
            "POST"
        );
    });

    it("appends 'file' to FormData", async () => {
        mockApiUploadRequest.mockResolvedValue({});
        renderHook(() => useUploadFtrExcel());

        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(capturedFormData!.get("file")).toEqual(defaultVars.file);
    });

    it("appends 'full_name' to FormData", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(capturedFormData!.get("full_name")).toBe("John Doe");
    });

    it("appends 'email' to FormData", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(capturedFormData!.get("email")).toBe("john@example.com");
    });

    it("FormData contains exactly the three expected fields", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        const keys = Array.from(capturedFormData!.keys());
        expect(keys).toHaveLength(3);
        expect(keys).toContain("file");
        expect(keys).toContain("full_name");
        expect(keys).toContain("email");
    });

    it("uses 'POST' as the HTTP method", async () => {
        mockApiUploadRequest.mockResolvedValue({});
        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(mockApiUploadRequest).toHaveBeenCalledWith(
            expect.any(String),
            expect.any(FormData),
            "POST"
        );
    });

    /* ── mutationFn — return value ──────────────────────────────── */

    it("returns the resolved value from apiUploadRequest on success", async () => {
        const apiResponse = { message: "Imported 5 records", count: 5 };
        mockApiUploadRequest.mockResolvedValue(apiResponse);
        renderHook(() => useUploadFtrExcel());

        let result: any;
        await act(async () => {
            result = await capturedMutationFn!(defaultVars);
        });

        expect(result).toEqual(apiResponse);
    });

    it("returns undefined when apiUploadRequest resolves with undefined", async () => {
        mockApiUploadRequest.mockResolvedValue(undefined);
        renderHook(() => useUploadFtrExcel());

        let result: any;
        await act(async () => {
            result = await capturedMutationFn!(defaultVars);
        });

        expect(result).toBeUndefined();
    });

    it("returns null when apiUploadRequest resolves with null", async () => {
        mockApiUploadRequest.mockResolvedValue(null);
        renderHook(() => useUploadFtrExcel());

        let result: any;
        await act(async () => {
            result = await capturedMutationFn!(defaultVars);
        });

        expect(result).toBeNull();
    });

    /* ── mutationFn — error propagation ─────────────────────────── */

    it("propagates errors thrown by apiUploadRequest", async () => {
        mockApiUploadRequest.mockRejectedValue(new Error("Network error"));
        renderHook(() => useUploadFtrExcel());

        await expect(
            act(async () => {
                await capturedMutationFn!(defaultVars);
            })
        ).rejects.toThrow("Network error");
    });

    it("propagates non-Error rejections from apiUploadRequest", async () => {
        mockApiUploadRequest.mockRejectedValue({ status: 500, message: "Server Error" });
        renderHook(() => useUploadFtrExcel());

        await expect(
            act(async () => {
                await capturedMutationFn!(defaultVars);
            })
        ).rejects.toMatchObject({ status: 500, message: "Server Error" });
    });

    it("propagates string rejection from apiUploadRequest", async () => {
        mockApiUploadRequest.mockRejectedValue("Unexpected failure");
        renderHook(() => useUploadFtrExcel());

        await expect(
            act(async () => {
                await capturedMutationFn!(defaultVars);
            })
        ).rejects.toBe("Unexpected failure");
    });

    /* ── mutationFn — variable edge cases ───────────────────────── */

    it("works with empty fullName", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!({ ...defaultVars, fullName: "" });
        });

        expect(capturedFormData!.get("full_name")).toBe("");
    });

    it("works with empty email", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!({ ...defaultVars, email: "" });
        });

        expect(capturedFormData!.get("email")).toBe("");
    });

    it("works with a different file type (.xls)", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        const xlsFile = makeFile("legacy.xls", "application/vnd.ms-excel");
        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!({ ...defaultVars, file: xlsFile });
        });

        const uploadedFile = capturedFormData!.get("file") as File;
        expect(uploadedFile.name).toBe("legacy.xls");
    });

    it("works with special characters in fullName", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!({ ...defaultVars, fullName: "Ján Novák-Müller" });
        });

        expect(capturedFormData!.get("full_name")).toBe("Ján Novák-Müller");
    });

    it("works with unicode email", async () => {
        let capturedFormData: FormData | null = null;
        mockApiUploadRequest.mockImplementation((_, fd: FormData) => {
            capturedFormData = fd;
            return Promise.resolve({});
        });

        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!({ ...defaultVars, email: "tëst+user@example.co.uk" });
        });

        expect(capturedFormData!.get("email")).toBe("tëst+user@example.co.uk");
    });

    /* ── Hook stability ─────────────────────────────────────────── */

    it("does not call apiUploadRequest on hook initialisation", () => {
        renderHook(() => useUploadFtrExcel());
        expect(mockApiUploadRequest).not.toHaveBeenCalled();
    });

    it("calls apiUploadRequest exactly once per mutationFn invocation", async () => {
        mockApiUploadRequest.mockResolvedValue({});
        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
        });

        expect(mockApiUploadRequest).toHaveBeenCalledTimes(1);
    });

    it("calls apiUploadRequest multiple times for multiple invocations", async () => {
        mockApiUploadRequest.mockResolvedValue({});
        renderHook(() => useUploadFtrExcel());

        await act(async () => {
            await capturedMutationFn!(defaultVars);
            await capturedMutationFn!(defaultVars);
            await capturedMutationFn!(defaultVars);
        });

        expect(mockApiUploadRequest).toHaveBeenCalledTimes(3);
    });

    /* ── mutateAsync integration via hook ───────────────────────── */

    it("mutateAsync resolves with the API response", async () => {
        mockApiUploadRequest.mockResolvedValue({ message: "done" });
        const { result } = renderHook(() => useUploadFtrExcel());

        let response: any;
        await act(async () => {
            response = await result.current.mutateAsync(defaultVars);
        });

        expect(response).toEqual({ message: "done" });
    });

    it("mutateAsync rejects when apiUploadRequest throws", async () => {
        mockApiUploadRequest.mockRejectedValue(new Error("Upload failed"));
        const { result } = renderHook(() => useUploadFtrExcel());

        await expect(
            act(async () => {
                await result.current.mutateAsync(defaultVars);
            })
        ).rejects.toThrow("Upload failed");
    });
});
