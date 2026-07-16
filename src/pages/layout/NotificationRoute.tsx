import { UnileverHeader } from "@/components/unilever-header";
import { networkPlanning, paidBible, NetworkPlanningNavItems, PaidBibleNavItems } from "@/constants/header";
import NotificationsPage from "@/pages/notifications";
import {type TModule, INavItem} from "@shared/types/header";


const moduleNavItemsMap: Record<string, { module: TModule; navItems: INavItem[] }> = {
  "paid-bible": {
    module: paidBible,
    navItems: PaidBibleNavItems,
  },
  "network-planning": {
    module: networkPlanning,
    navItems: NetworkPlanningNavItems,
  },
};

const NotificationRoute = () => {
  const moduleName = sessionStorage.getItem("moduleName");
  const moduleKey = moduleName?.toLowerCase().replaceAll(/\s+/g, "-");
  const moduleConfig = moduleKey ? moduleNavItemsMap[moduleKey] : undefined;

    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader
                module={moduleConfig?.module}
                navItems={moduleConfig?.navItems}
            />
            <NotificationsPage />
        </div>
    );
};

export default NotificationRoute;