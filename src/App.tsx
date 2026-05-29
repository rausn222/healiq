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

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <PublicRoute component={LoginPage} />} />
      <Route path="/login" component={() => <PublicRoute component={LoginPage} />} />
      <Route path="/home" component={() => <ProtectedRoute component={HomePage} />} />
      <Route path="/edit/:id" component={() => <ProtectedRoute component={EditEntry} />} />
      <Route path="/my-queue" component={() => <ProtectedRoute component={MyQueuePage} />} />
      <Route path="/reports" component={() => <ProtectedRoute component={ReportsPage} />} />
      <Route path="/notifications" component={() => <ProtectedRoute component={NotificationsPage} />} />
      <Route path="/admin" component={() => <ProtectedRoute component={AdminCenterPage} />} />
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/paid-bible" component={() => <ProtectedRoute component={PaidBiblePage} />} />
      <Route path="/integration" component={() => <ProtectedRoute component={IntegrationMonitoringContent} />} />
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
