import { Route, Switch } from "wouter";
import { UnileverHeader } from "@/components/unilever-header";
import { PaidBibleNavItems } from "@/constants/header";
import Overview from "@/pages/overview";
import NetworkUpdates from "@/pages/network-updates";
import ServiceRequests from "@/pages/service-requests";
import ServiceRequestDetailPage from "@/pages/service-requests/service-request-details";
import NotificationsPage from "@/pages/notifications";
import BasepackDetails from "@/pages/basepack-details";
import PaidBibleSummaryTab from "../paid-bible-summary";


const PaidBibleLayout = () => {
    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader module="Paid Bible" navItems={PaidBibleNavItems}/>
            <Switch>
                <Route path="/overview" component={Overview} />
                <Route path="/network-updates" component={NetworkUpdates} />
                <Route path="/service-requests" component={ServiceRequests} />
                <Route path="/service-requests/:srNumber" component={ServiceRequestDetailPage} />
                <Route path="/notifications" component={NotificationsPage} />
                <Route path="/basepack-details/:bpCode" component={BasepackDetails} />
                <Route path="/paid-bible-summary" component={PaidBibleSummaryTab} />
            </Switch>
        </div>
    )
}

export default PaidBibleLayout;