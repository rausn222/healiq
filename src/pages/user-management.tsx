import { useState, useMemo, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Users,
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  Check,
  Minus,
  Pencil,
  ShieldCheck,
  LoaderCircle,
  Crown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useUserManagementEntries } from "@/controllers/useUserManagementEntries";
import { Checkbox } from "@/components/ui/checkbox";
import { useNetworkEntries } from "@/controllers/useNetworkEntries";
import { BusinessGroup, PortalUser } from "@/lib/users-data";
import { NetworkEntry } from "@shared/schema";
import { ReassignmentDialog, ReassignTrigger } from "@/components/reassignment-dialog";

/* ── Department definitions ────────────────────────────────────── */

const DEPARTMENTS: { label: string; allowedRoles: string[] | "all" }[] = [
  { label: "Supply Chain", allowedRoles: "all" },
  { label: "Finance", allowedRoles: ["Viewer"] },
  { label: "NCSM", allowedRoles: ["Viewer", "Super User"] },
];

function deptAllowed(dept: string, role: string): boolean {
  if (!role) return true;
  const cfg = DEPARTMENTS.find((d) => d.label === dept);
  if (!cfg) return false;
  return cfg.allowedRoles === "all" || cfg.allowedRoles.includes(role);
}

function availableDepts(role: string): string[] {
  if (!role) return DEPARTMENTS.map((d) => d.label);
  return DEPARTMENTS.filter(
    (d) => d.allowedRoles === "all" || d.allowedRoles.includes(role)
  ).map((d) => d.label);
}

/* ── Role definitions ──────────────────────────────────────────── */

const ROLES = [
  "Viewer",
  "Network Planner",
  "BG lead",
  "Super User",
  "Admin",
] as const;

const FILTER_ROLES = [
  "Viewer",
  "Network Planner",
  "Super User",
  "Admin",
] as const;

export type Role = (typeof ROLES)[number];

type RoleConfig = {
  label: Role;
  color: string;
  bg: string;
  description: string;
};

const ROLE_CONFIG: Record<Role, RoleConfig> = {
  Viewer: {
    label: "Viewer",
    color: "text-slate-600",
    bg: "bg-slate-100",
    description: "Read-only access to all data",
  },
  "Network Planner": {
    label: "Network Planner",
    color: "text-[#0d8ecf]",
    bg: "bg-[#0d8ecf]/10",
    description: "Create and manage network entries, trigger transitions",
  },
  "BG lead": {
    label: "BG lead",
    color: "text-amber-700",
    bg: "bg-amber-50",
    description: "Manage network entries and CBUs within their BG",
  },
  "Super User": {
    label: "Super User",
    color: "text-purple-700",
    bg: "bg-purple-50",
    description: "Manage all CBUs across all BGs",
  },
  Admin: {
    label: "Admin",
    color: "text-[#1f36c7]",
    bg: "bg-[#1f36c7]/10",
    description: "Full system access — users, config, all entries",
  },
} as Record<string, RoleConfig>;

type Permission = "full" | "partial" | "none";

type PermissionMatrix = {
  action: string;
  Viewer: Permission;
  "Network Planner": Permission;
  "BG lead": Permission;
  "Super User": Permission;
  Admin: Permission;
};

const PERMISSION_MATRIX: PermissionMatrix[] = [
  {
    action: "View CBU",
    Viewer: "full",
    "Network Planner": "full",
    "BG lead": "full",
    "Super User": "full",
    Admin: "full",
  },
  {
    action: "Edit assigned CBU",
    Viewer: "none",
    "Network Planner": "full",
    "BG lead": "full",
    "Super User": "full",
    Admin: "none",
  },
  {
    action: "Edit all CBUs within 1 BG",
    Viewer: "none",
    "Network Planner": "none",
    "BG lead": "full",
    "Super User": "full",
    Admin: "none",
  },
  {
    action: "Edit all CBUs across all BGs",
    Viewer: "none",
    "Network Planner": "none",
    "BG lead": "none",
    "Super User": "full",
    Admin: "none",
  },
  {
    action: "Admin Center",
    Viewer: "none",
    "Network Planner": "none",
    "BG lead": "none",
    "Super User": "none",
    Admin: "full",
  },
];

/* ── Helper components ─────────────────────────────────────────── */

function RoleBadge({ role }: Readonly<{ role: Role }>) {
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

function BgLeadBadge({ bgList }: Readonly<{ bgList?: string }>) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
      <Crown className="h-3 w-3" />
      {"BG Lead"}
    </span>
  );
}


