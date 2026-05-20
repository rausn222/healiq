import { Route, Switch } from "wouter";
import UnileverHeader from "@/components/unileverHeader";
import Overview from "@/pages/overview";
import NetworkUpdates from "@/pages/network-updates";
import ServiceRequests from "@/pages/service-requests";
import NotificationsPage from "@/pages/notifications";

const navItems = [
    { label: "Overview", path: "/overview" },
    { label: "Network Updates", path: "/network-updates" },
    { label: "Service Requests", path: "/service-requests" },
]

const PaidBible = () => {
    return (
        <div className="h-screen overflow-hidden bg-background flex flex-col">
            <UnileverHeader module="Paid Bible" navItems={navItems} />
            <Switch>
                <Route path="/overview" component={Overview} />
                <Route path="/network-updates" component={NetworkUpdates} />
                <Route path="/service-requests" component={ServiceRequests} />
                <Route path="/pb-notifications" component={NotificationsPage} />
            </Switch>
        </div>
    )
}

export default PaidBible;