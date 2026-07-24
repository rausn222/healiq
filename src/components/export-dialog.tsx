import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { STATUS_FLOW } from "@/lib/constants";
import { useLocation } from "wouter";

interface ExportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    exportFilters: {
        status: string;
        bg: string;
        assignee: string;
        month: string;
        year: string;
    };
    setExportFilters: (filters: any) => void;
    startYear: number;
    currentYear: number;
    bgData: any;
    assigneeOptions: string[];
    isMyQueuePage?: boolean;
    currentUserName?: string;
    currentUserBG?: string;
    isNetworkPlanner?: boolean;
}

export function ExportDialog({
    open,
    onOpenChange,
    exportFilters,
    setExportFilters,
    startYear,
    currentYear,
    bgData,
    assigneeOptions,
    isMyQueuePage = false,
    currentUserName = "",
    currentUserBG = "",
    isNetworkPlanner = false,
}: Readonly<ExportDialogProps>) {
    const [isExporting, setIsExporting] = useState(false);
    const { toast } = useToast();
    const [, navigate] = useLocation();

    // Set assignee to current user when opening My Queue export dialog
    // Lock BG for Network Planners
    useEffect(() => {
        if (open && isMyQueuePage) {
            if (currentUserName && exportFilters.assignee !== currentUserName) {
                setExportFilters({ ...exportFilters, assignee: currentUserName });
            }

            // Lock BG for Network Planners
            if (isNetworkPlanner && currentUserBG && exportFilters.bg !== currentUserBG) {
                setExportFilters((prevFilters: any) => ({
                    ...prevFilters,
                    bg: currentUserBG
                }));
            }
        }
    }, [open, isMyQueuePage, currentUserName, currentUserBG, isNetworkPlanner]);

    const buildQueryString = (filters: any): string => {
        const params = new URLSearchParams();

        // Add status filter
        if (filters.status !== "all") {
            params.append("status", filters.status);
        }

        // Add business group filter
        if (filters.bg !== "all") {
            params.append("business_group", filters.bg);
        }

        // Add assigned person filter
        if (filters.assignee !== "all") {
            params.append("assigned_person", filters.assignee);
        }

        // Add month filter
        if (filters.month !== "all") {
            params.append("month", filters.month);
        }

        // Add year filter
        if (filters.year !== "all") {
            params.append("year", filters.year);
        }

        return params.toString();
    };

    const handleExport = async () => {
        try {
            setIsExporting(true);
            console.log("Exporting with filters:", exportFilters);

            const queryString = buildQueryString(exportFilters);
            const endpoint = queryString ? `/api/v1/cbu-listings/export-data?${queryString}` : "/api/v1/cbu-listings/export-data";

            // Get the token for authorization
            const token = localStorage.getItem("id_token");

            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: "GET",
                headers: {
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });

            if (!response.ok) {
                if (response.status === 401) {
                    toast({
                        title: "Export failed",
                        description: "Unauthorized. Please login again.",
                        variant: "destructive",
                    });
                    navigate("/");
                    onOpenChange(false);
                    setIsExporting(false);
                    return;
                }
                throw new Error(`Export failed with status ${response.status}`);
            }

            const blob = await response.blob();

            // Create a blob URL and trigger download
            const blobUrl = globalThis.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = blobUrl;

            // Extract filename from response headers or use default
            const contentDisposition = response.headers.get("content-disposition");
            let filename = "export.xlsx";
            if (contentDisposition) {
                const filenameRegex = /filename="(.+?)"/;
                const filenameMatch = filenameRegex.exec(contentDisposition);
                if (filenameMatch) {
                    filename = filenameMatch[1];
                }
            }

            link.setAttribute("download", filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            globalThis.URL.revokeObjectURL(blobUrl);

            toast({
                title: "Export successful",
                description: "Your data has been downloaded.",
                variant: "default",
                className: "bg-emerald-400 text-white border-emerald-500",
            });

            // Reset export filters
            setExportFilters({
                status: "all",
                bg: isNetworkPlanner && isMyQueuePage ? currentUserBG : "all",
                assignee: isMyQueuePage ? currentUserName : "all",
                month: "all",
                year: "all",
            });

            onOpenChange(false);
        } catch (error) {
            console.error("Export failed:", error);
            toast({
                title: "Export failed",
                description: error instanceof Error ? error.message : "Failed to export data. Please try again.",
                variant: "destructive",
            });
            onOpenChange(false);
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md" data-testid="dialog-export">
                <DialogHeader>
                    <DialogTitle>Export Data</DialogTitle>
                    <DialogDescription>
                        Select filter options to apply for the export
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <label htmlFor="status" className="text-sm font-medium">Status</label>
                        <Select value={exportFilters.status} onValueChange={(value) => setExportFilters({ ...exportFilters, status: value })}>
                            <SelectTrigger data-testid="select-export-status">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Statuses</SelectItem>
                                {STATUS_FLOW.map(s => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="bg" className="text-sm font-medium">BG</label>
                        <Select
                            value={exportFilters.bg}
                            onValueChange={(value) => {
                                if (!isNetworkPlanner) {
                                    setExportFilters({ ...exportFilters, bg: value });
                                }
                            }}
                            disabled={isNetworkPlanner && isMyQueuePage}
                        >
                            <SelectTrigger
                                data-testid="select-export-bg"
                                disabled={isNetworkPlanner && isMyQueuePage}
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {isNetworkPlanner && isMyQueuePage ? (
                                    // For Network Planner, only show their own BG
                                    <>
                                        {bgData?.data
                                            ?.filter((bg: any) => bg.name === currentUserBG || bg.short_description === currentUserBG)
                                            .map((s: any) => (
                                                <SelectItem key={s.name} value={s.short_description}>
                                                    {s.name}
                                                </SelectItem>
                                            ))}
                                    </>
                                ) : (
                                    // For Super User or Viewer, show all BGs
                                    <>
                                        <SelectItem value="all">All BGs</SelectItem>
                                        {bgData?.data?.map((s: any) => (
                                            <SelectItem key={s.name} value={s.short_description}>
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                    </>
                                )}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="assignee" className="text-sm font-medium">Assignee</label>
                        <Select value={isMyQueuePage ? currentUserName : exportFilters.assignee} onValueChange={(value) => !isMyQueuePage && setExportFilters({ ...exportFilters, assignee: value })} disabled={isMyQueuePage}>
                            <SelectTrigger data-testid="select-export-assignee" disabled={isMyQueuePage}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Assignees</SelectItem>
                                {assigneeOptions.map((s: string) => (
                                    <SelectItem key={s} value={s}>
                                        {s}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="month" className="text-sm font-medium">Month</label>
                        <Select value={exportFilters.month} onValueChange={(value) => setExportFilters({ ...exportFilters, month: value })}>
                            <SelectTrigger data-testid="select-export-month">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Months</SelectItem>
                                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                                    <SelectItem key={month} value={month.toString()}>{new Date(0, month - 1).toLocaleString('default', { month: 'long' })}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label htmlFor="year" className="text-sm font-medium">Year</label>
                        <Select value={exportFilters.year} onValueChange={(value) => setExportFilters({ ...exportFilters, year: value })}>
                            <SelectTrigger data-testid="select-export-year">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Years</SelectItem>
                                {Array.from({ length: currentYear - startYear + 1 }, (_, i) => startYear + i).map(year => (
                                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <DialogFooter className="gap-2">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        data-testid="button-cancel-export"
                        disabled={isExporting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleExport}
                        data-testid="button-submit-export"
                        disabled={isExporting}
                    >
                        {isExporting ? "Exporting..." : "Export"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
