import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton  } from "@mui/material";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import {decodeHtml, formatGrammage, formatMoneyINR, formatPriceValid, formatLastUpdate} from "@/utils/paidbible_utils";
import {ClustersCell, ChannelsCell, TitleCell} from "@/components/Tooltips";
import {NwStatusBadge} from "@/components/Badges";
import Pagination from "@/components/ui/pagination";
import {FileText} from "lucide-react";
import {INewLaunches} from "@/../shared/types/network-updates";
import clsx from "clsx";

interface NewLaunchTableProps {
    tableData?: INewLaunches[];
    isLoading?: boolean;
    page: number;
    setPage: (page: number) => void;
    pageSize: number;
    total: number;
    viewFTRHandler: (row: INewLaunches) => void;
}



const NewLaunchTableBody = ({ tableData, isLoading, columns, viewFTRHandler }: { tableData?: INewLaunches[]; isLoading?: boolean, columns: string[]; viewFTRHandler: (row: INewLaunches) => void }) => {
    const rows = useMemo(() => {
        return [...(tableData ?? [])].sort((a, b) => new Date(b.last_update).getTime() - new Date(a.last_update).getTime());
    }, [tableData]);

    if (isLoading) {
        return (
            <TableRow className="border-b transition-colors hover:bg-muted/50">
                {columns.map((el)=>(
                    <TableCell key={`ltCell${el}`}>
                        <Skeleton variant="text" animation="wave"/>
                    </TableCell>
                ))}
            </TableRow>
        )
    }

    return rows?.length === 0 ? (
        <TableRow>
            <TableCell colSpan={columns.length} className="text-center text-muted-foreground py-5">No basepacks found — try adjusting your filters</TableCell>
        </TableRow>
    ) : rows.map((r, i) => {
            const desc = decodeHtml(r.description ?? "");
            const grammage = formatGrammage(r.grammage, desc);
            const mrp = formatMoneyINR(r.mrp);
            const bg = decodeHtml(r.bg_category ?? "");
            const priceValid = formatPriceValid(r.price_valid);
            
            let priceTextClass = "text-slate-700";

            if (priceValid === "-") {
                priceTextClass = "text-muted-foreground";
            } else if (priceValid.includes("9999")) {
                priceTextClass = "text-emerald-600";
            }


            return(
                <TableRow
                    key={`${r.material_code}-${i}`}
                    data-testid={`newlaunch-row-${i}`}
                    className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted"
                >
                    <TableCell className="p-4 align-middle text-xs font-medium">{formatLastUpdate(r.last_update)}</TableCell>
                    <TableCell className="p-2 align-middle text-xs text-muted-foreground">{bg}</TableCell>
                    <TableCell className="p-4 align-middle text-xs font-medium">{r.brand}</TableCell>
                    <TableCell className="p-4 align-middle text-xs font-mono">{r.basepack}</TableCell>
                    <TableCell className="p-4 align-middle text-xs font-mono text-blue-600 font-medium">{r.material_code}</TableCell>
                    <TableCell className="py-3 px-2">
                        <TitleCell title={desc} />
                    </TableCell>
                    <TableCell className="p-4 align-middle text-xs">
                        {grammage ?? <span className="text-xs text-muted-foreground/60">—</span>}
                    </TableCell>
                    
                    <TableCell className="p-4 align-middle text-xs font-medium">
                        {mrp ?? <span className="text-xs text-muted-foreground/60">—</span>}
                    </TableCell>
                    <TableCell className="p-4 align-middle text-xs">
                        {r.case_cfg ?? <span className="text-xs text-muted-foreground/60">—</span>}
                    </TableCell>
                    <TableCell className="p-4 align-middle text-xs font-mono text-muted-foreground">
                        {r.ean ?? <span className="text-xs text-muted-foreground/60">—</span>}
                    </TableCell>
                    <TableCell className="p-2 align-middle">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs gap-1 text-blue-600 hover:bg-transparent"
                            onClick={()=>viewFTRHandler(r)}
                        >
                            <FileText className="h-3 w-3" />
                            View FTR
                        </Button>
                    </TableCell>
                    <TableCell className="p-2 align-middle max-w-40">
                        <ClustersCell clusters={r.clusters ?? []} />
                    </TableCell>
                    <TableCell className="p-2 align-middle">
                        <ChannelsCell channels={r.channels ?? []} />
                    </TableCell>
                    <TableCell className="p-2 align-middle">
                        <NwStatusBadge status={r.network_status} />
                    </TableCell>
                    <TableCell
                        className={clsx("p-2 align-middle text-xs font-medium", priceTextClass)}
                    >
                        {priceValid}
                    </TableCell>
                </TableRow>
            )
    });
}



const NewLaunchTable = ({ tableData, isLoading, page, setPage, pageSize, total, viewFTRHandler }: NewLaunchTableProps) => {
    const columns: string[] = [
        "Last Update", "BG / Category", "Brand", "Basepack", "Material Code", 
        "Description", "Grammage", "MRP", "Case Config", "EAN", "Artwork / FTR", 
        "Geography (Clusters)", "Channels", "Network Status", "Price Valid Till",
    ];
    return (
        <Card>
            <CardContent className="p-0">
                <TooltipProvider delayDuration={120}>
                    <div className="rounded-md overflow-hidden w-full">
                        <Table className="w-full caption-bottom text-sm">
                            <TableHeader className="[&_tr]:border-b">
                                <TableRow className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted bg-muted/50">
                                    {columns.map((h) => (
                                        <TableHead
                                            key={h}
                                            className="h-12 px-4 text-left align-middle font-medium text-muted-foreground text-xs"
                                        >
                                            {h}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>
                            <TableBody className="[&_tr:last-child]:border-0">
                                <NewLaunchTableBody tableData={tableData} isLoading={isLoading} columns={columns} viewFTRHandler={(row:INewLaunches)=>viewFTRHandler}/>
                            </TableBody>
                        </Table>
                    </div>
                </TooltipProvider>
                {tableData && tableData?.length > 0 && (
                    <Pagination 
                        page={page}
                        pageSize={pageSize}
                        totalPages={Math.ceil(total / pageSize)}
                        totalRecords={total}
                        handlePageChange={(page)=>setPage(page)}
                    />
                )}
            </CardContent>
        </Card>
    )
}

export default NewLaunchTable;
