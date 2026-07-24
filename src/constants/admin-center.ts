import { Database, Monitor, Settings, Shield, Users } from "lucide-react";

export const adminTabs = [
    {
        id: "reference-data",
        label: "Reference Data",
        icon: Database,
        description: "Channels, Clusters & Depots",
    },
    {
        id: "user-management",
        label: "User Management",
        icon: Users,
        description: "Roles & permissions",
    },
    {
        id: "system-settings",
        label: "System Settings",
        icon: Settings,
        description: "App configuration",
    },
    {
        id: "security",
        label: "Security",
        icon: Shield,
        description: "Audit & access logs",
    },
    {
        id: "integration",
        label: "Integration Monitoring",
        icon: Monitor,
        description: "Monitor integration status",
    },
];

export const activeTabs = {
    referenceData: "reference-data",
    userManagementData: "user-management",
    systemSettings: "system-settings",
    security: "security",
    integration: "integration"
}