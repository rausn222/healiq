/* ── Department definitions ────────────────────────────────────── */

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { applicationRole } from "@/lib/constants";
import { BusinessGroup, PortalUser } from "@/lib/users-data";
import { cn } from "@/lib/utils";
import { DEPARTMENTS, Permission, Role, ROLE_CONFIG, UserFormState } from "@shared/types/user";
import { Check, CheckCircle2, Crown, LucideShieldCheck, Minus, Pencil, ShieldMinus, XCircle } from "lucide-react";

export function deptAllowed(dept: string, role: string): boolean {
  if (!role) return true;
  const cfg = DEPARTMENTS.find((d) => d.label === dept);
  if (!cfg) return false;
  return cfg.allowedRoles === "all" || cfg.allowedRoles.includes(role);
}

export function availableDepts(role: string): string[] {
  if (!role) return DEPARTMENTS.map((d) => d.label);
  return DEPARTMENTS.filter(
    (d) => d.allowedRoles === "all" || d.allowedRoles.includes(role)
  ).map((d) => d.label);
}

/* ── Helper components ─────────────────────────────────────────── */

export function RoleBadge({ role }: Readonly<{ role: Role }>) {
  const cfg = ROLE_CONFIG[role];
  if (!cfg) {
    return (
      <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", "bg-slate-100", "text-slate-600")}>
        {role}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", cfg.bg, cfg.color)}>
      {role}
    </span>
  );
}

export function BgLeadBadge({ bgList }: Readonly<{ bgList?: string }>) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
      <Crown className="h-3 w-3" />
      {"BG Lead"}
    </span>
  );
}


export function AvatarInitials({ name, isActive }: Readonly<{ name: string; isActive: boolean }>) {
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className={cn(
      "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0",
      isActive
        ? "bg-gradient-to-br from-[#1f36c7] to-[#00b0d7]"
        : "bg-slate-300"
    )}>
      {initials}
    </div>
  );
}

export function PermIcon({ level }: Readonly<{ level: Permission }>) {
  if (level === "full")
    return (
      <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-emerald-100 mx-auto">
        <Check className="h-3.5 w-3.5 text-emerald-700" />
      </span>
    );
  if (level === "partial")
    return (
      <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-amber-100 mx-auto">
        <Minus className="h-3.5 w-3.5 text-amber-700" />
      </span>
    );
  return (
    <span className="inline-flex items-center justify-center h-6 w-6 rounded-full bg-slate-100 mx-auto">
      <span className="text-xs font-bold text-slate-500 leading-none">✕</span>
    </span>
  );
}

