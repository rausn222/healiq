import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import EditEntry from "@/pages/edit-entry";
import AdminCenterPage from "@/pages/admin-center";
import MyQueuePage from "@/pages/my-queue";
import LoginPage from "./pages/login";
import ReportsPage from "./pages/reports";
import NotificationsPage from "@/pages/notifications";
import HomePage from "@/pages/home";
import { IntegrationMonitoringContent } from "./pages/integration-monitoring";
import PaidBible from "@/pages/paidBible";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/home" component={HomePage} />
      <Route path="/edit/:id" component={EditEntry} />
      <Route path="/my-queue" component={MyQueuePage} />
      <Route path="/reports" component={ReportsPage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/admin" component={AdminCenterPage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/integration" component={IntegrationMonitoringContent} />
      <Route path="/overview" component={PaidBible} />
      <Route path="/network-updates" component={PaidBible} />
      <Route path="/service-requests" component={PaidBible} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
