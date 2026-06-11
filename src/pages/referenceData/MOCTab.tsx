import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { mocData, mocHeaders } from "@/constants/moc-tab";

function MOCTableRow({ moc }: Readonly<{ moc: typeof mocData[0] }>) {
    return (
        <TableRow key={moc.mocNo}>
            <TableCell className="font-medium">MOC {moc.mocNo}</TableCell>
            <TableCell>{moc.mocStart}</TableCell>
            <TableCell>{moc.mocEnd}</TableCell>
        </TableRow>
    );
}

export function MOCTab() {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    {mocHeaders?.map((header, index) => <TableHead key={`${index}-${header}`}>{header}</TableHead>)}
                </TableRow>
            </TableHeader>
            <TableBody>
                {mocData.map((moc) => (
                    <MOCTableRow key={moc.mocNo} moc={moc} />
                ))}
            </TableBody>
        </Table>
    );
}
