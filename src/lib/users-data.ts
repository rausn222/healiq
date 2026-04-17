/* ── Shared user registry ──────────────────────────────────────────
   Single source of truth for all portal users.
   Consumed by: user-management page, people-picker component.
──────────────────────────────────────────────────────────────────── */

export const BUSINESS_GROUPS = [
  "Homecare",
  "Personal Care",
  "Foods",
  "Beauty and Wellness",
  "Others",
] as const;

export type BusinessGroup = (typeof BUSINESS_GROUPS)[number];

export const ROLES = [
  "Network Planner",
  // "Paid Bible Owner",
  // "Approver",
  "Viewer",
] as const;

export type Role = (typeof ROLES)[number];

export type PortalUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  roles?: Array<{ role_name: string }>;
  department: string | "";
  departments?: Array<string>;
  bg_lead: boolean | string;
  admin?: boolean;
  isActive: boolean;
  createdAt: string;
  business_groups?: Array<{ bg: string; bg_lead: boolean }>;
};