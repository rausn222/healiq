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
  department: string | "";
  bg_lead: boolean;
  admin?: boolean;
  isActive: boolean;
  createdAt: string;
};