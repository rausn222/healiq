import { INavItem } from "@shared/types/header";

export const networkPlanning = "Network Planning";
export const paidBible = "Paid Bible";
export const adminCenter = "Admin Center";
export const CCR = "CCR";


export const NetworkPlanningNavItems: INavItem[] = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "My Queue", path: "/my-queue" },
];


export const CcrNavItems: INavItem[] = [
    { label: "Workspace", path: "/ccr" },
    { label: "Master Maintenance", path: "/ccr/master-maintenance" },
];

export const PaidBibleNavItems: INavItem[] = [
    { label: "Summary", path: "/paid-bible-summary" },
    { label: "Overview", path: "/overview" },
    { label: "Network Updates", path: "/network-updates" },
    { label: "Service Requests", path: "/service-requests" },
];

export const BREADCRUMB_LABELS: Record<string, string> = {
    home: "Home",
    edit: "Edit",
    users: "Users",
    settings: "Settings",
    admin: "Admin",
    reports: "Reports",
    dashboard: "Dashboard",
    "my-queue": "My Queue",
    overview: "Overview",
    "network-updates": "Network Updates",
    "service-requests": "Service Requests",
    "notifications": "Notifications",
};