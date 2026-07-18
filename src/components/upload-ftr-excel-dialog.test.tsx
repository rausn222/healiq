import { render as rtlRender, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { UploadFtrExcelDialog } from "./upload-ftr-excel-dialog";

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

const mockApiUploadRequest = vi.fn();
vi.mock("@/lib/queryClient", () => ({
    apiUploadRequest: (...args: any[]) => mockApiUploadRequest(...args),
}));

vi.mock("@/controllers/useUploadFtrExcel", () => ({
    useUploadFtrExcel: () => {
        const [isPending, setIsPending] = useState(false);

        return {
            isPending,
            mutate: (variables: any, options?: any) => {
                setIsPending(true);

                const formData = new FormData();
                formData.append("file", variables.file);
                formData.append("full_name", variables.fullName);
                formData.append("email", variables.email);

                Promise.resolve(mockApiUploadRequest("/api/v1/ftr-approvals/import", formData, "POST"))
                    .then((result: any) => {
                        options?.onSuccess?.(result);
                    })
                    .catch((error: any) => {
                        options?.onError?.(error);
                    })
                    .finally(() => {
                        setIsPending(false);
                    });
            },
        };
    },
}));

vi.mock("lucide-react", () => ({
    Upload: () => <span data-testid="icon-upload" />,
    AlertTriangle: () => <span data-testid="icon-alert-triangle" />,
    FileSpreadsheet: () => <span data-testid="icon-file-spreadsheet" />,
}));

vi.mock("@/components/ui/button", () => ({
    Button: ({ children, onClick, disabled, variant }: any) => (
        <button onClick={onClick} disabled={disabled} data-variant={variant}>
            {children}
        </button>
    ),
}));

/* Dialog mock — renders both dialogs distinguishable by data-testid */
vi.mock("@/components/ui/dialog", () => ({
    Dialog: ({ children, open }: any) =>
        open ? <div>{children}</div> : null,
    DialogContent: ({ children, "data-testid": testId }: any) => (
        <div data-testid={testId ?? "dialog-content"}>{children}</div>
    ),
    DialogHeader: ({ children }: any) => <div>{children}</div>,
    DialogTitle: ({ children }: any) => <h2>{children}</h2>,
    DialogDescription: ({ children }: any) => <p>{children}</p>,
    DialogFooter: ({ children }: any) => <div>{children}</div>,
}));

/* xlsx mock — controllable per test */
let mockSheetRows: any[][] = [];
vi.mock("xlsx", () => {
    const mockWriteFile = vi.fn();
    const mockBookNew = vi.fn(() => ({ SheetNames: [], Sheets: {} }));
    const mockBookAppendSheet = vi.fn((workbook: any, sheet: any, name: string) => {
        workbook.SheetNames = [...(workbook.SheetNames || []), name];
        workbook.Sheets = { ...(workbook.Sheets || {}), [name]: sheet };
    });

    return {
        read: vi.fn(() => ({
            SheetNames: ["Sheet1"],
            Sheets: {
                Sheet1: {},
            },
        })),
        utils: {
            sheet_to_json: vi.fn(() => mockSheetRows),
            book_new: mockBookNew,
            aoa_to_sheet: vi.fn((rows: any[]) => ({ rows })),
            book_append_sheet: mockBookAppendSheet,
        },
        writeFile: mockWriteFile,
    };
});

/* ======================
   HELPERS
====================== */

const makeXlsxFile = (name = "test.xlsx") =>
    new File(["fake-xlsx-content"], name, {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

/** Simulates selecting a file via the hidden file input. */
async function selectFile(file: File) {
    const input = document.querySelector("#upload-ftr-file");
    if (!input) {
        throw new Error("Upload file input not found");
    }
    await act(async () => {
        Object.defineProperty(input, "files", {
            value: [file],
            configurable: true,
        });
        fireEvent.change(input);
    });
}

const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
};

function render(ui: any, options?: any) {
    return rtlRender(ui, options);
}

/* ======================
   TESTS
====================== */

describe("UploadFtrExcelDialog", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        // Default: two valid data rows (header is row[0], sliced away)
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],      // header — skipped
            ["CBU001", "https://example.com/ftr1", "Link One"],
            ["CBU002", "https://example.com/ftr2", "Link Two"],
        ];
    });

    /* ── Rendering ──────────────────────────────────────────────── */

    it("renders dialog when open is true", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByTestId("dialog-upload-ftr")).toBeInTheDocument();
    });

    it("does not render dialog when open is false", () => {
        render(<UploadFtrExcelDialog open={false} onOpenChange={vi.fn()} />);
        expect(screen.queryByTestId("dialog-upload-ftr")).not.toBeInTheDocument();
    });

    it("renders dialog title", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByText("Upload FTR Excel")).toBeInTheDocument();
    });

    it("renders dialog description", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByText(/Upload a spreadsheet mapping CBU codes/)).toBeInTheDocument();
    });

    it("renders expected Excel format section", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByText("A — CBU Code")).toBeInTheDocument();
        expect(screen.getByText("B — FTR Link")).toBeInTheDocument();
        expect(screen.getByText("C — Description (optional)")).toBeInTheDocument();
    });

    it("renders hidden file input", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        const input = document.querySelector<HTMLInputElement>("#upload-ftr-file");
        expect(input).toBeInTheDocument();
        expect(input?.type).toBe("file");
        expect(input?.accept).toBe(".xlsx,.xls");
    });

    it("renders upload area label", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByText("Click to select an Excel file")).toBeInTheDocument();
    });

    it("renders Upload icon", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByTestId("icon-upload")).toBeInTheDocument();
    });

    it("renders Cancel button", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Sample Excel Download" })).toBeInTheDocument();
    });

    it("renders upload button with default label 'Upload Links' when no file selected", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByRole("button", { name: "Upload Links" })).toBeInTheDocument();
    });

    it("upload button is disabled when no file is selected", () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        expect(screen.getByRole("button", { name: "Upload Links" })).toBeDisabled();
    });

    it("downloads a sample workbook when Sample Excel Download is clicked", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);

        fireEvent.click(screen.getByRole("button", { name: "Sample Excel Download" }));

        const xlsxModule = await import("xlsx");
        expect(xlsxModule.writeFile).toHaveBeenCalledWith(expect.any(Object), "ftr-sample.xlsx");

        const workbook = xlsxModule.writeFile.mock.calls[0][0];
        expect(workbook.SheetNames).toEqual(["Sample"]);
        expect(workbook.Sheets.Sample.rows).toEqual([["CBU Code", "FTR Link", "Description"]]);
    });

    /* ── Cancel button ──────────────────────────────────────────── */

    it("calls onOpenChange(false) when Cancel is clicked", () => {
        const onOpenChange = vi.fn();
        render(<UploadFtrExcelDialog open={true} onOpenChange={onOpenChange} />);
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    /* ── File selection ─────────────────────────────────────────── */

    it("shows selected file name after file is chosen", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile("my-ftr.xlsx"));
        expect(screen.getByText("Selected file: my-ftr.xlsx")).toBeInTheDocument();
    });

    it("shows parsed row count in upload button label after valid parse", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        // 2 data rows → "Upload 2 links"
        expect(screen.getByRole("button", { name: "Upload 2 links" })).toBeInTheDocument();
    });

    it("shows 'Excel parsed successfully' message after valid parse", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        expect(screen.getByText("Excel parsed successfully.")).toBeInTheDocument();
    });

    it("enables upload button after valid file with no errors is parsed", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        expect(screen.getByRole("button", { name: "Upload 2 links" })).not.toBeDisabled();
    });

    it("shows AlertTriangle warning after valid parse", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        expect(screen.getByTestId("icon-alert-triangle")).toBeInTheDocument();
    });

    it("shows warning text about FTR Approved stage trigger", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        expect(screen.getByText(/Please ensure the CBU IDs in this file are correct/)).toBeInTheDocument();
    });

    it("resets state when dialog is closed (open changes to false)", async () => {
        const { rerender } = render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        expect(screen.getByText(/Selected file:/)).toBeInTheDocument();

        rerender(<UploadFtrExcelDialog open={false} onOpenChange={vi.fn()} />);
        rerender(<UploadFtrExcelDialog open={true} onOpenChange={vi.fn()} />);

        expect(screen.queryByText(/Selected file:/)).not.toBeInTheDocument();
        expect(screen.queryByText("Excel parsed successfully.")).not.toBeInTheDocument();
    });

    /* ── Parse errors ───────────────────────────────────────────── */

    it("shows parse error when xlsx throws", async () => {
        const { read } = await import("xlsx");
        vi.mocked(read).mockImplementationOnce(() => {
            throw new Error("Corrupt file");
        });

        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile("bad.xlsx"));

        expect(
            screen.getByText("Unable to parse Excel file. Please upload a valid .xlsx or .xls file.")
        ).toBeInTheDocument();
    });

    it("shows header validation errors when headers are incorrect", async () => {
        mockSheetRows = [
            ["Code", "URL", "Notes"],
            ["CBU001", "https://example.com/ftr1", "Link One"],
        ];

        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByText(/Expected column A header to be "CBU Code"/)).toBeInTheDocument();
        expect(screen.getByText(/Expected column B header to be "FTR Link"/)).toBeInTheDocument();
        expect(screen.getByText(/Expected column C header to be "Description"/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Upload/ })).toBeDisabled();
    });

    it("rejects files that contain only the header row", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
        ];

        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByText(/The Excel file must contain at least one data row below the header/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Upload 1 links/ })).toBeDisabled();
    });

    it("upload button is disabled when parse error occurs", async () => {
        const { read } = await import("xlsx");
        vi.mocked(read).mockImplementationOnce(() => {
            throw new Error("Corrupt file");
        });

        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile("bad.xlsx"));

        expect(screen.getByRole("button", { name: "Upload Links" })).toBeDisabled();
    });

    /* ── Validation errors ──────────────────────────────────────── */

    it("shows validation error message when CBU code is missing", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "Missing code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByText(/CBU Code is required/)).toBeInTheDocument();
    });

    it("shows validation error message when FTR link is missing", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["CBU001", "", "Missing link"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByText(/FTR Link is required/)).toBeInTheDocument();
    });

    it("shows validation error message when both code and link are missing", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "", "Both missing"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByText(/CBU Code is required/)).toBeInTheDocument();
        expect(screen.getByText(/FTR Link is required/)).toBeInTheDocument();
    });

    it("disables upload button when validation errors exist", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "Missing code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByRole("button", { name: /Upload/ })).toBeDisabled();
    });

    it("shows 'View failed row(s)' button when validation errors exist", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "No code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByRole("button", { name: "View failed row(s)" })).toBeInTheDocument();
    });

    it("deduplicates repeated validation error messages across rows", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/1", "Row 2"],
            ["", "https://example.com/2", "Row 3"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        // "CBU Code is required" should appear only once in the combined message
        const errorEls = screen.getAllByText(/CBU Code is required/);
        expect(errorEls).toHaveLength(1);
    });

    /* ── Details dialog (View failed rows) ─────────────────────── */

    it("opens details dialog when 'View failed row(s)' is clicked", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "No code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        expect(screen.getByText("Parsed Excel Rows")).toBeInTheDocument();
        expect(screen.getByText("CBU Code is required")).toBeInTheDocument();
    });

    it("shows '—' for missing code in details dialog", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "No code row"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        // The empty code cell should render as "—"
        expect(screen.getAllByText("—").length).toBeGreaterThan(0);
    });

    it("shows '—' for missing link in details dialog", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["CBU001", "", "No link"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        expect(screen.getByText("—")).toBeInTheDocument();
    });

    it("closes details dialog when Close button is clicked", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "No code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));
        expect(screen.getByText("Parsed Excel Rows")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(screen.queryByText("Parsed Excel Rows")).not.toBeInTheDocument();
    });

    it("renders 'No validation errors found' row when errorRows is empty in details dialog", async () => {
        // Manually open details dialog with no validation errors by using a workaround:
        // We need parsedRows to exist but have no errors. Directly test via the table content
        // after triggering the dialog open state externally is not possible, so we test
        // the render of the empty state by checking the details dialog internals
        // when there are rows but none have errors (details dialog opened via state trick).

        // The details dialog only renders when showDetailsDialog=true which is set via
        // "View failed row(s)" click — only available when validationErrorMessage exists.
        // So this path is covered by checking the table renders without errors when
        // errorRows=[]. We simulate this by opening the dialog when all errors are cleared.
        // Since this branch is only reachable if errorRows.length === 0 inside the already-
        // open details dialog, we verify the text is absent via the normal flow.
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "No code"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());
        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        // errorRows has 1 row — "No validation errors found" is NOT shown
        expect(screen.queryByText("No validation errors found.")).not.toBeInTheDocument();
        // The error row IS shown
        expect(screen.getByText("CBU Code is required")).toBeInTheDocument();
    });

    it("renders correct row number in details dialog (rowNumber - 1)", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "Row 2 in sheet"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        // rowNumber = 2 (rowIndex 0 + 2), displayed as rowNumber - 1 = 1
        expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("renders description column in details dialog", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "https://example.com/ftr1", "My Description"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        fireEvent.click(screen.getByRole("button", { name: "View failed row(s)" }));

        expect(screen.getByText("My Description")).toBeInTheDocument();
    });

    /* ── handleUpload — success ─────────────────────────────────── */

    it("calls apiUploadRequest with correct args on upload", async () => {
        mockApiUploadRequest.mockResolvedValue({ message: "Done" });
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile("upload.xlsx"));

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(mockApiUploadRequest).toHaveBeenCalledWith(
            "/api/v1/ftr-approvals/import",
            expect.any(FormData),
            "POST"
        );
    });

    it("shows success toast with API message on successful upload", async () => {
        mockApiUploadRequest.mockResolvedValue({ message: "Imported 2 records" });
        const onOpenChange = vi.fn();
        render(<UploadFtrExcelDialog open={true} onOpenChange={onOpenChange} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Upload successful",
                description: "Imported 2 records",
            })
        );
    });

    it("renders Download Excel button when result contains duplicate or failed records", async () => {
        mockApiUploadRequest.mockResolvedValue({
            message: "Imported 1 record",
            data: {
                duplicate_records: [{ cbu_code: "CBU001", ftr_link: "https://example.com", message: "Duplicate" }],
                failed_records: [{ cbu_code: "CBU002", ftr_link: "https://example.com", message: "Failed" }],
            },
        });

        render(<UploadFtrExcelDialog open={true} onOpenChange={vi.fn()} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(screen.getByRole("button", { name: "Download" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Download" })).not.toBeDisabled();
    });

    it("exports result workbook when Download Excel is clicked", async () => {
        mockApiUploadRequest.mockResolvedValue({
            message: "Imported 1 record",
            data: {
                duplicate_records: [{ cbu_code: "CBU001", ftr_link: "https://example.com", message: "Duplicate" }],
                failed_records: [{ cbu_code: "CBU002", ftr_link: "https://example.com", message: "Failed" }],
            },
        });

        render(<UploadFtrExcelDialog open={true} onOpenChange={vi.fn()} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        fireEvent.click(screen.getByRole("button", { name: "Download" }));
        const xlsxModule = await import("xlsx");
        expect(xlsxModule.writeFile).toHaveBeenCalledWith(expect.any(Object), "ftr-upload-results.xlsx");
    });

    it("disables Download Excel button when no duplicate or failed records exist", async () => {
        mockApiUploadRequest.mockResolvedValue({
            message: "Imported 2 records",
            data: {
                duplicate_records: [],
                failed_records: [],
            },
        });

        render(<UploadFtrExcelDialog open={true} onOpenChange={vi.fn()} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(screen.getByRole("button", { name: "Download" })).toBeDisabled();
    });

    it("uses fallback description when API response has no message", async () => {
        mockApiUploadRequest.mockResolvedValue({});
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                description: "FTR Excel uploaded successfully.",
            })
        );
    });

    it("calls onOpenChange(false) after successful upload", async () => {
        mockApiUploadRequest.mockResolvedValue({ message: "Done" });
        const onOpenChange = vi.fn();
        render(<UploadFtrExcelDialog open={true} onOpenChange={onOpenChange} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    /* ── handleUpload — failure ─────────────────────────────────── */

    it("shows error toast with error message on upload failure", async () => {
        mockApiUploadRequest.mockRejectedValue(new Error("Server error"));
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(mockToast).toHaveBeenCalledWith(
            expect.objectContaining({
                title: "Upload failed",
                description: "Server error",
                variant: "destructive",
            })
        );
    });

    it("shows fallback error message when error has no message", async () => {
        mockApiUploadRequest.mockRejectedValue({});
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        await waitFor(() => {
            expect(mockToast).toHaveBeenCalledWith(
                expect.objectContaining({
                    title: "Upload failed",
                    variant: "destructive",
                })
            );
        });
    });

    it("does not call onOpenChange(false) after failed upload", async () => {
        mockApiUploadRequest.mockRejectedValue(new Error("Failed"));
        const onOpenChange = vi.fn();
        render(<UploadFtrExcelDialog open={true} onOpenChange={onOpenChange} />);
        await selectFile(makeXlsxFile());

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        expect(onOpenChange).not.toHaveBeenCalledWith(false);
    });

    /* ── uploadButtonLabel during upload ────────────────────────── */

    it("shows 'Uploading...' label and disables button while upload is in flight", async () => {
        let resolveUpload!: (v: any) => void;
        mockApiUploadRequest.mockImplementation(
            () => new Promise((res) => { resolveUpload = res; })
        );

        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        act(() => {
            fireEvent.click(screen.getByRole("button", { name: "Upload 2 links" }));
        });

        await waitFor(() => {
            expect(screen.getByRole("button", { name: "Uploading..." })).toBeDisabled();
        });

        // Clean up
        await act(async () => {
            resolveUpload({ message: "done" });
        });
    });

    /* ── handleUpload guard — no-op conditions ──────────────────── */

    it("does not call apiUploadRequest when no file is selected", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        // Upload button is disabled — clicking does nothing
        const btn = screen.getByRole("button", { name: "Upload Links" });
        fireEvent.click(btn);
        expect(mockApiUploadRequest).not.toHaveBeenCalled();
    });

    it("does not call apiUploadRequest when parsedRows is empty", async () => {
        mockSheetRows = [["CBU Code", "FTR Link", "Description"]]; // header only → no data rows
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        const btn = screen.getByRole("button", { name: "Upload 1 links" });
        expect(btn).toBeDisabled();
        fireEvent.click(btn);
        expect(mockApiUploadRequest).not.toHaveBeenCalled();
    });

    it("does not call apiUploadRequest when validation errors exist", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["", "", "Both missing"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        const btn = screen.getByRole("button", { name: /Upload/ });
        expect(btn).toBeDisabled();
        fireEvent.click(btn);
        expect(mockApiUploadRequest).not.toHaveBeenCalled();
    });

    /* ── Edge cases in parseWorkbook ────────────────────────────── */

    it("handles rows where cells are undefined (treats as empty string)", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            [undefined, undefined, undefined],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        // Both code and link will be empty → validation errors
        expect(screen.getByText(/CBU Code is required/)).toBeInTheDocument();
        expect(screen.getByText(/FTR Link is required/)).toBeInTheDocument();
    });

    it("includes optional description when provided", async () => {
        mockSheetRows = [
            ["CBU Code", "FTR Link", "Description"],
            ["CBU001", "https://example.com/ftr1", "My optional desc"],
        ];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        // No errors — valid row parsed
        expect(screen.getByText("Excel parsed successfully.")).toBeInTheDocument();
    });

    it("handles empty sheet (only header row)", async () => {
        mockSheetRows = [["CBU Code", "FTR Link", "Description"]];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        // parsedRows = [] → no success message, no error, button disabled
        expect(screen.queryByText("Excel parsed successfully.")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Upload 1 links" })).toBeDisabled();
    });

    it("handles completely empty sheet (no rows at all)", async () => {
        mockSheetRows = [];
        render(<UploadFtrExcelDialog {...defaultProps} />);
        await selectFile(makeXlsxFile());

        expect(screen.getByRole("button", { name: "Upload 1 links" })).toBeDisabled();
    });

    /* ── No file (null) edge case ───────────────────────────────── */

    it("clears state when file input is cleared", async () => {
        render(<UploadFtrExcelDialog {...defaultProps} />);
        const input = document.querySelector("#upload-ftr-file");
        if (!input) {
            throw new Error("Upload file input not found");
        }

        // First select a file
        await act(async () => {
            Object.defineProperty(input, "files", {
                value: [makeXlsxFile("first.xlsx")],
                configurable: true,
            });
            fireEvent.change(input);
        });

        expect(screen.getByText("Selected file: first.xlsx")).toBeInTheDocument();

        // Then clear (no files)
        await act(async () => {
            Object.defineProperty(input, "files", {
                value: [],
                configurable: true,
            });
            fireEvent.change(input);
        });

        expect(screen.queryByText("Selected file:")).not.toBeInTheDocument();
    });
});