export function StatCard({ label, value, color, testId }: Readonly<{ label: string; value: number; color: string; testId: string }>) {
  return (
    <div className="rounded-lg border bg-card p-4 flex items-center gap-3" data-testid={testId}>
      <div className={cn("w-2 self-stretch rounded-full bg-gradient-to-b", color)} />
      <div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

/* ── Add / Edit User Dialog ────────────────────────────────────── */

/* Helper: Get BG leads removed by role change */
export const getBgLeadsRemovedByRoleChange = (mode: string, initialBgLeadFor: string[], role: Role | ""): string[] => {
  if ((mode === "edit" || mode === "deactivate") && initialBgLeadFor.length > 0) {
    return ["Viewer", "Super User"].includes(role) ? initialBgLeadFor : [];
  }
  return [];
};

/* Helper: Get BG leads removed by BG change */
export const getBgLeadsRemovedByBgChange = (mode: string, initialBgLeadFor: string[], initial: Partial<UserFormState> | undefined, formDepts: string[]): string[] => {
  if (mode === "edit" && initialBgLeadFor.length > 0 && initial?.departments) {
    return formDepts[0] === initial.departments[0] ? [] : initialBgLeadFor;
  }
  return [];
};

/* Helper: Check if form is valid */
export const isFormValid = (form: UserFormState, allReplacementsSelected: boolean, mode?: string): boolean => {
  const nameValid = form.name.trim().length > 0;
  const emailValid = form.email.trim().length > 0;
  const roleValid = form.role !== "";
  const deptsValid = mode === "deactivate" || form.role === "Viewer" || form.role === "Super User" || form.departments.length > 0;
  return nameValid && emailValid && roleValid && deptsValid && allReplacementsSelected;
};

/* Helper: Check if role change removes BG leads */
export const shouldRemoveBgLeadsByRole = (mode: string, initialBgLeadFor: string[], role: Role | ""): boolean => {
  return (mode === "edit" || mode === "deactivate") && initialBgLeadFor.length > 0 && ["Viewer", "Super User"].includes(role);
};

/* Helper: Check for BG lead conflicts */
export const checkBgLeadConflicts = (bgList: string[], mode: string, initialBgLeadFor: string[], existingBgLead: (bg: BusinessGroup) => PortalUser[]): Array<{ bg: string; users: PortalUser[] }> => {
  const conflicts: Array<{ bg: string; users: PortalUser[] }> = [];
  bgList.forEach((bg) => {
    if (mode === "edit" && initialBgLeadFor.includes(bg)) {
      return;
    }
    const existingLeads = existingBgLead(bg as BusinessGroup);
    if (existingLeads.length > 0) {
      conflicts.push({ bg, users: existingLeads });
    }
  });
  return conflicts;
};

// Helper: Check if user has a specific role
export const userHasRole = (u: PortalUser, role: Role | "Admin"): boolean => {
  if (role === "Admin") {
    // Check if user has Admin in their roles array
    return u.roles?.some((r: any) => r.role_name === "Admin") ?? false;
  }
  // Check if user has the role in their roles array or as primary role
  return (u.roles?.some((r: any) => r.role_name === role)) || (u.role === role);
};


export const __testables__ = {
  deptAllowed,
  availableDepts,
};

export const renderRoles = (user: PortalUser) => {
  if (!user.isActive) {
    return <span className="text-sm text-muted-foreground">_</span>;
  }

  const sortedRoles =
    user.roles && user.roles.length > 0
      ? user.roles
        .slice()
        .sort((a: any, b: any) => {
          if (a.role_name === applicationRole.admin) return 1;
          if (b.role_name === applicationRole.admin) return -1;
          return 0;
        })
      : null;

  return (
    <div className="flex flex-wrap gap-1">
      {sortedRoles
        ? sortedRoles.map((r: any) => (
          <RoleBadge key={r.role_name} role={r.role_name as Role} />
        ))
        : <RoleBadge role={user.role} />}
    </div>
  );
};
export const renderBusinessGroup = (user: PortalUser) => {
  if (!user.isActive) {
    return <span className="text-sm text-muted-foreground">_</span>;
  }

  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm text-muted-foreground">
        {user.department || "—"}
      </span>

      {typeof user.bg_lead === "string"
        ? user.bg_lead !== "—" && <BgLeadBadge bgList={user.bg_lead} />
        : user.bg_lead && <BgLeadBadge />}
    </div>
  );
};
export const renderStatus = (user: PortalUser) => {
  const isActive = user.isActive;

  return (
    <div className="inline-flex items-center gap-1 text-xs font-medium">
      {isActive ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      ) : (
        <XCircle className="h-4 w-4 text-slate-400" />
      )}

      <span className={isActive ? "text-emerald-700" : "text-slate-500"}>
        {isActive ? "Active" : "Inactive"}
      </span>
    </div>
  );
};
export const renderActions = (
  user: PortalUser,
  currentUserEmail: string | undefined,
  openEdit: any,
  openDeactivate: any,
  openActivate: any
) => {
  const isSelf =
    !!currentUserEmail &&
    user.email.toLowerCase() === currentUserEmail.toLowerCase();

  if (!user.isActive) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-emerald-600"
            onClick={() => openActivate(user)}
          >
            <LucideShieldCheck className="h-3.5 w-3.5" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Click to Activate User</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <div>
      <Tooltip>
        <TooltipTrigger asChild>
          <span>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => openEdit(user)}
              disabled={isSelf}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </span>
        </TooltipTrigger>
        {isSelf && (
          <TooltipContent>
            You cannot edit your own account
          </TooltipContent>
        )}
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <span>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-destructive"
              onClick={() => openDeactivate(user)}
              disabled={isSelf}
            >
              <ShieldMinus className="h-3.5 w-3.5" />
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent>
          {isSelf
            ? "You cannot deactivate your own account"
            : "Click to Deactivate User"}
        </TooltipContent>
      </Tooltip>
    </div>
  );
};