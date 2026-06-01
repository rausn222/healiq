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
import PaidBiblePage from "@/pages/paid-bible";
import { IntegrationMonitoringContent } from "./pages/integrationMonitoring";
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
      <Route path="/" component={LoginRoute} />
      <Route path="/login" component={LoginRoute} />
      <Route path="/home" component={HomeRoute} />
      <Route path="/edit/:id" component={EditRoute} />
      <Route path="/my-queue" component={MyQueueRoute} />
      <Route path="/reports" component={ReportsRoute} />
      <Route path="/notifications" component={NotificationsRoute} />
      <Route path="/admin" component={AdminRoute} />
      <Route path="/dashboard" component={DashboardRoute} />
      <Route path="/paid-bible" component={PaidBibleRoute} />
      <Route path="/integration" component={IntegrationRoute} />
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
