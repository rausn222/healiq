import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import "@testing-library/jest-dom";
import { FtrTab } from "../FtrTab";

// Prevent tests from needing a QueryClient — partially mock useQuery to return empty auth data
vi.mock("@tanstack/react-query", async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        useQuery: () => ({ data: { data: {} } }),
    };
});

/* ======================
   MOCKS
====================== */

const mockToast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({
    useToast: () => ({ toast: mockToast }),
}));

const mockNavigate = vi.fn();
vi.mock("wouter", () => ({
    useLocation: () => ["/", mockNavigate],
}));

vi.mock("@/components/ui/card", () => ({
    Card: ({ children }: any) => <div data-testid="card">{children}</div>,
    CardHeader: ({ children }: any) => <div>{children}</div>,
    CardContent: ({ children }: any) => <div>{children}</div>,
}));

vi.mock("@/components/ui/tabs", () => ({
    Tabs: ({ children, defaultValue }: any) => (
        <div data-default-value={defaultValue}>{children}</div>
    ),
    TabsList: ({ children }: any) => <div role="tablist">{children}</div>,
    TabsTrigger: ({ children, value, onClick }: any) => (
        <button role="tab" data-value={value} onClick={onClick}>
            {children}
        </button>
    ),
    TabsContent: ({ children, value }: any) => (
        <div data-testid={`tab-content-${value}`}>{children}</div>
    ),
}));

/* Stub URL APIs */
const mockCreateObjectURL = vi.fn(() => "blob:mock-url");
const mockRevokeObjectURL = vi.fn();
globalThis.URL.createObjectURL = mockCreateObjectURL;
globalThis.URL.revokeObjectURL = mockRevokeObjectURL;

/* Stub localStorage */
const mockGetItem = vi.fn(() => "mock-token");
globalThis.localStorage = { getItem: mockGetItem } as any;

/* ======================
   HELPERS
====================== */

const makeFile = (name: string, type = "image/png", size = 1024) => {
    const file = new File(["x".repeat(size)], name, { type });
    Object.defineProperty(file, "size", { value: size });
    return file;
};

const defaultEntry = {
    cbuCode: "CBU001",
    networkStatus: "Production Started",
};

const defaultForm = {
    ftrLinks: [
        { ftrLink: "https://example.com/ftr1", description: "Link One" },
        { ftrLink: "https://example.com/ftr2", description: "Link Two" },
    ],
    ftrImages: ["https://example.com/img1.png", "https://example.com/img2.png"],
    ftrImageCount: 2,
};

const mockUpdateField = vi.fn();

function renderFtrTab(overrides: {
    form?: any;
    entry?: any;
    isReadOnly?: boolean;
} = {}) {
    const queryClient = new QueryClient();

    return render(
        <QueryClientProvider client={queryClient}>
            <FtrTab
                form={overrides.form ?? defaultForm}
                entry={overrides.entry ?? defaultEntry}
                isReadOnly={overrides.isReadOnly ?? false}
                updateField={mockUpdateField}
            />
        </QueryClientProvider>
    );
}

/* ======================
   TESTS
====================== */

