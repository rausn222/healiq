import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { STATUS_FLOW } from "@shared/schema";
import { useLocation } from "wouter";


interface DataExporterDialogProps{
    open: boolean;
    onOpenChange: (open: boolean) => void;
}


export const DataExporterDialog = ({open, onOpenChange}: Readonly<DataExporterDialogProps>) => {
    const [isExporting, setIsExporting] = useState(false);
    const { toast } = useToast();
    const [, navigate] = useLocation();


        const handleExport = async () => {
        try {
            setIsExporting(true);
            const endpoint = "/api/v1/paid-bible/basepacks/export";

            // Get the token for authorization
            const token = localStorage.getItem("id_token");

            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: {
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
                body: JSON.stringify({
                    "basepack_codes": [],
                    "basepack_columns": [
                        "basepack_name",
                        "basepack_code",
                        "sales_category",
                        "brand",
                        "business_group",
                        "cluster",
                        "channels",
                        "basepack_status",
                        "network_planner",
                        "pb_owner",
                        "mstn_clearance"
                    ],
                    "include_cbu_data": false,
                    "cbu_columns": [
                        "basepack_name",
                        "basepack_code",
                        "sales_category",
                        "brand",
                        "business_group",
                        "cluster",
                        "channels",
                        "basepack_status",
                        "network_planner",
                        "pb_owner",
                        "mstn_clearance",
                        "cbu_code",
                        "description",
                        "nw_status",
                        "mat_status",
                        "type_of_network",
                        "mstn_percentage",
                        "nw_change_date",
                        "mstn_clear",
                        "predecessor_doh",
                        "price_active",
                        "price_end",
                        "mrp",
                        "ean",
                        "grammage",
                        "slob_risk"
                    ]
                })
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

    return(
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md" data-testid="dialog-export">
                <DialogHeader>
                    <DialogTitle>Export Data</DialogTitle>
                    {/* <DialogDescription>
                        Select filter options to apply for the export
                    </DialogDescription> */}
                </DialogHeader>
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
    )
}