function AvatarInitials({ name, isActive }: Readonly<{ name: string; isActive: boolean }>) {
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

function PermIcon({ level }: Readonly<{ level: Permission }>) {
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

function StatCard({ label, value, color, testId }: Readonly<{ label: string; value: number; color: string; testId: string }>) {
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
const getBgLeadsRemovedByRoleChange = (mode: string, initialBgLeadFor: string[], role: Role | ""): string[] => {
  if (mode === "edit" && initialBgLeadFor.length > 0) {
    return ["Viewer", "Super User"].includes(role as string) ? initialBgLeadFor : [];
  }
  return [];
};

/* Helper: Get BG leads removed by BG change */
const getBgLeadsRemovedByBgChange = (mode: string, initialBgLeadFor: string[], initial: Partial<UserFormState> | undefined, formDepts: string[]): string[] => {
  if (mode === "edit" && initialBgLeadFor.length > 0 && initial?.departments) {
    return formDepts[0] === initial.departments[0] ? [] : initialBgLeadFor;
  }
  return [];
};

/* Helper: Check if form is valid */
const isFormValid = (form: UserFormState, allReplacementsSelected: boolean): boolean => {
  const nameValid = form.name.trim();
  const emailValid = form.email.trim();
  const roleValid = form.role;
  const deptsValid = form.role === "Viewer" || form.role === "Super User" || form.departments.length > 0;
  return nameValid && emailValid && roleValid && deptsValid && allReplacementsSelected;
};

/* Helper: Check if role change removes BG leads */
const shouldRemoveBgLeadsByRole = (mode: string, initialBgLeadFor: string[], role: Role | ""): boolean => {
  return mode === "edit" && initialBgLeadFor.length > 0 && ["Viewer", "Super User"].includes(role as string);
};

/* Helper: Check for BG lead conflicts */
const checkBgLeadConflicts = (bgList: string[], mode: string, initialBgLeadFor: string[], existingBgLead: (bg: BusinessGroup) => PortalUser[]): Array<{ bg: string; users: PortalUser[] }> => {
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

type UserFormState = {
  name: string;
  email: string;
  role: Role | "";
  departments: string[];
  bg_lead_for: string[];
  admin: boolean;
};

const EMPTY_FORM: UserFormState = { name: "", email: "", role: "", departments: [], bg_lead_for: [], admin: false };

function UserDialog({
  open,
  onClose,
  onSave,
  initial,
  mode,
  existingBgLead,
  editingUserId,
  bgDatas,
  allUsers,
}: Readonly<{
  open: boolean;
  onClose: () => void;
  onSave: (data: UserFormState, onComplete: () => void) => void;
  initial?: Partial<UserFormState>;
  mode: "add" | "edit";
  existingBgLead: (bg: BusinessGroup) => PortalUser[];
  editingUserId?: string;
  bgDatas: any;
  allUsers: PortalUser[];
}>) {
  const [form, setForm] = useState<UserFormState>({ ...EMPTY_FORM, ...initial });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingConflicts, setPendingConflicts] = useState<Array<{ bg: string; users: PortalUser[] }>>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [replacementBgLeads, setReplacementBgLeads] = useState<Record<string, string>>({});

  // Store initial BG leads to detect if user is already a BG lead
  const initialBgLeadFor = initial?.bg_lead_for || [];

  // Detect if BG lead is being removed by unchecking the checkbox
  const removedBgLeads = initialBgLeadFor.filter((bg) => !form.bg_lead_for.includes(bg));

  // Detect BG leads being removed due to role change
  const bgLeadsRemovedByRoleChange = getBgLeadsRemovedByRoleChange(mode, initialBgLeadFor, form.role);

  // Detect BG leads being removed due to BG change
  const bgLeadsRemovedByBgChange = getBgLeadsRemovedByBgChange(mode, initialBgLeadFor, initial, form.departments);

  // All BG leads being removed
  const allRemovedBgLeads = Array.from(new Set([...removedBgLeads, ...bgLeadsRemovedByRoleChange, ...bgLeadsRemovedByBgChange]));

  // Check if all removed BG leads have replacements
  const allReplacementsSelected = allRemovedBgLeads.every(bg => replacementBgLeads[bg]);

  const isValid = isFormValid(form, allReplacementsSelected);

  const handleSaveClick = () => {
    if (!isValid || isSaving) return;

    const conflicts = checkBgLeadConflicts(form.bg_lead_for, mode, initialBgLeadFor, existingBgLead);
    if (conflicts.length > 0) {
      setPendingConflicts(conflicts);
      setConfirmOpen(true);
      return;
    }
    performSave();
  };

  const handleConfirmReplace = () => {
    setConfirmOpen(false);
    setPendingConflicts([]);
    performSave();
  };

  const handleMutationComplete = () => {
    setIsSaving(false);
  };

  const performSave = () => {
    setIsSaving(true);
    // Pass allRemovedBgLeads and replacementBgLeads to onSave callback
    (onSave as any)(form, handleMutationComplete, allRemovedBgLeads, replacementBgLeads);
  };

  // Reset state and cleanup when dialog closes
  // Cleanup when main dialog closes
  useEffect(() => {
    if (!open) {
      setIsSaving(false);
      setConfirmOpen(false);
      setPendingConflicts([]);

      // Restore interaction on page
      requestAnimationFrame(() => {
        // Force restore pointer events on all elements
        document.body.style.pointerEvents = 'auto';
        document.body.style.overflow = '';
        document.documentElement.style.pointerEvents = 'auto';
        document.documentElement.style.overflow = '';
        document.body.removeAttribute('aria-hidden');

        // Disable all radix overlays to prevent blocking
        document.querySelectorAll('[data-radix-dialog-overlay], [data-radix-alert-dialog-overlay]').forEach((el) => {
          (el as HTMLElement).style.pointerEvents = 'none';
          (el as HTMLElement).style.display = 'none';
        });
      });
    }
  }, [open]);

  // Cleanup when alert dialog closes (BG Lead conflict dialog)
  useEffect(() => {
    if (!confirmOpen) {
      // Restore interaction when closing the conflict confirmation
      requestAnimationFrame(() => {
        document.body.style.pointerEvents = 'auto';
        document.body.style.overflow = '';
        document.documentElement.style.pointerEvents = 'auto';
        document.documentElement.style.overflow = '';

        // Disable all radix overlays to prevent blocking
        document.querySelectorAll('[data-radix-dialog-overlay], [data-radix-alert-dialog-overlay]').forEach((el) => {
          (el as HTMLElement).style.pointerEvents = 'none';
          (el as HTMLElement).style.display = 'none';
        });
      });
    }
  }, [confirmOpen]);

  const updateDepartments = (prevForm: any, bg: string) => {
    const departments = bg ? [bg] : [];

    const bgLeadFor = bg && prevForm.bg_lead_for.includes(bg)
      ? prevForm.bg_lead_for
      : prevForm.bg_lead_for.filter((b: any) => b !== bg);

    return {
      ...prevForm,
      departments,
      bg_lead_for: bgLeadFor,
    };
  };

  const updateBgLeadFor = (prevForm: any, bg: string, checked: any) => {
    const bgLeadFor = checked
      ? [...prevForm.bg_lead_for, bg]
      : prevForm.bg_lead_for.filter((b: any) => b !== bg);

    return {
      ...prevForm,
      bg_lead_for: bgLeadFor,
    };
  };

  const handleBgChange = (bg: string) => {
    setForm(prev => updateDepartments(prev, bg));
  };

  const handleBgLeadChange = (bg: string) => (checked: any) => {
    setForm(prev => updateBgLeadFor(prev, bg, checked));
  };

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => {
        if (!v && !confirmOpen) onClose();
      }}>
        <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>{mode === "add" ? "Add New User" : "Edit User"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2 overflow-y-auto flex-1 pr-4 pl-2">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label htmlFor="um-name">Full Name <span className="text-destructive">*</span></Label>
              <Input
                id="um-name"
                data-testid="input-user-name"
                placeholder="e.g. Priya Patel"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="um-email">Email <span className="text-destructive">*</span></Label>
              <Input
                id="um-email"
                data-testid="input-user-email"
                type="email"
                placeholder="name@unilever.com"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              />
            </div>

            {/* Role */}
            <div className="space-y-1.5">
              <Label htmlFor="um-role">Role <span className="text-destructive">*</span></Label>
              <Select
                value={form.role}
                onValueChange={(v) => {
                  const newRole = v as Role;
                  if (["Viewer", "Super User"].includes(newRole)) {
                    setForm((p) => ({
                      ...p,
                      departments: [],
                      bg_lead_for: [],
                    }));
                  }
                  setForm((p) => ({
                    ...p,
                    role: newRole,
                  }));
                }}
              >
                <SelectTrigger id="um-role" data-testid="select-user-role">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.filter((r) => ["Network Planner", "Viewer", "Super User"].includes(r)).map((r) => (
                    <SelectItem key={r} value={r} data-testid={`option-role-${r}`}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.role && (
                <p className="text-xs text-muted-foreground">{ROLE_CONFIG[form.role]?.description}</p>
              )}
              {shouldRemoveBgLeadsByRole(mode, initialBgLeadFor, form.role) && (
                <div className="mt-2 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                  <p className="text-xs font-semibold text-red-800">
                    ⚠️ BG Lead Removal Notice
                  </p>
                  <p className="text-xs text-red-700">
                    By changing the role to {form.role}, this user will be removed as BG Lead for: <span className="font-semibold">{initialBgLeadFor.join(", ")}</span>.
                  </p>
                  {initialBgLeadFor.map((bg) => (
                    <div key={bg} className="space-y-1">
                      <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                      <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                        <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-role-${bg}`}>
                          <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                            <SelectItem key={user.id} value={user.name}>
                              {user.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Business Group - Single Select Dropdown */}
            {!["Viewer", "Super User"].includes(form.role) && (
              <div className="space-y-1.5">
                <Label htmlFor="um-bg">Business Group <span className="text-destructive">*</span></Label>
                <Select
                  value={form.departments[0] || ""}
                  onValueChange={(value) => handleBgChange(value)}
                >
                  <SelectTrigger id="um-bg" data-testid="select-user-bg">
                    <SelectValue placeholder="Select a business group" />
                  </SelectTrigger>
                  <SelectContent>
                    {bgDatas.length === 0 ? (
                      <div className="p-2 text-xs text-muted-foreground">
                        No business groups available
                      </div>
                    ) : (
                      bgDatas.map((bg: string) => (
                        <SelectItem key={bg} value={bg} data-testid={`option-bg-${bg}`}>
                          {bg}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {mode === "edit" && initialBgLeadFor.length > 0 && initial?.departments && form.departments[0] !== initial.departments[0] && (
                  <div className="mt-2 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                    <p className="text-xs font-semibold text-red-800">
                      ⚠️ BG Lead Removal Notice
                    </p>
                    <p className="text-xs text-red-700">
                      By changing the Business Group, this user will be removed as BG Lead for: <span className="font-semibold">{initialBgLeadFor.join(", ")}</span>.
                    </p>
                    {initialBgLeadFor.map((bg) => (
                      <div key={bg} className="space-y-1">
                        <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                        <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                          <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-change-${bg}`}>
                            <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                          </SelectTrigger>
                          <SelectContent>
                            {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                              <SelectItem key={user.id} value={user.name}>
                                {user.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Admin checkbox */}
            <div className="flex items-start gap-3 rounded-lg border bg-blue-50/50 border-blue-100 px-3 py-3">
              <Checkbox
                id="um-admin"
                data-testid="checkbox-admin"
                checked={form.admin}
                onCheckedChange={(checked) =>
                  setForm((p) => ({ ...p, admin: checked === true }))
                }
                className="mt-0.5 border-blue-400 data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
              />
              <div className="flex-1">
                <Label htmlFor="um-admin" className="cursor-pointer font-medium flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                  Admin
                </Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Full system access — users, config, all entries
                </p>
              </div>
            </div>

            {/* BG Lead checkboxes — shown for each selected BG */}
            {form.role !== "Viewer" && form.departments.length > 0 && (
              <div className="space-y-1.5">
                <Label>BG Lead For</Label>
                <div className="border rounded-lg p-3 space-y-2 bg-amber-50/50 border-amber-100">
                  {form.departments.map((bg) => (
                    <div key={bg} className="flex items-center gap-2">
                      <Checkbox
                        id={`bg-lead-${bg}`}
                        data-testid={`checkbox-bg-lead-${bg}`}
                        checked={form.bg_lead_for.includes(bg)}
                        onCheckedChange={handleBgLeadChange(bg)}
                      />
                      <Label htmlFor={`bg-lead-${bg}`} className="cursor-pointer font-normal flex items-center gap-1.5">
                        <Crown className="h-3.5 w-3.5 text-amber-600" />
                        BG Lead for {bg}
                      </Label>
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground mt-2 pt-2 border-t border-amber-200">
                    Designate this user as the BG Lead for the selected Business Group.
                  </p>
                  {removedBgLeads.length > 0 && (
                    <div className="mt-3 p-3 rounded bg-red-50 border border-red-200 space-y-2">
                      <p className="text-xs font-semibold text-red-800">
                        ⚠️ BG Lead Removal Notice
                      </p>
                      <p className="text-xs text-red-700">
                        You are removing this user as BG Lead for: <span className="font-semibold">{removedBgLeads.join(", ")}</span>.
                      </p>
                      {removedBgLeads.map((bg) => (
                        <div key={bg} className="space-y-1">
                          <label className="text-xs font-medium text-red-800">Select new BG Lead for {bg} <span className="text-red-600">*</span></label>
                          <Select value={replacementBgLeads[bg] || ""} onValueChange={(value) => setReplacementBgLeads(prev => ({ ...prev, [bg]: value }))}>
                            <SelectTrigger className="h-8 text-xs" data-testid={`select-replacement-bg-lead-uncheck-${bg}`}>
                              <SelectValue placeholder={`Choose a BG Lead for ${bg}`} />
                            </SelectTrigger>
                            <SelectContent>
                              {allUsers?.filter((u: PortalUser) => u.id !== editingUserId && u.business_groups?.some((bg_item: any) => bg_item.bg === bg)).map((user: PortalUser) => (
                                <SelectItem key={user.id} value={user.name}>
                                  {user.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose} disabled={isSaving} data-testid="button-user-dialog-cancel">
              Cancel
            </Button>
            <Button
              disabled={!isValid || isSaving}
              onClick={handleSaveClick}
              data-testid="button-user-dialog-save"
              className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
            >
              {mode === "add" ? "Add User" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* BG Lead conflict confirmation */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent data-testid="dialog-bg-lead-conflict" onClick={(e) => e.stopPropagation()}>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-amber-500" />
              BG Lead Already Exists
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-sm text-muted-foreground">
                {pendingConflicts.length === 1 ? (
                  <>
                    <p>
                      <span className="font-semibold text-foreground">{pendingConflicts[0].users.map((u) => `"${u.name}"`).join(", ")}</span> {pendingConflicts[0].users.length === 1 ? "is " : "are"}
                      already BG Lead{pendingConflicts[0].users.length === 1 ? "" : "s"} for{" "}
                      <span className="font-semibold text-foreground">{pendingConflicts[0].bg}</span>.
                    </p>
                    <p>
                      If you proceed, {pendingConflicts[0].users.length === 1 ? "this user will be demoted" : "these users will be demoted"} and{" "}
                      <span className="font-semibold text-foreground">{form.name}</span> will
                      be the new BG Lead for{" "}
                      <span className="font-semibold text-foreground">{pendingConflicts[0].bg}</span>.
                    </p>
                  </>
                ) : (
                  <>
                    <p>The following Business Groups already have BG Leads:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      {pendingConflicts.map(({ bg, users }) => (
                        <li key={bg}>
                          <span className="font-semibold text-foreground">{bg}</span> - Currently led by{" "}
                          <span className="font-semibold text-foreground">{users.map((u) => `"${u.name}"`).join(", ")}</span>
                        </li>
                      ))}
                    </ul>
                    <p>
                      If you proceed, existing BG Leads will be demoted and{" "}
                      <span className="font-semibold text-foreground">{form.name}</span> will
                      be the new BG Lead for these Business Groups.
                    </p>
                  </>
                )}
                <p>Do you want to continue?</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-conflict-cancel">
              No, keep existing lead
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-conflict-confirm"
              onClick={handleConfirmReplace}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              Yes, Replace BG Lead
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ── Roles & Permissions tab ───────────────────────────────────── */

function RolesPermissionsTab() {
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
              <span>Full</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-amber-100">
                <Minus className="h-3 w-3 text-amber-700" />
              </span>
              <span>Partial</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-slate-100">
                <span className="text-[10px] font-bold text-slate-500 leading-none">✕</span>
              </span>
              <span>None</span>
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

/* ── Main export ───────────────────────────────────────────────── */

type SubTab = "users" | "roles";

export function UserManagementContent() {
  const { toast } = useToast();
  const [subTab, setSubTab] = useState<SubTab>("users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "All">("All");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");
  const [showDialog, setShowDialog] = useState<"add" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<PortalUser | null>(null);
  const {
    userDataFinal,
    addUserMutation,
    loading,
    reassignMutation,
    allEntries,
    updateUserMutation,
    setSelectedUser,
  } = useUserManagementEntries();

  const { bgData } = useNetworkEntries();
  const bgDatas = bgData?.data?.map((s: any) => s.short_description);

  const finalUsers: PortalUser[] = useMemo(() => {
    return userDataFinal.map((u: any) => ({
      id: String(u.user_id),
      name: u.full_name || u.azure_oid || "Unknown User",
      email: u.email ?? "—",
      role: u.effective_role || u.roles?.[0]?.role_name || "Viewer",
      roles: u.roles,
      department: (u.business_groups?.map((bg: any) => bg.bg).sort().join(", ")) || (u.bg ?? "—"),
      departments: (u.business_groups?.map((bg: any) => bg.bg) || []).sort(),
      isActive: Boolean(u.is_active),
      createdAt: u.created_at,
      bg_lead: (u.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg).sort().join(", ")) || u.bg_lead || "—",
      business_groups: u.business_groups || [],
    }));
  }, [userDataFinal]);

  // Helper: Check if user has a specific role
  const userHasRole = (u: PortalUser, role: Role | "Admin"): boolean => {
    if (role === "Admin") {
      // Check if user has Admin in their roles array
      return u.roles?.some((r: any) => r.role_name === "Admin") ?? false;
    }
    // Check if user has the role in their roles array or as primary role
    return (u.roles?.some((r: any) => r.role_name === role)) || (u.role === role);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return finalUsers.filter((u: PortalUser) => {
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q);
      const matchRole = roleFilter === "All" || (roleFilter !== "All" && userHasRole(u, roleFilter));
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" ? u.isActive : !u.isActive);
      return matchSearch && matchRole && matchStatus;
    });
  }, [search, roleFilter, statusFilter, finalUsers]);

  const stats = useMemo(() => {
    const active = finalUsers.filter((u) => u.isActive).length;
    const byRole = ROLES.reduce(
      (acc, r) => ({ ...acc, [r]: finalUsers.filter((u) => userHasRole(u, r)).length }),
      {} as Record<Role, number>
    );
    return { total: finalUsers.length, active, inactive: finalUsers.length - active, byRole };
  }, [finalUsers]);

  /* ── Reassignment dialog state ─────────────────────────────── */

  type PendingChange =
    | { type: "deactivate"; userId: string }
    | { type: "edit"; form: UserFormState; removedBgLeads?: string[]; replacementBgLeads?: Record<string, string> };

  const [reassignState, setReassignState] = useState<{
    open: boolean;
    pending: PendingChange | null;
    affectedEntries: NetworkEntry[];
    availablePlanners: PortalUser[];
    trigger: ReassignTrigger;
    userName: string;
    onComplete?: () => void;
  }>({ open: false, pending: null, affectedEntries: [], availablePlanners: [], trigger: "deactivation", userName: "" });


  const openEdit = (user: PortalUser) => {
    setEditTarget(user);
    setSelectedUser(user);
    setShowDialog("edit");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <main className="max-w-[1200px] mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-screen">
            <LoaderCircle className="animate-spin w-10 h-10 text-blue-500" />
          </div>
        </main>
      </div>
    );
  }

  /** Entries assigned to a user that are NOT yet "Network transition complete" */
  const getAffectedEntries = allEntries;

  /** Available planners for reassignment — same BG, active NPs, not the user themselves */
  const getAvailablePlanners = (bg: string, excludeName: string): PortalUser[] => {
    // Parse the bg string (could be "B&W, FOODS, OTHERS" or just "B&W")
    const bgArray = bg.split(",").map((b) => b.trim()).filter(Boolean);

    return finalUsers.filter((p) => {
      // Must be active
      if (!p.isActive) return false;

      // Exclude the user being edited
      if (p.name === excludeName) return false;

      // Must have at least one matching BG
      if (!p.departments || p.departments.length === 0) return false;
      if (!bgArray.some((userBg) => p.departments?.includes(userBg))) return false;

      // Must have Network Planner role (check roles array, which is more reliable for multi-role users)
      const hasNP = p.roles && Array.isArray(p.roles) && p.roles.some((r: any) => r.role_name === "Network Planner");
      if (hasNP) return true;

      // Fallback: also check if main role is Network Planner
      return p.role === "Network Planner";
    });
  };

  /* Apply a pending change (deactivation or edit) to users via API */
  const applyPendingChange = (pending: PendingChange) => {
    if (pending.type === "deactivate") {
      const user = finalUsers.find((u) => u.id === pending.userId);
      updateUserMutation.mutate(
        { id: pending.userId, isActive: false },
        {
          onSuccess: () =>
            toast({ title: "User deactivated", description: `${user?.name ?? "User"} is now inactive.` }),
          onError: (error: any) => {
            toast({
              title: "Error deactivating user",
              description: error.response?.data?.detail || error.message || "Failed to deactivate user",
              variant: "destructive",
            });
          },
        }
      );
    } else {
      handleEditApply(pending.form, () => { }, pending.removedBgLeads || [], pending.replacementBgLeads || {});
    }
  };

  /* Helper: Create a promise for updating a replacement BG lead user */
  const createReplacementPromise = (bg: string, replacementBgLeads: Record<string, string>) => {
    const replacementUserName = replacementBgLeads[bg];
    if (!replacementUserName) return Promise.resolve();

    const replacementUser = finalUsers.find((u) => u.name === replacementUserName);
    if (!replacementUser) return Promise.resolve();

    const replacementRoles = replacementUser.roles?.map((r: any) => r.role_name) || [replacementUser.role] || [];
    const replacementBusinessGroups = (replacementUser.business_groups || []).map((bg_item: any) => ({
      bg: bg_item.bg,
      bg_lead: bg_item.bg === bg,
    }));

    if (!replacementBusinessGroups.some((bg_item) => bg_item.bg === bg)) {
      replacementBusinessGroups.push({ bg, bg_lead: true });
    }

    return new Promise<void>((resolve, reject) => {
      updateUserMutation.mutate(
        {
          id: replacementUser.id,
          full_name: replacementUser.name,
          role: replacementRoles,
          business_groups: replacementBusinessGroups,
        },
        {
          onSuccess: () => resolve(),
          onError: (error: any) => reject(new Error(error?.message || "Failed to update replacement user")),
        }
      );
    });
  };

  /* Helper: Handle successful completion of replacement updates */
  const handleReplacementSuccess = (form: UserFormState, onComplete: () => void) => {
    const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
    toast({
      title: "User updated",
      description: `${form.name}'s details have been updated${bgText}.`,
      className: "bg-emerald-400 text-white border-emerald-500"
    });
    setEditTarget(null);
    setShowDialog(null);
    onComplete();
  };

  /* Helper: Handle failure in replacement updates */
  const handleReplacementError = (onComplete: () => void) => {
    toast({
      title: "Warning",
      description: "User updated but there was an issue updating BG lead assignments.",
      variant: "destructive",
    });
    setEditTarget(null);
    setShowDialog(null);
    onComplete();
  };

  /* Low-level apply for edit (no trigger checks) */
  const handleEditApply = (form: UserFormState, onComplete: () => void, allRemovedBgLeads: string[] = [], replacementBgLeads: Record<string, string> = {}) => {
    if (!editTarget) return;
    const id = editTarget.id;

    const roles = [form.role];
    if (form.admin) {
      roles.push("Admin");
    }

    const businessGroups = form.departments.map((bg) => ({
      bg,
      bg_lead: form.bg_lead_for.includes(bg),
    }));

    if (allRemovedBgLeads && allRemovedBgLeads.length > 0) {
      updateUserMutation.mutate(
        {
          id,
          full_name: form.name,
          role: roles,
          business_groups: businessGroups,
        },
        {
          onSuccess: () => {
            const replacementPromises = allRemovedBgLeads.map((bg) => createReplacementPromise(bg, replacementBgLeads));
            Promise.all(replacementPromises)
              .then(() => handleReplacementSuccess(form, onComplete))
              .catch(() => handleReplacementError(onComplete));
          },
          onError: (error: any) => {
            toast({
              title: "Error updating user",
              description: error.response?.data?.detail || error.message || "Failed to update user",
              variant: "destructive",
            });
            onComplete();
          }
        }
      );
    } else {
      updateUserMutation.mutate(
        {
          id,
          full_name: form.name,
          role: roles,
          business_groups: businessGroups,
        },
        {
          onSuccess: () => {
            const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
            toast({
              title: "User updated",
              description: `${form.name}'s details have been updated${bgText}.`,
              className: "bg-emerald-400 text-white border-emerald-500"
            });
            setEditTarget(null);
            setShowDialog(null);
            onComplete();
          },
          onError: (error: any) => {
            toast({
              title: "Error updating user",
              description: error.response?.data?.detail || error.message || "Failed to update user",
              variant: "destructive",
            });
            onComplete();
          },
        }
      );
    }
  };

  /* Reassignment dialog handlers */
  const handleReassignCancel = () => {
    /* Cancel — close the dialog; the pending user change is NOT applied */
    const { onComplete } = reassignState;
    setReassignState((s) => ({ ...s, open: false, pending: null, onComplete: undefined }));
    /* Call onComplete to reset isSaving in UserDialog */
    if (onComplete) onComplete();
  };

  const handleReassignConfirm = async (assignments: Record<string, string>) => {
    try {
      // Build payload: [{ new_assinged_person_name, new_assinged_person_email, cbu_id }]
      const payload = reassignState.affectedEntries
        .map((entry: any) => {
          const cbuId = entry.cbu_id;
          const plannerName = assignments[cbuId];
          if (!plannerName) return null;

          // Find the planner in availablePlanners to get their email
          const planner = reassignState.availablePlanners.find((p) => p.name === plannerName);
          if (!planner) {
            return null;
          }

          return {
            new_assinged_person_name: planner.name,
            new_assinged_person_email: planner.email,
            cbu_id: cbuId,
          };
        })
        .filter(Boolean);

      if (payload.length === 0) {
        toast({
          title: "No valid assignments",
          description: "Please check that all planners are correctly assigned.",
          variant: "destructive",
        });
        return;
      }

      await reassignMutation.mutateAsync(payload);
      const pending = reassignState.pending;
      setReassignState((s) => ({ ...s, open: false, pending: null }));
      if (pending) applyPendingChange(pending);
    } catch (error: any) {
      toast({
        title: "Error reassigning entries",
        description: error.response?.data?.detail || error.message || "Failed to reassign entries",
        variant: "destructive",
      });
    }
  };

  /* ── Toggle active/inactive ──────────────────────────────────── */

  const handleToggleStatus = (id: string) => {
    const user = finalUsers.find((u) => u.id === id);
    if (!user) return;

    /* Activating: no affected-entry check needed */
    if (!user.isActive) {
      updateUserMutation.mutate(
        { id, isActive: true },
        { onSuccess: () => toast({ title: "User activated", description: `${user.name} is now active.` }) }
      );
      return;
    }

    /* Deactivating a Network Planner — check for affected entries */
    if (user.role === "Network Planner") {
      const affected = getAffectedEntries(user.name);
      if (affected.length > 0) {
        setReassignState({
          open: true,
          pending: { type: "deactivate", userId: id },
          affectedEntries: affected,
          availablePlanners: getAvailablePlanners(user.department || "", user.name),
          trigger: "deactivation",
          userName: user.name,
        });
        return;
      }
    }

    /* No affected entries — deactivate directly */
    updateUserMutation.mutate(
      { id, isActive: false },
      { onSuccess: () => toast({ title: "User deactivated", description: `${user.name} is now inactive.` }) }
    );
  };
  /* Find all existing BG leads for a given BG (excluding the user being edited) */
  const getExistingBgLead = (bg: BusinessGroup): PortalUser[] =>
    finalUsers.filter((u) => {
      if (u.id === editTarget?.id) return false;
      if (typeof u.bg_lead === "string") {
        return u.bg_lead !== "—" && u.bg_lead.includes(bg as string);
      }
      return u.bg_lead;
    });

  const handleAdd = (form: UserFormState, onComplete: () => void) => {
    // Build roles array
    const roles = [form.role];
    if (form.admin) {
      roles.push("Admin");
    }

    // Build business_groups array
    const businessGroups = form.departments.map((bg) => ({
      bg,
      bg_lead: form.bg_lead_for.includes(bg),
    }));

    addUserMutation.mutate(
      {
        data: {
          azure_oid: "",
          email: form.email.trim(),
          full_name: form.name.trim(),
          role: roles,
          business_groups: businessGroups,
        }
      },
      {
        onSuccess: () => {
          const bgText = form.bg_lead_for.length > 0 ? ` and BG Lead for ${form.bg_lead_for.join(", ")}` : "";
          toast({
            title: "User added",
            description: `${form.name.trim()} added as ${form.role}${bgText}.`,
          });
          setShowDialog(null);
          onComplete();
        },
        onError: (error) => {
          toast({
            title: "Error adding user",
            description: error instanceof Error ? error.code : "An error occurred",
            variant: "destructive",
          });
          onComplete();
        }
      }
    );
  };

  const handleEdit = (form: UserFormState, onComplete: () => void, allRemovedBgLeads?: string[], replacementBgLeads?: Record<string, string>) => {
    if (!editTarget) {
      onComplete();
      return;
    }

    const wasNP = (editTarget.roles
      ?.find((r: any) => r.role_name !== "Admin")
      ?.role_name as Role) === "Network Planner";
    const roleChanged = wasNP && form.role !== "Network Planner";
    const oldDepts = editTarget.department ? [editTarget.department] : [];
    const bgRemoved = oldDepts.some((dept) => !form.departments.includes(dept));

    if (wasNP && (roleChanged || bgRemoved) && form.role !== "Super User") {
      /* Check for incomplete entries in the OLD departments under the user's current name */
      const affected = allEntries.filter((entry: { business_group: string; }) => !form.departments.includes(entry.business_group));
      if (affected.length > 0) {
        const trigger: ReassignTrigger = roleChanged ? "role-change" : "bg-change";
        /* Offer planners from the OLD departments (entries belong there) */
        const planners = getAvailablePlanners(editTarget.department || "", editTarget.name);
        setReassignState({
          open: true,
          pending: { type: "edit", form, removedBgLeads: allRemovedBgLeads || [], replacementBgLeads: replacementBgLeads || {} },
          affectedEntries: affected,
          availablePlanners: planners,
          trigger,
          userName: editTarget.name,
          onComplete,
        });
        return;
      }
    }

    // For direct edit (no reassignment needed), pass onComplete callback and BG lead data
    handleEditApply(form, onComplete, allRemovedBgLeads || [], replacementBgLeads || {});
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-[#1f36c7] to-[#00b0d7] p-2.5 rounded-md">
            <Users className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold">User Management</h2>
            <p className="text-sm text-muted-foreground">Manage users and assign roles</p>
          </div>
        </div>
        {subTab === "users" && (
          <Button
            onClick={() => setShowDialog("add")}
            data-testid="button-add-user"
            className="bg-gradient-to-r from-[#1f36c7] to-[#0d8ecf] text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add User
          </Button>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Users" value={stats.total} color="from-[#1f36c7] to-[#0d8ecf]" testId="stat-total-users" />
        <StatCard label="Active" value={stats.active} color="from-emerald-500 to-emerald-600" testId="stat-active-users" />
        <StatCard label="Inactive" value={stats.inactive} color="from-slate-400 to-slate-500" testId="stat-inactive-users" />
        <StatCard label="Roles" value={new Set(finalUsers.map(u => u.role)).size} color="from-purple-500 to-purple-600" testId="stat-roles-count" />
      </div>

      {/* Sub-tab strip */}
      <div className="flex items-center gap-1 border-b">
        {([
          { id: "users" as SubTab, label: "Users", icon: Users },

          { id: "roles" as SubTab, label: "Roles & Permissions", icon: ShieldCheck },
        ]).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            data-testid={`tab-${id}`}
            onClick={() => setSubTab(id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              subTab === id
                ? "border-[#1f36c7] text-[#1f36c7]"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {subTab === "users" && (
        <div className="space-y-4">
          {/* Role filter chips */}
          <div className="flex flex-wrap gap-2">
            {FILTER_ROLES.map((role) => (
              <button
                key={role}
                data-testid={`chip-role-${role}`}
                onClick={() => setRoleFilter(roleFilter === role ? "All" : role)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors",
                  roleFilter === role
                    ? cn(ROLE_CONFIG[role].bg, ROLE_CONFIG[role].color, "border-current")
                    : "bg-background text-muted-foreground border-border hover:bg-muted"
                )}
              >
                <span>{role}</span>
                <span className={cn(
                  "rounded-full px-1.5 py-0 text-[10px] font-bold",
                  roleFilter === role ? ROLE_CONFIG[role].bg : "bg-muted"
                )}>
                  {stats.byRole[role]}
                </span>
              </button>
            ))}
            {roleFilter !== "All" && (
              <button
                onClick={() => setRoleFilter("All")}
                className="text-xs text-muted-foreground hover:text-foreground underline"
                data-testid="link-clear-role-filter"
              >
                Clear filter
              </button>
            )}
          </div>

          {/* Search + status filter */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search name, email, business group…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9"
                data-testid="input-user-search"
              />
            </div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as typeof statusFilter)}>
              <SelectTrigger className="w-36 h-9" data-testid="select-status-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-sm text-muted-foreground ml-auto" data-testid="text-user-count">
              {filtered.length} of {finalUsers.length} users
            </span>
          </div>

          {/* User Table */}
          <div className="rounded-lg border bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-[260px]">User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Business Group</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                      No users match your filters.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((user: PortalUser) => (
                    <TableRow
                      key={user.id}
                      className={cn("transition-colors", !user.isActive && "opacity-60")}
                      data-testid={`row-user-${user.id}`}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <AvatarInitials name={user.name} isActive={user.isActive} />
                          <div>
                            <p className="font-medium text-sm leading-tight" data-testid={`text-user-name-${user.id}`}>
                              {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground" data-testid={`text-user-email-${user.id}`}>
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.roles && user.roles.length > 0
                            ? user.roles.map((r: any) => (
                              <RoleBadge key={r.role_name} role={r.role_name as Role} />
                            ))
                            : <RoleBadge role={user.role} />}
                        </div>
                      </TableCell>
                      <TableCell data-testid={`text-bg-${user.id}`}>
                        <div className="flex flex-col gap-1">
                          <span className="text-sm text-muted-foreground">{user.department || "—"}</span>
                          {typeof user.bg_lead === "string" ? (user.bg_lead !== "—" && <BgLeadBadge bgList={user.bg_lead} />) : user.bg_lead && <BgLeadBadge />}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground tabular-nums">
                        {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </TableCell>
                      <TableCell className="text-center">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              onClick={() => handleToggleStatus(user.id)}
                              data-testid={`button-toggle-status-${user.id}`}
                              className="inline-flex items-center gap-1 text-xs font-medium"
                            >
                              {user.isActive ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                              ) : (
                                <XCircle className="h-4 w-4 text-slate-400" />
                              )}
                              <span className={user.isActive ? "text-emerald-700" : "text-slate-500"}>
                                {user.isActive ? "Active" : "Inactive"}
                              </span>
                            </button>
                          </TooltipTrigger>
                          <TooltipContent>Click to {user.isActive ? "deactivate" : "activate"}</TooltipContent>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(user)}
                          data-testid={`button-edit-user-${user.id}`}
                          className="h-8 w-8 p-0"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Roles & Permissions tab */}
      {subTab === "roles" && <RolesPermissionsTab />}

      {/* Dialogs */}
      {showDialog === "add" && (
        <UserDialog
          open
          mode="add"
          onClose={() => setShowDialog(null)}
          onSave={handleAdd}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
        />
      )}
      {showDialog === "edit" && editTarget && (
        <UserDialog
          open
          mode="edit"
          editingUserId={editTarget.id}
          onClose={() => { setShowDialog(null); setEditTarget(null); }}
          onSave={handleEdit}
          existingBgLead={getExistingBgLead}
          bgDatas={bgDatas}
          allUsers={finalUsers}
          initial={{
            name: editTarget.name,
            email: editTarget.email,
            role:
              ((editTarget.roles
                ?.find((r: any) => r.role_name !== "Admin")
                ?.role_name as Role)
                || "Viewer"),
            departments: editTarget.departments || [],
            bg_lead_for: editTarget.business_groups?.filter((bg: any) => bg.bg_lead).map((bg: any) => bg.bg) || [],
            admin: editTarget.roles?.some((r: any) => r.role_name === "Admin") || false,
          }}
        />
      )}

      {/* Reassignment dialog — shown when a NP's role/BG changes or they are deactivated */}
      <ReassignmentDialog
        open={reassignState.open}
        onCancel={handleReassignCancel}
        onConfirm={handleReassignConfirm}
        affectedEntries={reassignState.affectedEntries}
        availablePlanners={reassignState.availablePlanners}
        trigger={reassignState.trigger}
        userName={reassignState.userName}
        isPending={reassignMutation.isPending}
      />
    </div>
  );
}

export const __testables__ = {
  deptAllowed,
  availableDepts,
};
