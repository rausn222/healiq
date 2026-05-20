import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

const mocData = [
    { mocNo: 1, mocStart: "21-Dec", mocEnd: "20-Jan" },
    { mocNo: 2, mocStart: "21-Jan", mocEnd: "20-Feb" },
    { mocNo: 3, mocStart: "21-Feb", mocEnd: "20-Mar" },
    { mocNo: 4, mocStart: "21-Mar", mocEnd: "20-Apr" },
    { mocNo: 5, mocStart: "21-Apr", mocEnd: "20-May" },
    { mocNo: 6, mocStart: "21-May", mocEnd: "20-Jun" },
    { mocNo: 7, mocStart: "21-Jun", mocEnd: "20-Jul" },
    { mocNo: 8, mocStart: "21-Jul", mocEnd: "20-Aug" },
    { mocNo: 9, mocStart: "21-Aug", mocEnd: "20-Sep" },
    { mocNo: 10, mocStart: "21-Sep", mocEnd: "20-Oct" },
    { mocNo: 11, mocStart: "21-Oct", mocEnd: "20-Nov" },
    { mocNo: 12, mocStart: "21-Nov", mocEnd: "20-Dec" },
];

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
                    <TableHead>MOC No.</TableHead>
                    <TableHead>MOC Start</TableHead>
                    <TableHead>MOC End</TableHead>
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
