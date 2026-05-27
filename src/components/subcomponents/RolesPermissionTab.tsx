/* ── Roles & Permissions tab ───────────────────────────────────── */

import { Check, Minus, ShieldCheck } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { PERMISSION_MATRIX, ROLE_CONFIG, ROLES } from "@shared/types/user";
import { cn } from "@/lib/utils";
import { PermIcon } from "@/helpers/user-management/user-management-helper";
import { rolePermission } from "@/lib/constants";

export default function RolesPermissionsTab() {
  return (
    <div className="space-y-5">
      {/* Permissions matrix */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b bg-muted/30">
          <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Permissions Matrix</h3>
          <span className="ml-auto text-xs text-muted-foreground flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-emerald-100">
                <Check className="h-3 w-3 text-emerald-700" />
              </span>
              <span>{rolePermission?.fullPermission}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-amber-100">
                <Minus className="h-3 w-3 text-amber-700" />
              </span>
              <span>{rolePermission?.partialPermission}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-slate-100">
                <span className="text-[10px] font-bold text-slate-500 leading-none">✕</span>
              </span>
              <span>{rolePermission?.none}</span>
            </span>
          </span>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/20">
                <TableHead className="min-w-[200px]">Permission</TableHead>
                {ROLES.map((r) => (
                  <TableHead key={r} className="text-center min-w-[130px]">
                    <span className={cn("text-xs font-semibold", ROLE_CONFIG[r].color)}>{r}</span>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {PERMISSION_MATRIX.map((row) => (
                <TableRow key={row.action}>
                  <TableCell className="text-sm">{row.action}</TableCell>
                  {ROLES.map((r) => (
                    <TableCell key={r} className="text-center py-2">
                      <PermIcon level={row[r]} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}