import { Route, Switch } from "wouter";
import { UnileverHeader } from "@/components/unilever-header";
import { PaidBibleNavItems } from "@/constants/header";
import Overview from "@/pages/overview.tsx";
import NetworkUpdates from "@/pages/network-updates";
import ServiceRequests from "@/pages/service-requests";
import NotificationsPage from "@/pages/notifications";
import BasepackDetails from "@/pages/basepack-details";


const PaidBibleLayout = () => {
    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader module="Paid Bible" navItems={PaidBibleNavItems}/>
            <Switch>
                <Route path="/overview" component={Overview} />
                <Route path="/network-updates" component={NetworkUpdates} />
                <Route path="/service-requests" component={ServiceRequests} />
                <Route path="/notifications" component={NotificationsPage} />
                <Route path="/basepack-details/:bpCode" component={BasepackDetails} />
            </Switch>
        </div>
    )
}

export default PaidBibleLayout;