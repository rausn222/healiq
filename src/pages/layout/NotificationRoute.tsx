import { UnileverHeader } from "@/components/unilever-header";
import { NetworkPlanningNavItems, PaidBibleNavItems } from "@/lib/constants";
import NotificationsPage from "@/pages/notifications";

type TModule = "Network Planning" | "Paid Bible" | "Admin";
interface INavItem {
    label: string;
    path?: string;
}


const moduleNavItemsMap = {
    "paid-bible": {
        module: "Paid Bible",
        navItems: PaidBibleNavItems
    },
    "network-planning": {
        module: "Network Planning",
        navItems: NetworkPlanningNavItems
    }
} satisfies Record<string, { module: TModule; navItems: INavItem[] }>;


type ModuleKey = keyof typeof moduleNavItemsMap;



const NotificationRoute = () => {
    const params = new URLSearchParams(window.location.search);
    const moduleKeyParam = params.get("module");

    // ✅ Safe narrowing
    const moduleConfig = moduleKeyParam && moduleKeyParam in moduleNavItemsMap ? moduleNavItemsMap[moduleKeyParam as ModuleKey] : undefined;


    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader module={moduleConfig?.module} navItems={moduleConfig?.navItems} />
            <NotificationsPage />
        </div>
    )
}

export default NotificationRoute;