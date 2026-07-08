import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { read, utils } from "xlsx";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiUploadRequest } from "@/lib/queryClient";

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
    const [isUploading, setIsUploading] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);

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
            const parsed = rows.slice(1).map((row, rowIndex) => {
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
            setParsedRows(parsed);
            setParseError(null);
        } catch (error) {
            console.error("Failed to parse Excel file", error);
            setParsedRows([]);
            setParseError("Unable to parse Excel file. Please upload a valid .xlsx or .xls file.");
        }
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
    let uploadButtonLabel = "Upload Links";
    if (isUploading) {
        uploadButtonLabel = "Uploading...";
    } else if (parsedRows.length > 0) {
        uploadButtonLabel = `Upload ${parsedRows.length} links`;
    }

    const handleUpload = async () => {
        if (!selectedFile || parsedRows.length === 0 || hasValidationErrors || isUploading) {
            return;
        }

        setIsUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", selectedFile);
            // include current user info from auth/me so backend can record who uploaded
            formData.append("full_name", authData?.data?.full_name || "");
            formData.append("email", authData?.data?.email || "");

            const result = await apiUploadRequest<any>(
                "/api/v1/ftr-approvals/import",
                formData,
                "POST"
            );

            toast({
                title: "Upload successful",
                description: result?.message || "FTR Excel uploaded successfully.",
                className: "bg-emerald-400 text-white border-emerald-500",
            });
            onOpenChange(false);
        } catch (error: any) {
            const message = error?.message || String(error) || "An unexpected error occurred while uploading the Excel file.";
            toast({
                title: "Upload failed",
                description: message,
                variant: "destructive",
            });
            console.error(error);
        } finally {
            setIsUploading(false);
        }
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
        </>
    );
}