describe("FtrTab", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockCreateObjectURL.mockReturnValue("blob:mock-url");
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    /* ── Rendering ──────────────────────────────────────────────── */

    it("renders card container", () => {
        renderFtrTab();
        expect(screen.getByTestId("card")).toBeInTheDocument();
    });

    it("renders FTR heading", () => {
        renderFtrTab();
        expect(screen.getByText("First Time Right (FTR)")).toBeInTheDocument();
    });

    it("renders CBU code in header when entry has cbuCode", () => {
        renderFtrTab();
        expect(screen.getByText("CBU-CBU001")).toBeInTheDocument();
    });

    it("renders 'CBU' fallback when entry has no cbuCode", () => {
        renderFtrTab({ entry: { networkStatus: "Production Started" } });
        expect(screen.getByText("CBU")).toBeInTheDocument();
    });

    it("renders 'Links available' badge when ftrLinks exist", () => {
        renderFtrTab();
        expect(screen.getByText("Links available")).toBeInTheDocument();
    });

    it("renders 'No links' badge when ftrLinks is empty", () => {
        renderFtrTab({ form: { ...defaultForm, ftrLinks: [] } });
        expect(screen.getByText("No links")).toBeInTheDocument();
    });

    it("renders FTR Links tab trigger", () => {
        renderFtrTab();
        expect(screen.getByRole("tab", { name: "FTR Links" })).toBeInTheDocument();
    });

    it("renders FTR Images tab trigger", () => {
        renderFtrTab();
        expect(screen.getByRole("tab", { name: "FTR Images" })).toBeInTheDocument();
    });

    /* ── Links tab ──────────────────────────────────────────────── */

    it("renders existing FTR links with descriptions", () => {
        renderFtrTab();
        expect(screen.getByText("Link One")).toBeInTheDocument();
        expect(screen.getByText("Link Two")).toBeInTheDocument();
    });

    it("renders FTR link href correctly", () => {
        renderFtrTab();
        const link = screen.getByRole("link", { name: "https://example.com/ftr1" });
        expect(link).toHaveAttribute("href", "https://example.com/ftr1");
    });

    it("renders link with index fallback when description is missing", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrLinks: [{ ftrLink: "https://example.com/nodesc" }],
            },
        });
        expect(screen.getByText("Link 1")).toBeInTheDocument();
    });

    it("renders 'No links on record' message when ftrLinks is empty", () => {
        renderFtrTab({ form: { ...defaultForm, ftrLinks: [], ftrImagesLink: null } });
        expect(screen.getByText("No links on record for this CBU")).toBeInTheDocument();
    });

    it("renders 'No links on record' status label when no links", () => {
        renderFtrTab({ form: { ...defaultForm, ftrLinks: [], ftrImagesLink: null } });
        expect(screen.getByText("No links on record")).toBeInTheDocument();
    });

    it("renders 'Updated' label when links are present", () => {
        renderFtrTab();
        expect(screen.getByText("Updated")).toBeInTheDocument();
    });

    /* ── normalizeUrl edge cases ────────────────────────────────── */

    it("extracts URL from markdown link format", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrLinks: [{ ftrLink: "[Click here](https://example.com/markdown)", description: "MD Link" }],
            },
        });
        const link = screen.getByRole("link", { name: "https://example.com/markdown" });
        expect(link).toHaveAttribute("href", "https://example.com/markdown");
    });

    it("strips surrounding quotes from link", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrLinks: [{ ftrLink: "'https://example.com/quoted'", description: "Quoted" }],
            },
        });
        const link = screen.getByRole("link", { name: "https://example.com/quoted" });
        expect(link).toHaveAttribute("href", "https://example.com/quoted");
    });

    it("uses ftr_link key as fallback for ftrLink", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrLinks: [{ ftr_link: "https://example.com/snake", description: "Snake" }],
            },
        });
        expect(screen.getByRole("link", { name: "https://example.com/snake" })).toBeInTheDocument();
    });

    it("falls back to ftrImagesLink when ftrLinks is empty array", () => {
        renderFtrTab({
            form: {
                ftrLinks: [],
                ftrImagesLink: "https://example.com/imageslink",
                ftrImages: [],
            },
            entry: defaultEntry,
        });
        expect(screen.getByRole("link", { name: "https://example.com/imageslink" })).toBeInTheDocument();
        expect(screen.getByText("FTR Images Link")).toBeInTheDocument();
    });

    it("filters out ftrLinks with null ftrLink after normalizeUrl", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrLinks: [{ ftrLink: null, description: "Null link" }],
                ftrImagesLink: null,
            },
        });
        expect(screen.queryByText("Null link")).not.toBeInTheDocument();
    });

    /* ── Images tab — upload allowed ────────────────────────────── */

    it("renders image upload section when networkStatus is Production Started", () => {
        renderFtrTab();
        expect(screen.getByText("Select images to upload")).toBeInTheDocument();
    });

    it("renders image upload section when networkStatus is FTR Approved", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "FTR Approved" } });
        expect(screen.getByText("Select images to upload")).toBeInTheDocument();
    });

    it("renders image count label correctly", () => {
        renderFtrTab();
        expect(screen.getByText("2 / 10")).toBeInTheDocument();
    });

    it("renders slots remaining correctly", () => {
        renderFtrTab();
        // 10 - 2 existing - 0 selected = 8
        expect(screen.getByText("Slots remaining: 8 of 10")).toBeInTheDocument();
    });

    it("renders Select Images button when no files selected", () => {
        renderFtrTab();
        expect(screen.getByTestId("button-select-ftr-images")).toBeInTheDocument();
    });

    it("renders hidden file input", () => {
        renderFtrTab();
        expect(screen.getByTestId("input-upload-ftr-images")).toBeInTheDocument();
    });

    it("triggers file input click when Select Images button is clicked", () => {
        renderFtrTab();
        const fileInput = screen.getByTestId("input-upload-ftr-images");
        const clickSpy = vi.spyOn(fileInput, "click");
        fireEvent.click(screen.getByTestId("button-select-ftr-images"));
        expect(clickSpy).toHaveBeenCalled();
    });

    it("renders existing FTR images grid", () => {
        renderFtrTab();
        const images = screen.getAllByRole("img");
        expect(images.length).toBeGreaterThanOrEqual(2);
    });

    it("renders existing image as a link", () => {
        renderFtrTab();
        const imageLink = screen.getByRole("link", { name: /FTR 1/ });
        expect(imageLink).toHaveAttribute("href", "https://example.com/img1.png");
    });

    it("requires at least 3 images for the first upload", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const files = [makeFile("a.png"), makeFile("b.png")];

        await act(async () => {
            fireEvent.change(input, { target: { files } });
        });

        await waitFor(() => {
            expect(screen.getByTestId("first-upload-advice")).toBeInTheDocument();
            expect(screen.getByTestId("button-upload-ftr-images")).toBeDisabled();
        });
    });

    it("enables upload button when first upload includes at least 3 images", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const files = [makeFile("a.png"), makeFile("b.png"), makeFile("c.png")];

        await act(async () => {
            fireEvent.change(input, { target: { files } });
        });

        expect(screen.queryByText("Please select at least 3 images for the first upload.")).not.toBeInTheDocument();
        expect(screen.getByTestId("button-upload-ftr-images")).not.toBeDisabled();
    });

    /* ── Images tab — upload NOT allowed ────────────────────────── */

    it("renders upload notice when networkStatus is Draft", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "Draft" } });
        expect(
            screen.getByText(/Image upload is only available when the status is/)
        ).toBeInTheDocument();
    });

    it("does NOT render upload notice when networkStatus is FTR Approved", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "FTR Approved" } });
        expect(
            screen.queryByText(/Image upload is only available/)
        ).not.toBeInTheDocument();
    });

    it("does NOT render upload notice when networkStatus is Stock Movement Initiated", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "Stock Movement Initiated" } });
        expect(
            screen.queryByText(/Image upload is only available/)
        ).not.toBeInTheDocument();
    });

    it("does NOT render upload notice when networkStatus is Network Transition Complete", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "Network Transition Complete" } });
        expect(
            screen.queryByText(/Image upload is only available/)
        ).not.toBeInTheDocument();
    });

    it("hides Select Images button when networkStatus is not upload-allowed", () => {
        renderFtrTab({ entry: { ...defaultEntry, networkStatus: "Draft" } });
        expect(screen.queryByTestId("button-select-ftr-images")).not.toBeInTheDocument();
    });

    /* ── File selection ─────────────────────────────────────────── */

    it("adds valid file to selected list and shows preview", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const file = makeFile("photo.png", "image/png", 1024);

        await act(async () => {
            fireEvent.change(input, { target: { files: [file] } });
        });

        expect(screen.getByText("photo.png")).toBeInTheDocument();
        expect(screen.getByTestId("button-upload-ftr-images")).toBeInTheDocument();
    });

    it("shows Upload N Images button label with correct count", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const file = makeFile("photo.png");

        await act(async () => {
            fireEvent.change(input, { target: { files: [file] } });
        });

        expect(screen.getByTestId("button-upload-ftr-images")).toHaveTextContent("Upload 1 Image");
    });

    it("shows plural label when multiple files selected", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const files = [makeFile("a.png"), makeFile("b.png")];

        await act(async () => {
            fireEvent.change(input, { target: { files } });
        });

        expect(screen.getByTestId("button-upload-ftr-images")).toHaveTextContent("Upload 2 Images");
    });

    it("rejects files larger than 2MB", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const bigFile = makeFile("big.png", "image/png", 3 * 1024 * 1024);

        await act(async () => {
            fireEvent.change(input, { target: { files: [bigFile] } });
        });

        expect(screen.queryByText("big.png")).not.toBeInTheDocument();
    });

    it("rejects files with invalid MIME type", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const badFile = makeFile("doc.pdf", "application/pdf", 512);

        await act(async () => {
            fireEvent.change(input, { target: { files: [badFile] } });
        });

        expect(screen.queryByText("doc.pdf")).not.toBeInTheDocument();
    });

    it("shows duplicate toast and skips duplicate file", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const file = makeFile("photo.png");

        await act(async () => {
            fireEvent.change(input, { target: { files: [file] } });
        });

        const dup = makeFile("photo.png");
        await act(async () => {
            fireEvent.change(input, { target: { files: [dup] } });
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({ title: "Duplicate Image", variant: "destructive" })
        );
        // Only one preview should appear
        expect(screen.getAllByText("photo.png")).toHaveLength(1);
    });

    it("does nothing when file input change has no files", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [] } });
        });

        expect(screen.queryByTestId("button-upload-ftr-images")).not.toBeInTheDocument();
    });

    it("respects remaining slots and does not exceed 10 total images", async () => {
        // 9 existing → only 1 slot left
        const nineImages = Array.from({ length: 9 }, (_, i) => `https://example.com/img${i}.png`);
        renderFtrTab({ form: { ftrLinks: [], ftrImages: nineImages } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const files = [makeFile("a.png"), makeFile("b.png")];

        await act(async () => {
            fireEvent.change(input, { target: { files } });
        });

        // Only one should be accepted (1 remaining slot)
        expect(screen.getByText("a.png")).toBeInTheDocument();
        expect(screen.queryByText("b.png")).not.toBeInTheDocument();
    });

    /* ── Remove selected file ───────────────────────────────────── */

    it("removes a selected file when × button is clicked", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const file = makeFile("remove-me.png");

        await act(async () => {
            fireEvent.change(input, { target: { files: [file] } });
        });

        expect(screen.getByText("remove-me.png")).toBeInTheDocument();

        fireEvent.click(screen.getByLabelText("Remove selected image 1"));

        expect(screen.queryByText("remove-me.png")).not.toBeInTheDocument();
        expect(mockRevokeObjectURL).toHaveBeenCalled();
    });

    it("shows Add more button when files are selected and slots remain", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("first.png")] } });
        });

        expect(screen.getByLabelText("Add more selected images")).toBeInTheDocument();
    });

    it("clicking Add more triggers file input", async () => {
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");
        const clickSpy = vi.spyOn(input, "click");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("first.png")] } });
        });

        fireEvent.click(screen.getByLabelText("Add more selected images"));
        expect(clickSpy).toHaveBeenCalled();
    });

    /* ── Upload — success ───────────────────────────────────────── */

    it("calls upload API and shows success toast on success", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ message: "Uploaded!" }),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("upload-me-1.png"), makeFile("upload-me-2.png"), makeFile("upload-me-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Upload successful" })
            );
        });

        expect(mockUpdateField).toHaveBeenCalledWith("ftrImages", expect.any(Array));
        expect(mockUpdateField).toHaveBeenCalledWith("ftrImageCount", expect.any(Number));
    });

    it("clears selected files after successful upload", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ message: "Done" }),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("gone-1.png"), makeFile("gone-2.png"), makeFile("gone-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(screen.queryByText("gone-1.png")).not.toBeInTheDocument();
            expect(screen.queryByText("gone-2.png")).not.toBeInTheDocument();
            expect(screen.queryByText("gone-3.png")).not.toBeInTheDocument();
        });
    });

    it("uses fallback message when API response has no message field", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({}),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("noMsg-1.png"), makeFile("noMsg-2.png"), makeFile("noMsg-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({
                    description: "FTR images uploaded successfully.",
                })
            );
        });
    });

    it("shows a confirmation dialog before uploading and proceeds after confirmation", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ message: "Uploaded!" }),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, {
                target: {
                    files: [makeFile("confirm-1.png"), makeFile("confirm-2.png"), makeFile("confirm-3.png")],
                },
            });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        expect(screen.getByText(/Uploading image is irreversible/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /^upload$/i })).toBeInTheDocument();

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Upload successful" })
            );
        });
    });

    /* ── Upload — failure (non-ok response) ─────────────────────── */

    it("redirects to home when the upload request is unauthorized", async () => {
        vi.useFakeTimers();
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 401,
            text: async () => JSON.stringify({ error: { code: "UNAUTHORIZED", message: "Token expired" } }),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("unauth-1.png"), makeFile("unauth-2.png"), makeFile("unauth-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        act(() => {
            vi.advanceTimersByTime(500);
        });

        expect(mockNavigate).toHaveBeenCalledWith("/");
        vi.useRealTimers();
    });

    it("shows error toast when upload response is not ok (JSON error)", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 400,
            text: async () => JSON.stringify({ message: "Bad request" }),
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("fail-1.png"), makeFile("fail-2.png"), makeFile("fail-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({ title: "Upload failed", variant: "destructive" })
            );
        });
    });
    it("shows error toast when upload response is not ok (plain text error)", async () => {
        globalThis.fetch = vi.fn().mockResolvedValue({
            ok: false,
            status: 500,
            text: async () => "Internal Server Error",
        });

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("fail2-1.png"), makeFile("fail2-2.png"), makeFile("fail2-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: "Upload failed",
                    description: "Internal Server Error",
                    variant: "destructive",
                })
            );
        });
    });

    it("shows error toast when fetch throws a network error", async () => {
        globalThis.fetch = vi.fn().mockRejectedValue(new Error("Network down"));

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("net-err-1.png"), makeFile("net-err-2.png"), makeFile("net-err-3.png")] } });
        });

        await act(async () => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: "Upload failed",
                    description: "Network down",
                    variant: "destructive",
                })
            );
        });
    });

    it("does not call fetch when no files are selected", async () => {
        globalThis.fetch = vi.fn();
        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        // Upload button only renders when selectedCount > 0 — so no button, no call
        expect(screen.queryByTestId("button-upload-ftr-images")).not.toBeInTheDocument();
        expect(globalThis.fetch).not.toHaveBeenCalled();
    });

    /* ── getUploadButtonLabel ───────────────────────────────────── */

    it("shows 'Uploading...' label while upload is in progress", async () => {
        let resolveFetch!: (v: any) => void;
        globalThis.fetch = vi.fn(
            () => new Promise<Response>((res) => { resolveFetch = res; })
        );

        renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("pending-1.png"), makeFile("pending-2.png"), makeFile("pending-3.png")] } });
        });

        act(() => {
            fireEvent.click(screen.getByTestId("button-upload-ftr-images"));
        });

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: /^upload$/i }));
        });

        await waitFor(() => {
            expect(screen.getByTestId("button-upload-ftr-images")).toHaveTextContent("Uploading...");
        });

        // Clean up — resolve the promise
        await act(async () => {
            resolveFetch({ ok: true, json: async () => ({ message: "done" }) });
        });
    });

    /* ── isReadOnly ─────────────────────────────────────────────── */

    it("disables file input when isReadOnly is true", () => {
        renderFtrTab({ isReadOnly: true });
        expect(screen.getByTestId("input-upload-ftr-images")).toBeDisabled();
    });

    it("disables Select Images button when isReadOnly is true", () => {
        renderFtrTab({ isReadOnly: true });
        expect(screen.getByTestId("button-select-ftr-images")).toBeDisabled();
    });

    /* ── Stock Movement Initiated edge case ─────────────────────── */

    it("disables file input when networkStatus is Stock Movement Initiated", () => {
        renderFtrTab({
            entry: { ...defaultEntry, networkStatus: "Stock Movement Initiated" },
            form: { ...defaultForm, ftrImages: [] },
        });
        // isImageUploadAllowed = false → upload notice shown, not the input
        expect(screen.queryByTestId("input-upload-ftr-images")).not.toBeInTheDocument();
    });

    /* ── remainingSlots = 0 ─────────────────────────────────────── */

    it("disables Select Images button when 10 images already exist", () => {
        const tenImages = Array.from({ length: 10 }, (_, i) => `https://example.com/img${i}.png`);
        renderFtrTab({ form: { ftrLinks: [], ftrImages: tenImages } });
        expect(screen.getByTestId("button-select-ftr-images")).toBeDisabled();
    });

    /* ── ftrImages normalizeUrl edge cases ─────────────────────── */

    it("filters out null/falsy ftrImages entries", () => {
        renderFtrTab({
            form: {
                ...defaultForm,
                ftrImages: [null, "", "https://example.com/real.png"],
            },
        });
        const images = screen.getAllByRole("img");
        // Only the real image should render
        expect(images).toHaveLength(1);
    });

    it("handles ftrImages as non-array gracefully (renders no images)", () => {
        renderFtrTab({
            form: { ...defaultForm, ftrImages: null },
        });
        // existingFtrImages = [] → no image grid rendered
        expect(screen.queryByText("Existing FTR Images")).not.toBeInTheDocument();
    });

    /* ── Cleanup ────────────────────────────────────────────────── */

    it("revokes object URLs on unmount", async () => {
        const { unmount } = renderFtrTab({ form: { ...defaultForm, ftrImages: [] } });
        const input = screen.getByTestId("input-upload-ftr-images");

        await act(async () => {
            fireEvent.change(input, { target: { files: [makeFile("cleanup.png")] } });
        });

        unmount();
        expect(mockRevokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
    });
});
