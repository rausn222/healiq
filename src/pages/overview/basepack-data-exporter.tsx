import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Download, FileText, LoaderCircle } from "lucide-react";
import { IBasepackGridRow, TBasepackRowId } from "@/../shared/types/overview";
import { basepackExportOptions, basepackColumns, cbuColumns } from "@/constants/overview";
import { useToast } from "@/hooks/use-toast";
import { API_BASE } from "@/lib/queryClient";
import { useLocation } from "wouter";
import clsx from "clsx";

interface DataExporterDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    basepacks: IBasepackGridRow[];
    allBasepack: IBasepackGridRow[];
}


interface ExportRequestBody {
  basepack_codes: TBasepackRowId[];
  basepack_columns: string[];
  include_cbu_data: boolean;
  cbu_columns: string[];
}


const BasepackDataExporter = ({
    open,
    onOpenChange,
    basepacks,
    allBasepack
}: Readonly<DataExporterDialogProps>) => {
    const { toast } = useToast();
    const [, navigate] = useLocation();
    const [isExporting, setIsExporting] = useState(false);
    const [exportOption, setExportOption] = useState("all");
    const [selectedRows, setSelectedRows] = useState<TBasepackRowId[]>([]);
    const [selectedBasepackColumns, setSelectedBasepackColumns] = useState(() =>
        basepackColumns.map((bpc) => bpc.key)
    );
    const [isIncludeCbu, setIsIncludeCbu] = useState(true);
    const [selectedCbuColumns, setSelectedCbuColumns] = useState(() =>
        cbuColumns.map((cc) => cc.key)
    );

    const allRowIds = useMemo(
        () => (allBasepack ?? []).map((bp) => bp.basepack_code),
        [allBasepack]
    );

    const visibleRowCount = useMemo(()=> basepacks.length, [basepacks]);
    const allBasepackCount = useMemo(()=> allBasepack.length, [allBasepack]);
    const allSelected = allBasepackCount > 0 && selectedRows.length === allBasepackCount;

    const isDisabledDownload = useMemo(()=>{
        if(exportOption === "chooseSpecific" && selectedRows.length && selectedBasepackColumns.length && !isExporting) return false;
        if (exportOption !== "chooseSpecific" && allBasepackCount && selectedBasepackColumns.length && !isExporting) return false;
        return true;
    },[exportOption, selectedRows, selectedBasepackColumns, allBasepackCount, isExporting])



    const handleRowSelect = (value: TBasepackRowId, checked: boolean) => {
        setSelectedRows((prev) => {
            if (!checked) {
                return prev.filter((i) => i !== value);
            }
            return prev.includes(value) ? prev : [...prev, value];
        });
    };

    const handleBasepackColumnsSelect = (value: string, checked: boolean) => {
        setSelectedBasepackColumns((prev) => {
            if (!checked) {
                return prev.filter((i) => i !== value);
            }
            return prev.includes(value) ? prev : [...prev, value];
        });
    };

    const handleCbuColumnsSelect = (value: string, checked: boolean) => {
        setSelectedCbuColumns((prev) => {
            if (!checked) {
                return prev.filter((i) => i !== value);
            }
            return prev.includes(value) ? prev : [...prev, value];
        });
    };

    const handleBasepackColumnBluckSelector = (key: "All" | "None") => {
        if (key === "All") {
            setSelectedBasepackColumns(basepackColumns.map((bpc) => bpc.key));
        } else {
            setSelectedBasepackColumns([]);
        }
    };

    const handleCbuColumnSelector = (key: "All" | "None") => {
        if (key === "All") {
            setSelectedCbuColumns(cbuColumns.map((cc) => cc.key));
        } else {
            setSelectedCbuColumns([]);
        }
    };

    const requestBody = useMemo(() => {
        let basepackCode: string[] = [];
        
        if(exportOption === "all"){
            (basepacks ?? []).forEach((basepack)=>{
                basepackCode.push(basepack.basepack_code)
            })
        }

        if(exportOption === "allBasepacks"){
            (allBasepack ?? []).forEach((basepack)=>{
                basepackCode.push(basepack.basepack_code)
            })
        }

        if(exportOption === "chooseSpecific"){
            (selectedRows ?? []).forEach((bpCode)=>{
                basepackCode.push(bpCode);
            })
        }

        return {
            basepack_codes: [...basepackCode],
            basepack_columns: [...selectedBasepackColumns],
            include_cbu_data: isIncludeCbu,
            cbu_columns: [...selectedCbuColumns],
        }
    },[
        exportOption, 
        basepacks, allBasepack, selectedRows, 
        selectedBasepackColumns, 
        isIncludeCbu, selectedCbuColumns
    ]);

    
    useEffect(() => {
        setSelectedRows([]);
        setSelectedRows([]);
    }, [exportOption]);

    useEffect(()=>{
        if(isIncludeCbu){
            setSelectedCbuColumns(cbuColumns.map((cc) => cc.key));
        }else{
            setSelectedCbuColumns([])
        }
    }, [isIncludeCbu])


    const handleExport = async (requestBody: ExportRequestBody) => {
        try{
            setIsExporting(true);
            const endpoint = "/api/v1/paid-bible/basepacks/export";
            // Get the token for authorization
            const token = localStorage.getItem("id_token");
            const response = await fetch(
                `${API_BASE}${endpoint}`,{
                    method: "POST",
                    headers: {
                        ...(token && { Authorization: `Bearer ${token}` }),
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(requestBody)
                }
            )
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
            setIsExporting(false);
        }catch(error){
            toast({
                title: "Export failed",
                description: error instanceof Error ? error.message : "Failed to export data. Please try again.",
                variant: "destructive",
            });
            setIsExporting(false);
        }finally{
            setIsExporting(false);
            onOpenChange(false)
        }
    }


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent 
                className="fixed left-[50%] top-[50%] z-50 w-full translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-w-2xl flex flex-col max-h-[90vh] overflow-hidden"
                data-testid="basepack-exporter"
            >
                <DialogHeader className="flex flex-col space-y-1.5 text-center sm:text-left shrink-0">
                    <DialogTitle className="text-lg font-semibold leading-none tracking-tight flex items-center gap-2">
                        <Download className="h-4 w-4" />
                        Export Paid Bible Data
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        Select which basepacks, basepack attributes, and CBU attributes to include.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 min-h-0 space-y-5 pr-1 overflow-hidden">
                    <div>
                        <p className="text-sm font-semibold mb-2">1. Select rows to export</p>

                        <RadioGroup
                            className="flex flex-wrap gap-4 mb-3"
                            value={exportOption}
                            onValueChange={setExportOption}
                        >
                            {basepackExportOptions.map((basepackExportOption) => (
                                <div
                                    className="flex items-center gap-2"
                                    key={basepackExportOption.key}
                                >
                                    <RadioGroupItem
                                        className="aspect-square h-4 w-4 rounded-full border border-primary text-primary ring-offset-background focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={basepackExportOption.key}
                                        id={basepackExportOption.key}
                                    />
                                    <Label
                                        htmlFor={basepackExportOption.key}
                                        className="peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-sm cursor-pointer font-normal"
                                    >
                                        {basepackExportOption.title}
                                        {basepackExportOption.key === "all" && (
                                            <span className="text-muted-foreground ml-1">
                                                ({visibleRowCount})
                                            </span>
                                        )}
                                        {basepackExportOption.key === "allBasepacks" && (
                                            <span className="text-muted-foreground ml-1">
                                                ({allBasepackCount})
                                            </span>
                                        )}
                                    </Label>
                                </div>
                            ))}
                        </RadioGroup>
                    </div>

                    {exportOption === "chooseSpecific" && (
                        <div className="rounded-md border max-h-40 overflow-y-auto relative">
                            <div className="sticky top-0 z-10 flex items-center gap-2 px-3 py-2 border-b bg-background">
                                <Checkbox
                                    className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                    id="selectAll"
                                    checked={allSelected}
                                    onCheckedChange={(check) => {
                                        check === true ? setSelectedRows(allRowIds) : setSelectedRows([]);
                                    }}
                                />
                                <Label
                                    htmlFor="selectAll"
                                    className="text-xs font-medium text-muted-foreground"
                                >
                                    {selectedRows.length ? `${selectedRows.length} selected` : "Select all"}
                                </Label>
                            </div>

                            {(allBasepack ?? []).map((bp) => (
                                <div
                                    key={bp.id}
                                    className="flex items-center gap-2.5 px-3 py-2 hover:bg-muted/40 cursor-pointer border-b last:border-0 select-none"
                                >
                                    <Checkbox
                                        className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                        id={bp.basepack_code}
                                        checked={selectedRows.includes(bp.basepack_code)}
                                        onCheckedChange={(check) =>
                                            handleRowSelect(bp.basepack_code, check === true)
                                        }
                                    />
                                    <Label
                                        htmlFor={bp.basepack_code}
                                        className="text-sm font-medium truncate flex-1"
                                    >
                                        {bp.basepack_description}
                                    </Label>
                                    <span className="text-xs text-muted-foreground font-mono shrink-0">
                                        {bp.basepack_code}
                                    </span>
                                    <span className="text-xs text-muted-foreground shrink-0">
                                        {`${bp.cbus}CBU${bp.cbus > 1 ? "s" : ""}`}
                                    </span>
                                    
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="shrink-0 bg-border h-[1px] w-full" />

                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold">2. Basepack attributes</p>
                            <div className="flex gap-2 text-xs">
                                <button
                                    type="button"
                                    className="text-[#1f36c7] hover:underline"
                                    onClick={() => handleBasepackColumnBluckSelector("All")}
                                >
                                    All
                                </button>
                                <span className="text-muted-foreground">/</span>
                                <button
                                    type="button"
                                    className="text-muted-foreground hover:text-foreground hover:underline"
                                    onClick={() => handleBasepackColumnBluckSelector("None")}
                                >
                                    None
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-x-2 gap-y-0.5">
                            {basepackColumns.map((bpc) => (
                                <div
                                    className="flex items-center gap-2 rounded px-2 py-1.5 cursor-pointer hover:bg-muted/50 select-none"
                                    key={bpc.key}
                                >
                                    <Checkbox
                                        className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                        id={bpc.key}
                                        checked={selectedBasepackColumns.includes(bpc.key)}
                                        onCheckedChange={(check) =>
                                            handleBasepackColumnsSelect(bpc.key, check === true)
                                        }
                                    />
                                    <Label htmlFor={bpc.key} className="text-xs">
                                        {bpc.title}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="shrink-0 bg-border h-[1px] w-full" />

                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <p className="text-sm font-semibold">3. CBU (material) detail</p>
                            <Switch
                                className={clsx(
                                    "!h-5 !w-9 !border-0 rounded-full",
                                    "data-[state=checked]:!bg-[#1f36c7]",
                                    "data-[state=unchecked]:!bg-[#cfd4dc]",
                                    "[&>span]:!h-4 [&>span]:!w-4 [&>span]:!bg-white [&>span]:!shadow-sm",
                                    "[&>span[data-state=unchecked]]:!translate-x-[2px]",
                                    "[&>span[data-state=checked]]:!translate-x-4"
                                )}
                                checked={isIncludeCbu}
                                onCheckedChange={setIsIncludeCbu}
                            />
                            <span className="text-xs text-muted-foreground">
                                {isIncludeCbu
                                    ? "Included — one row per CBU"
                                    : "Excluded — one row per basepack"}
                            </span>
                        </div>

                        {isIncludeCbu && (
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-muted-foreground">
                                    Choose CBU attributes
                                </span>
                                <div className="flex gap-2 text-xs">
                                    <button
                                        type="button"
                                        className="text-[#1f36c7] hover:underline"
                                        onClick={() => handleCbuColumnSelector("All")}
                                    >
                                        All
                                    </button>
                                    <span className="text-muted-foreground">/</span>
                                    <button
                                        type="button"
                                        className="text-muted-foreground hover:text-foreground hover:underline"
                                        onClick={() => handleCbuColumnSelector("None")}
                                    >
                                        None
                                    </button>
                                </div>
                            </div>
                        )}

                        {isIncludeCbu && (
                            <div className="grid grid-cols-3 gap-x-2 gap-y-0.5 max-h-25 overflow-y-auto">
                                {cbuColumns.map((cc) => (
                                    <div
                                        className="flex items-center gap-2 rounded px-2 py-1.5 cursor-pointer hover:bg-muted/50 select-none"
                                        key={cc.key}
                                    >
                                        <Checkbox
                                            className="peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                                            id={cc.key}
                                            checked={selectedCbuColumns.includes(cc.key)}
                                            onCheckedChange={(check) =>
                                                handleCbuColumnsSelect(cc.key, check === true)
                                            }
                                        />
                                        <Label htmlFor={cc.key} className="text-xs">
                                            {cc.title}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 border-t pt-4 mt-2 shrink-0">
                    <div className="flex items-center gap-2 mr-auto text-xs text-muted-foreground">
                        <FileText className="h-3.5 w-3.5" />
                        <span>
                            {exportOption === "chooseSpecific" ? selectedRows.length : allBasepackCount} rows .{" "}
                            {selectedBasepackColumns.length + selectedCbuColumns.length} columns
                        </span>
                    </div>

                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border [border-color:var(--button-outline)] shadow-xs active:shadow-none min-h-8 rounded-md px-3 text-xs"
                        data-testid="button-cancel-export"
                        disabled={isExporting}
                    >
                        Cancel
                    </Button>

                    <Button
                        data-testid="button-submit-export"
                        className="inline-flex items-center justify-center whitespace-nowrap font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 hover-elevate active-elevate-2 border border-primary-border min-h-8 rounded-md px-3 text-xs gap-1.5 bg-[#1f36c7] hover:bg-[#1f36c7]/90 text-white"
                        disabled={isDisabledDownload}
                        onClick={()=>handleExport(requestBody)}
                    >
                        {isExporting? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                        {isExporting? "Downloading CSV" : "Download CSV"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default BasepackDataExporter;
