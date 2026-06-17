import {useMemo} from "react";
import { Skeleton  } from "@mui/material";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Card, CardContent } from "@/components/ui/card";
import {ClustersCell, ChannelsCell, ChangeCell} from "@/components/Tooltips";
import {NwStatusBadge} from "@/components/Badges";
import Pagination from "@/components/ui/pagination";
import {toChangedField, formatMoneyINR, formatLastUpdate, formatPriceValid} from "@/utils/paidbible_utils";
import {IRelaunch} from "@/../shared/types/network-updates";
import clsx from "clsx";

interface RelaunchTableProps {
    tableData?: IRelaunch[];
    isLoading?: boolean;
    page: number;
    setPage: (page: number) => void;
    pageSize: number;
    total: number;
}


const getPriceValidClass = (priceValid: string): string => {
    if (priceValid === "-") return "text-muted-foreground";
    if (priceValid.includes("9999")) return "text-emerald-600";
    return "text-slate-700";
};



const RelaunchTableBody = ({ tableData, isLoading, columns }: { tableData?: any[]; isLoading?: boolean, columns: string[] }) => {

    const rows = useMemo(() => {
        const sorted = [...(tableData ?? [])].sort((a, b) =>new Date(b.last_update).getTime() - new Date(a.last_update).getTime());

        return sorted.map((g) => {
            const grammage = toChangedField(
                g.grammage_old === null ? null : `${g.grammage_old}g`,
                g.grammage_new === null ? null : `${g.grammage_new}g`
            );

            const mrp = toChangedField(null, g.mrp === null ? null : formatMoneyINR(g.mrp));
            const caseCfg = toChangedField(g.old_case_cfg, g.new_case_cfg);
            const ean = toChangedField(g.old_ean, g.new_ean);

            const artwork = g.artwork && g.artwork.trim().length > 0 ? { changed: true, to: g.artwork } : { changed: false };

            return {
                lastUpdate: formatLastUpdate(g.last_update),
                bgCategory: g.bg_category,
                brand: g.brand,
                basepack: g.basepack,
                oldCbu: g.old_cbu ?? "—",
                newCbu: g.new_cbu,
                grammage,
                mrp,
                caseCfg,
                ean,
                artwork,
                clusters: g.clusters ?? [],
                channels: g.channels ?? [],
                networkStatus: g.network_status,
                priceValid: formatPriceValid(g.price_valid),
            };
        });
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
            <TableCell colSpan={columns.length} className="text-center text-muted-foreground py-5">No data found</TableCell>
        </TableRow>
    ) : rows.map((r, i) => (
        <TableRow
            key={`${r.newCbu}-${i}`}
            data-testid={`relaunch-row-${i}`}
            className="border-b transition-colors hover:bg-muted/50"
        >
            <TableCell className="text-xs font-medium">{r.lastUpdate}</TableCell>
            <TableCell className="text-xs text-muted-foreground">{r.bgCategory}</TableCell>
            <TableCell className="text-xs font-medium">{r.brand}</TableCell>
            <TableCell className="text-xs font-mono">{r.basepack}</TableCell>
            <TableCell className="text-xs font-mono text-muted-foreground">{r.oldCbu}</TableCell>
            <TableCell className="text-xs font-mono text-blue-600 font-medium">{r.newCbu}</TableCell>
            <TableCell><ChangeCell field={r.grammage} delta={true} /></TableCell>
            <TableCell><ChangeCell field={r.mrp} delta={true} /></TableCell>
            <TableCell><ChangeCell field={r.caseCfg} /></TableCell>
            <TableCell><ChangeCell field={r.ean} mono={true} /></TableCell>
            <TableCell><ChangeCell field={r.artwork} /></TableCell>
            <TableCell className="max-w-40"><ClustersCell clusters={r.clusters} /></TableCell>
            <TableCell><ChannelsCell channels={r.channels} /></TableCell>
            <TableCell><NwStatusBadge status={r.networkStatus} /></TableCell>

            <TableCell
                className={clsx("text-xs font-medium", getPriceValidClass(r.priceValid))}
            >
                {r.priceValid}
            </TableCell>
        </TableRow>
    ))
}




const RelaunchTable = ({ tableData, isLoading, page, setPage, pageSize, total }: RelaunchTableProps) => {
    const columns: string[] = [
        "Last Update", "BG / Category", "Brand", "Basepack", "Old CBU",
        "New CBU", "Grammage", "MRP", "Case Cfg", "EAN", "Artwork", 
        "Geography (Clusters)", "Channels", "Network Status", "Price Valid Till"
    ];
    return (
        <Card>
            <CardContent className="p-0">
                <TooltipProvider delayDuration={120}>
                    <div className="rounded-md overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b bg-muted/50">
                                    {columns.map((h) => <TableHead key={h} className="text-xs">{h}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <RelaunchTableBody tableData={tableData} isLoading={isLoading} columns={columns} />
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

export default RelaunchTable;