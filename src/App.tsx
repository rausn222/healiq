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
import CcrLayout from "@/pages/layout/CcrLayout";
import NotificationRoute from "@/pages/layout/NotificationRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";

const LoginRoute = () => <PublicRoute component={LoginPage} />;
const HomeRoute = () => <ProtectedRoute component={HomePage} />;
const ReportsRoute = () => <ProtectedRoute component={ReportsPage} />;
const AdminRoute = () => <ProtectedRoute component={AdminCenterPage} />;
const NetworkPlanningLayoutRoute = () => <ProtectedRoute component={NetworkPlanningLayout} />;
const PaidBibleLayoutRoute = () => <ProtectedRoute component={PaidBibleLayout} />;
const CcrLayoutRoute = () => <ProtectedRoute component={CcrLayout} />;

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginRoute} />
      <Route path="/login" component={LoginRoute} />
      <Route path="/home" component={HomeRoute} />
      <Route path="/reports" component={ReportsRoute} />
      <Route path="/admin" component={AdminRoute} />
      <Route path="/integration" component={IntegrationMonitoringContent} />
      {/* Network Planning Route*/}
      <Route path="/dashboard" component={NetworkPlanningLayoutRoute} />
      <Route path="/my-queue" component={NetworkPlanningLayoutRoute} />
      <Route path="/edit/:id" component={NetworkPlanningLayoutRoute} />
      <Route path="/view/:id" component={NetworkPlanningLayoutRoute} />
      {/* Paid Bible Route*/}
      <Route path="/overview" component={PaidBibleLayoutRoute} />
      <Route path="/network-updates" component={PaidBibleLayoutRoute} />
      <Route path="/service-requests" component={PaidBibleLayoutRoute} />
      <Route path="/service-requests/:srNumber" component={PaidBibleLayoutRoute} />
      <Route path="/basepack-details/:bpCode" component={PaidBibleLayoutRoute} />
      <Route path="/paid-bible-summary" component={PaidBibleLayoutRoute} />
      {/* CCR Route */}
      <Route path="/ccr" component={CcrLayoutRoute} />
      <Route path="/ccr/master-maintenance" component={CcrLayoutRoute} />
      <Route path="/ccr/configure/:cbuCode" component={CcrLayoutRoute} />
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
