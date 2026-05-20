import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Paperclip } from "lucide-react";
import type { AuditLog } from "@/controllers/useReferenceData";

type AuditLogsTableProps = Readonly<{ data: AuditLog[] }>;
type AuditLogTabProps = Readonly<{ auditLogs: AuditLog[] }>;

function AuditLogsTable({ data }: AuditLogsTableProps) {
    if (!data.length) return <p className="text-muted-foreground text-sm">No audit logs found.</p>;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
    };

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>When</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Code / Name</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Old Status</TableHead>
                    <TableHead>New Status</TableHead>
                    <TableHead>Changed By</TableHead>
                    <TableHead>Attachment</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {data.map((log) => (
                    <TableRow key={log.id}>
                        <TableCell className="text-sm">{formatDate(log.created_at)}</TableCell>
                        <TableCell className="font-medium text-sm">{log.entity}</TableCell>
                        <TableCell className="font-mono text-sm">{log.name}</TableCell>
                        <TableCell className="text-sm">{log.action}</TableCell>
                        <TableCell className="text-sm">
                            {log.old_status === "-" ? "—" : (
                                <Badge variant="secondary">{log.old_status}</Badge>
                            )}
                        </TableCell>
                        <TableCell className="text-sm">
                            {log.new_status === "-" ? "—" : (
                                <Badge variant="default" className="bg-green-600">{log.new_status}</Badge>
                            )}
                        </TableCell>
                        <TableCell className="text-sm">{log.changed_by}</TableCell>
                        <TableCell className="text-sm">
                            {log.attachment_link ? (
                                <a
                                    href={log.attachment_link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 underline truncate max-w-xs inline-block"
                                >
                                    <Paperclip className="h-4 w-4 inline mr-1" />
                                    {log.attachment_link.split("/").pop()?.substring(0, 20) || "view"}
                                </a>
                            ) : "—"}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

export function AuditLogTab({ auditLogs }: AuditLogTabProps) {
    return <AuditLogsTable data={auditLogs} />;
}
