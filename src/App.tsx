import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AdminCenterPage from "@/pages/admin-center";
import LoginPage from "./pages/login";
import ReportsPage from "./pages/reports";
import HomePage from "@/pages/home";
import { IntegrationMonitoringContent } from "./pages/integrationMonitoring";
import NetworkPlanningLayout from "@/pages/layout/NetworkPlanningLayout";
import PaidBibleLayout from "@/pages/layout/PaidBibleLayout";
import NotificationRoute from "@/pages/layout/NotificationRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

const LoginRoute = () => <PublicRoute component={LoginPage} />;
const HomeRoute = () => <ProtectedRoute component={HomePage} />;
const EditRoute = () => <ProtectedRoute component={EditEntry} />;
const MyQueueRoute = () => <ProtectedRoute component={MyQueuePage} />;
const ReportsRoute = () => <ProtectedRoute component={ReportsPage} />;
const NotificationsRoute = () => <ProtectedRoute component={NotificationsPage} />;
const AdminRoute = () => <ProtectedRoute component={AdminCenterPage} />;
const DashboardRoute = () => <ProtectedRoute component={Dashboard} />;
const PaidBibleRoute = () => <ProtectedRoute component={PaidBiblePage} />;
const IntegrationRoute = () => <ProtectedRoute component={IntegrationMonitoringContent} />;


function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/home" component={HomePage} />
      <Route path="/reports" component={ReportsPage} />
      
      <Route path="/admin" component={AdminCenterPage} />
      <Route path="/integration" component={IntegrationMonitoringContent} />
      {/* Network Planning Route*/}
      <Route path="/dashboard" component={NetworkPlanningLayout} />
      <Route path="/my-queue" component={NetworkPlanningLayout} />
      <Route path="/edit/:id" component={NetworkPlanningLayout} />
      <Route path="/view/:id" component={NetworkPlanningLayout} />
      {/* Paid Bible Route*/}
      <Route path="/overview" component={PaidBibleLayout} />
      <Route path="/network-updates" component={PaidBibleLayout} />
      <Route path="/service-requests" component={PaidBibleLayout} />
      <Route path="/basepack-details/:bpCode" component={PaidBibleLayout} />

      <Route path="/notifications" component={NotificationRoute} />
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
