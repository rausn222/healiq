import { Route, Switch } from "wouter";
import { UnileverHeader } from "@/components/unilever-header";
import {NetworkPlanningNavItems} from "@/constants/header";
import Dashboard from "@/pages/dashboard";
import EditEntry from "@/pages/edit-entry";
import MyQueuePage from "@/pages/my-queue";
import NotificationsPage from "@/pages/notifications";



const NetworkPlanningLayout = () => {
    return (
        <div className="min-h-screen bg-background">
            <UnileverHeader module="Network Planning" navItems={NetworkPlanningNavItems}/>
            <Switch>
                <Route path="/dashboard" component={Dashboard} />
                <Route path="/my-queue" component={MyQueuePage} />
                <Route path="/edit/:id" component={EditEntry} />
                <Route path="/view/:id" component={EditEntry} />
                <Route path="/notifications" component={NotificationsPage} />
            </Switch>
        </div>
    )
}

export default NetworkPlanningLayout;