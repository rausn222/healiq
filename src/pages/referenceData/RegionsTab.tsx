import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { regionData, regionHeaders } from "@/constants/region-tab";


function MOCTableRow({ region }: Readonly<{ region: typeof regionData[0] }>) {
    return (
        <TableRow key={region.region}>
            <TableCell className="font-medium">{region.region}</TableCell>
            <TableCell className="font-medium">{region.regionCode}</TableCell>
            <TableCell className="font-medium">{region.cluster}</TableCell>
        </TableRow>
    );
}


export const RegionsTab = () => {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    {regionHeaders?.map((header, index) => <TableHead key={`${index}-${header}`}>{header}</TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
                {regionData.map((region) => (
                    <MOCTableRow key={region.region} region={region} />
                ))}
            </TableBody>
        </Table>
    )
}
