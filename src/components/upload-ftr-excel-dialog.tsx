import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { read, utils, writeFile } from "xlsx";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, AlertTriangle, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUploadFtrExcel } from "@/controllers/useUploadFtrExcel";

interface UploadFtrExcelDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

interface ParsedRow {
    rowNumber: number;
    code: string;
    link: string;
    description: string;
    errors: string[];
}

export function UploadFtrExcelDialog({ open, onOpenChange }: Readonly<UploadFtrExcelDialogProps>) {
    const { toast } = useToast();
    const { data: authData } = useQuery<any>({ queryKey: ["api", "v1", "auth", "me"] });
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string>("");
    const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
    const [parseError, setParseError] = useState<string | null>(null);
    const [showDetailsDialog, setShowDetailsDialog] = useState(false);
    const [showResultDialog, setShowResultDialog] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const { mutate: uploadFtrExcel, isPending: isUploading } = useUploadFtrExcel();

    useEffect(() => {
        if (!open) {
            setSelectedFile(null);
            setFileName("");
            setParsedRows([]);
            setParseError(null);
        }
    }, [open]);

    const parseWorkbook = async (file: File) => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const workbook = read(arrayBuffer, { type: "array" });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const rows: any[][] = utils.sheet_to_json(worksheet, { header: 1, blankrows: false });

            const headerRow = rows[0] ?? [];
            const headerErrors: string[] = [];
            if (String(headerRow[0] ?? "").trim() !== "CBU Code") {
                headerErrors.push('Expected column A header to be "CBU Code".');
            }
            if (String(headerRow[1] ?? "").trim() !== "FTR Link") {
                headerErrors.push('Expected column B header to be "FTR Link".');
            }
            if (String(headerRow[2] ?? "").trim() !== "Description") {
                headerErrors.push('Expected column C header to be "Description".');
            }

            const headerValidationRow: ParsedRow[] = [];
            const hasHeaderOnly = rows.length <= 1;
            if (headerErrors.length > 0 || rows.length === 0) {
                headerValidationRow.push({
                    rowNumber: 1,
                    code: String(headerRow[0] ?? "").trim(),
                    link: String(headerRow[1] ?? "").trim(),
                    description: String(headerRow[2] ?? "").trim(),
                    errors: headerErrors.length > 0
                        ? headerErrors
                        : ["Expected header row: A — CBU Code, B — FTR Link, C — Description."],
                });
            }

            if (hasHeaderOnly) {
                headerValidationRow.push({
                    rowNumber: 2,
                    code: "",
                    link: "",
                    description: "",
                    errors: ["The Excel file must contain at least one data row below the header."],
                });
            }

            const parsedDataRows = rows.slice(1).map((row, rowIndex) => {
                const code = String(row[0] ?? "").trim();
                const link = String(row[1] ?? "").trim();
                const description = String(row[2] ?? "").trim();
                const errors: string[] = [];

                if (!code) {
                    errors.push("CBU Code is required");
                }
                if (!link) {
                    errors.push("FTR Link is required");
                }

                return {
                    rowNumber: rowIndex + 2,
                    code,
                    link,
                    description,
                    errors,
                };
            }).filter((row) => row.code || row.link || row.description || row.errors.length > 0);

            setParsedRows([...headerValidationRow, ...parsedDataRows]);
            setParseError(null);
        } catch (error) {
            console.error("Failed to parse Excel file", error);
            setParsedRows([]);
            setParseError("Unable to parse Excel file. Please upload a valid .xlsx or .xls file.");
        }
    };

    const downloadResultExcel = () => {
        if (!uploadResult) {
            return;
        }

        const workbook = utils.book_new();
        const duplicateRecords = Array.isArray(uploadResult.data?.duplicate_records)
            ? uploadResult.data.duplicate_records
            : [];
        const failedRecords = Array.isArray(uploadResult.data?.failed_records)
            ? uploadResult.data.failed_records
            : [];

        if (duplicateRecords.length > 0) {
            const duplicateSheet = utils.aoa_to_sheet([
                ["CBU Code", "FTR Link", "Message"],
                ...duplicateRecords.map((record: any) => [record.cbu_code ?? "", record.ftr_link ?? "", record.message ?? ""]),
            ]);
            utils.book_append_sheet(workbook, duplicateSheet, "Duplicate Records");
        }

        if (failedRecords.length > 0) {
            const failedSheet = utils.aoa_to_sheet([
                ["CBU Code", "FTR Link", "Message"],
                ...failedRecords.map((record: any) => [record.cbu_code ?? "", record.ftr_link ?? "", record.message ?? ""]),
            ]);
            utils.book_append_sheet(workbook, failedSheet, "Failed Records");
        }

        if (workbook.SheetNames.length === 0) {
            toast({
                title: "Nothing to download",
                description: "There are no duplicate or failed records to export.",
            });
            return;
        }

        writeFile(workbook, "ftr-upload-results.xlsx");
    };

    const downloadSampleExcel = () => {
        const workbook = utils.book_new();
        const sampleSheet = utils.aoa_to_sheet([
            ["CBU Code", "FTR Link", "Description"],
        ]);
        utils.book_append_sheet(workbook, sampleSheet, "Sample");
        writeFile(workbook, "ftr-sample.xlsx");
    };

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        setSelectedFile(file);
        setFileName(file?.name ?? "");
        if (file) {
            await parseWorkbook(file);
        } else {
            setParsedRows([]);
            setParseError(null);
        }
    };

    const hasValidationErrors = parsedRows.some((row) => row.errors.length > 0);
    const errorRows = parsedRows.filter((row) => row.errors.length > 0);
    const validationErrors = Array.from(
        new Set(parsedRows.flatMap((row) => row.errors))
    );
    const validationErrorMessage = validationErrors.length > 0
        ? `Please resolve the errors in the Excel sheet. Errors: ${validationErrors.join(" and ")}.`
        : null;
    const dataRowsCount = parsedRows.filter((row) => row.rowNumber > 1).length;
    let uploadButtonLabel = "Upload Links";
    if (isUploading) {
        uploadButtonLabel = "Uploading...";
    } else if (dataRowsCount > 0) {
        uploadButtonLabel = `Upload ${dataRowsCount} links`;
    }

    const handleUpload = () => {
        if (!selectedFile || parsedRows.length === 0 || hasValidationErrors || isUploading) {
            return;
        }

        uploadFtrExcel(
            {
                file: selectedFile,
                fullName: authData?.data?.full_name || "",
                email: authData?.data?.email || "",
            },
            {
                onSuccess: (result: any) => {
                    toast({
                        title: "Upload successful",
                        description: result?.message || "FTR Excel uploaded successfully.",
                        className: "bg-emerald-400 text-white border-emerald-500",
                    });

                    setUploadResult(result ?? null);
                    setShowResultDialog(true);
                    onOpenChange(false);
                },
                onError: (error: any) => {
                    const message = error?.message || String(error) || "An unexpected error occurred while uploading the Excel file.";
                    toast({
                        title: "Upload failed",
                        description: message,
                        variant: "destructive",
                    });
                    console.error(error);
                },
            }
        );
    };

    return (
        <>
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto" data-testid="dialog-upload-ftr">
                    <DialogHeader>
                        <DialogTitle>Upload FTR Excel</DialogTitle>
                        <DialogDescription>
                            Upload a spreadsheet mapping CBU codes to FTR document links. Any CBU in "Production Started" status will automatically advance to "FTR Approved".
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        <div className="rounded-lg border border-border bg-muted p-4">
                            <p className="text-sm font-medium text-muted-foreground">Expected Excel format (Sheet 1):</p>
                            <div className="mt-3 grid gap-2 sm:grid-cols-3">
                                <div className="rounded-md border border-border bg-background px-3 py-2 text-center text-sm font-medium text-muted-foreground">
                                    A — CBU Code
                                </div>
                                <div className="rounded-md border border-border bg-background px-3 py-2 text-center text-sm font-medium text-muted-foreground">
                                    B — FTR Link
                                </div>
                                <div className="rounded-md border border-border bg-background px-3 py-2 text-center text-sm font-medium text-muted-foreground">
                                    C — Description (optional)
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-muted-foreground">Row 1 is the header and will be skipped.</p>
                        </div>

                        <div>
                            <input
                                ref={inputRef}
                                id="upload-ftr-file"
                                type="file"
                                accept=".xlsx,.xls"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <label htmlFor="upload-ftr-file" className="block rounded-xl border border-dashed border-border bg-background p-10 text-center cursor-pointer hover:border-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <Upload className="h-5 w-5" />
                                </div>
                                <p className="mt-4 text-sm font-medium">Click to select an Excel file</p>
                                <p className="mt-2 text-xs text-muted-foreground">.xlsx or .xls</p>
                                {fileName && (
                                    <p className="mt-3 text-sm text-foreground">Selected file: {fileName}</p>
                                )}
                            </label>
                        </div>

                        {parseError && (
                            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive-foreground">
                                {parseError}
                            </div>
                        )}

                        {validationErrorMessage && (
                            <div className="rounded-xl border border-destructive/30 text-destructive bg-destructive/10 p-4 text-sm">
                                <p>{validationErrorMessage}</p>
                                <button
                                    type="button"
                                    className="mt-2 text-sm font-medium text-primary underline"
                                    onClick={() => setShowDetailsDialog(true)}
                                >
                                    View failed row(s)
                                </button>
                            </div>
                        )}
                        {parsedRows.length > 0 && !validationErrorMessage && (
                            <div className="rounded-xl border border-border bg-background p-4 text-sm text-foreground">
                                <p>Excel parsed successfully.</p>
                            </div>
                        )}
                    </div>


                    {parsedRows.length > 0 && (
                        <div className="mt-3 rounded-md border border-yellow-300 bg-yellow-50 p-4 text-sm text-yellow-800 flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 flex-shrink-0 text-yellow-700" />
                            <p>
                                Please ensure the CBU IDs in this file are correct. Uploading will trigger the FTR <strong>Approved</strong> stage for any matching CBU currently in <strong>Production Started</strong>.
                            </p>
                        </div>
                    )}
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={downloadSampleExcel} className="mr-auto">
                            <FileSpreadsheet className="h-4 w-4 mr-2" />
                            Sample Excel Download
                        </Button>
                        <Button variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleUpload} disabled={!selectedFile || parsedRows.length === 0 || hasValidationErrors || isUploading}>
                            {uploadButtonLabel}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
                <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Parsed Excel Rows</DialogTitle>
                        <DialogDescription>
                            Review the parsed rows from the uploaded Excel file and resolve any validation errors before uploading.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="rounded-xl border border-border bg-background p-4">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-border text-left text-sm">
                                <thead className="bg-muted text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Row</th>
                                        <th className="px-4 py-3 font-medium">CBU Code</th>
                                        <th className="px-4 py-3 font-medium">FTR Link</th>
                                        <th className="px-4 py-3 font-medium">Description</th>
                                        <th className="px-4 py-3 font-medium">Validation</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border bg-background">
                                    {errorRows.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-6 text-center text-sm text-muted-foreground">
                                                No validation errors found.
                                            </td>
                                        </tr>
                                    ) : (
                                        errorRows.map((row, index) => (
                                            <tr key={`${row.code}-${index}`} className="bg-destructive/10">
                                                <td className="px-4 py-3 text-sm text-foreground">{row.rowNumber - 1}</td>
                                                <td className="px-4 py-3 text-sm text-foreground">{row.code || "—"}</td>
                                                <td className={"px-4 py-3 text-sm underline decoration-primary/30 " + (row.link ? "text-primary" : "text-destructive")}>{row.link || "—"}</td>
                                                <td className="px-4 py-3 text-sm text-foreground">{row.description || "—"}</td>
                                                <td className="px-4 py-3 text-sm text-foreground">
                                                    <ul className="list-disc pl-5 space-y-1 text-destructive">
                                                        {row.errors.map((error) => (
                                                            <li key={error}>{error}</li>
                                                        ))}
                                                    </ul>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setShowDetailsDialog(false)}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={showResultDialog} onOpenChange={setShowResultDialog}>
                <DialogContent className="max-w-2xl">
                    <div className="flex items-start justify-between">
                        <DialogHeader className="p-0 m-0">
                            <DialogTitle>Upload Result</DialogTitle>
                            <DialogDescription>
                                Summary of status for the uploaded Excel file.
                            </DialogDescription>
                        </DialogHeader>

                        {/* Download button moved next to badges to avoid overlapping close X */}
                    </div>

                    <div className="space-y-4 p-2 max-h-[60vh] overflow-y-auto">
                        {uploadResult ? (
                            <>
                                <div className="flex items-center justify-between gap-4 text-sm">
                                    <div className="flex flex-wrap items-center gap-4">
                                        <span className="inline-flex items-center rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
                                            Imported: {uploadResult.data?.imported_count ?? "-"}
                                        </span>
                                        <span className="inline-flex items-center rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white">
                                            Skipped: {uploadResult.data?.skipped_count ?? "-"}
                                        </span>
                                    </div>
                                    <div className="flex-shrink-0">
                                        <Button
                                            variant="outline"
                                            className="flex items-center gap-2 px-3 py-1"
                                            onClick={downloadResultExcel}
                                            aria-label="Download upload results"
                                            disabled={
                                                !uploadResult ||
                                                (!Array.isArray(uploadResult.data?.duplicate_records) && !Array.isArray(uploadResult.data?.failed_records)) ||
                                                (Array.isArray(uploadResult.data?.duplicate_records) && uploadResult.data.duplicate_records.length === 0 && Array.isArray(uploadResult.data?.failed_records) && uploadResult.data.failed_records.length === 0)
                                            }
                                        >
                                            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                                            <span className="hidden sm:inline">Download</span>
                                        </Button>
                                    </div>
                                </div>

                                {Array.isArray(uploadResult.data?.duplicate_records) && uploadResult.data.duplicate_records.length > 0 && (
                                    <div>
                                        <p className="font-medium">Duplicate Records:</p>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="text-left">
                                                        <th className="px-2 py-1">CBU Code</th>
                                                        <th className="px-2 py-1">FTR Link</th>
                                                        <th className="px-2 py-1">Message</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {uploadResult.data.duplicate_records.map((d: any, idx: number) => (
                                                        <tr key={`${d.cbu_code ?? "unknown"}-${d.ftr_link ?? "unknown"}-${idx}`} className="border-t">
                                                            <td className="px-2 py-2">{d.cbu_code}</td>
                                                            <td className="px-2 py-2">{d.ftr_link}</td>
                                                            <td className="px-2 py-2">{d.message}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}

                                {Array.isArray(uploadResult.data?.failed_records) && uploadResult.data.failed_records.length > 0 && (
                                    <div>
                                        <p className="font-medium">Failed Records:</p>
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full text-sm">
                                                <thead>
                                                    <tr className="text-left">
                                                        <th className="px-2 py-1">CBU Code</th>
                                                        <th className="px-2 py-1">FTR Link</th>
                                                        <th className="px-2 py-1">Message</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {uploadResult.data.failed_records.map((f: any, idx: number) => (
                                                        <tr key={`${f.cbu_code ?? "unknown"}-${f.ftr_link ?? "unknown"}-${idx}`} className="border-t">
                                                            <td className="px-2 py-2">{f.cbu_code}</td>
                                                            <td className="px-2 py-2">{f.ftr_link}</td>
                                                            <td className="px-2 py-2">{f.message}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p className="text-sm">No response data available.</p>
                        )}
                    </div>

                    <DialogFooter className="justify-end gap-2">
                        <Button
                            onClick={() => {
                                setShowResultDialog(false);
                                setUploadResult(null);
                                setSelectedFile(null);
                                setFileName("");
                                setParsedRows([]);
                            }}
                        >
                            Okay
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
