export const DEPARTMENTS: { label: string; allowedRoles: string[] | "all" }[] = [
  { label: "Supply Chain", allowedRoles: "all" },
  { label: "Finance", allowedRoles: ["Viewer"] },
  { label: "NCSM", allowedRoles: ["Viewer", "Super User"] },
];

/* ── Role definitions ──────────────────────────────────────────── */

export const ROLES = [
  "Viewer",
  "Network Planner",
  "BG lead",
  "Super User",
  "Admin",
] as const;

export const FILTER_ROLES = [
  "Viewer",
  "Network Planner",
  "Super User",
  "Admin",
] as const;

export type Role = (typeof ROLES)[number];

export type RoleConfig = {
  label: Role;
  color: string;
  bg: string;
  description: string;
};

export const ROLE_CONFIG: Record<Role, RoleConfig> = {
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
};

export type Permission = "full" | "partial" | "none";

export type PermissionMatrix = {
  action: string;
  Viewer: Permission;
  "Network Planner": Permission;
  "BG lead": Permission;
  "Super User": Permission;
  Admin: Permission;
};

export const PERMISSION_MATRIX: PermissionMatrix[] = [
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

export type UserFormState = {
  name: string;
  email: string;
  role: Role | "";
  departments: string[];
  bg_lead_for: string[];
  admin: boolean;
};

export const EMPTY_FORM: UserFormState = { name: "", email: "", role: "", departments: [], bg_lead_for: [], admin: false };

export type SubTab = "users" | "roles";

export type PendingChange =
    | { type: "deactivate"; userId: string }
    | { type: "edit"; form: UserFormState; removedBgLeads?: string[]; replacementBgLeads?: Record<string, string> };
